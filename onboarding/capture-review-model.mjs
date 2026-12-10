import { createHash, randomBytes } from 'node:crypto';

import { AssignmentStop, preflightSavedAssignment } from './saved-review-assignment.mjs';

const PROVIDER = 'github-copilot';
const MODEL = 'gpt-6.1-sol';
const sdkPath = '/home/me/.local/lib/node_modules/@earendil-works/pi-coding-agent/dist/index.js';
const hash = text => createHash('sha256').update(text).digest('hex');
const nonnegative = n => Number.isSafeInteger(n) && n >= 0;
const hasKeys = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) &&
  Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const sameList = (a, b) => Array.isArray(a) && a.length === b.length && b.every((id, i) => a[i] === id);

function checkedIds(ids) {
  if (!Array.isArray(ids) || ids.length > 512) return false;
  for (const id of ids) {
    if (typeof id !== 'string' || !/^[1-9][0-9]{0,127}$/u.test(id) || /\s/u.test(id)) return false;
  }
  return new Set(ids).size === ids.length;
}

function checkFacts(facts) {
  if (!hasKeys(facts, ['savedIds', 'inScopeIds', 'includedFiles', 'excludedFiles', 'receiptSha256']) ||
      !checkedIds(facts.savedIds) || !facts.savedIds.length || !checkedIds(facts.inScopeIds) ||
      !nonnegative(facts.includedFiles) || !nonnegative(facts.excludedFiles) ||
      typeof facts.receiptSha256 !== 'string' || facts.receiptSha256.length !== 64 || /[^a-f0-9]/u.test(facts.receiptSha256)) {
    throw new Error('Invalid saved capture review input.');
  }
  const saved = new Set(facts.savedIds);
  if (!facts.inScopeIds.every(id => saved.has(id))) throw new Error('Invalid saved capture membership.');
}

// Accept either provider encoding, but not an extra instruction, another
// message, a tool, or merely a matching substring somewhere in the payload.
function wireText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content) && content.length === 1 && hasKeys(content[0], ['type', 'text']) &&
      ['text', 'input_text'].includes(content[0].type)) return content[0].text;
}

function wireAssignment(payload, job, prompt, questionStart) {
  if (payload?.model !== MODEL || payload.previous_response_id != null || payload.conversation != null || payload.prompt != null ||
      (payload.messages !== undefined && payload.input !== undefined) ||
      ![payload.tools, payload.functions].every(v => v === undefined || (Array.isArray(v) && v.length === 0))) return;
  const messages = payload.messages ?? payload.input;
  if (!Array.isArray(messages)) return;
  let instructions, user;
  if (payload.instructions !== undefined) {
    if (messages.length !== 1) return;
    instructions = wireText(payload.instructions);
    [user] = messages;
  } else {
    if (messages.length !== 2 || !['system', 'developer'].includes(messages[0]?.role)) return;
    instructions = wireText(messages[0].content);
    user = messages[1];
  }
  const text = wireText(user?.content);
  if (instructions !== job.methodText || user?.role !== 'user' || text !== prompt) return;
  return { methodSha256: hash(instructions), questionSha256: hash(text.slice(questionStart, questionStart + job.question.length)),
    wireUserMessageSha256: hash(text) };
}

export async function reviewCapture({ root, assignment, question, facts, signal, prepareDispatch }) {
  if (!(signal instanceof AbortSignal) || typeof prepareDispatch !== 'function') throw new Error('Missing capture review grant.');
  const delivery = AbortSignal.any([signal, AbortSignal.timeout(120_000)]);
  delivery.throwIfAborted();
  const job = await preflightSavedAssignment(root, { ...assignment, question }, delivery);
  checkFacts(facts);
  const { savedIds, inScopeIds, includedFiles, excludedFiles, receiptSha256 } = facts;
  const scope = new Set(inScopeIds);
  const expectedScope = [...inScopeIds];
  const otherIds = savedIds.filter(id => !scope.has(id));
  const witness = randomBytes(16).toString('hex');
  // Use a fresh delimiter so the quoted question stays verbatim even when it contains quotes.
  // Do not forward the caller's object, case ID, or any case narrative other than the question.
  const pin = JSON.stringify({ method: job.method, methodSha256: job.methodSha256, questionSha256: job.questionSha256 });
  const prefix = `Delivery witness: ${witness}\nAssignment: ${pin}\nReceipt facts: ${JSON.stringify({ savedIds, inScopeIds, includedFiles, excludedFiles, receiptSha256 })}\nBEGIN QUOTED QUESTION ${witness}\n`;
  const prompt = `${prefix}${job.question}\nEND QUOTED QUESTION ${witness}`;
  let payloadSha256, wire, blocked, status, requests = 0, responses = 0;
  let stage = 'Pi setup';
  try {
    const { ModelRuntime, VERSION } = await import(sdkPath);
    delivery.throwIfAborted();
    if (VERSION !== '1.7.0') throw new Error();
    // Use Pi's one-shot native model interface, not an agent/tool loop. No session,
    // resource loader, local model overrides, extensions or project discovery exists here.
    const runtime = await ModelRuntime.create({ modelsPath: null, allowModelNetwork: false });
    delivery.throwIfAborted();
    const model = runtime.getPhysicalModel(PROVIDER, MODEL);
    if (model?.provider !== PROVIDER || model.id !== MODEL) throw new Error();
    stage = 'provider delivery';
    const msg = await runtime.completeSimple(model, {
      systemPrompt: job.methodText, tools: [], messages: [{ role: 'user', content: prompt, timestamp: Date.now() }],
    }, {
      transport: 'sse', cacheRetention: 'none', disableContinuation: true, maxRetries: 0,
      signal: delivery,
      async onPayload(payload) {
        try {
          delivery.throwIfAborted();
          if (++requests !== 1 || !(wire = wireAssignment(payload, job, prompt, prefix.length))) throw new AssignmentStop('payload_mismatch');
          const sha256 = hash(JSON.stringify(payload));
          const release = await prepareDispatch(delivery);
          delivery.throwIfAborted();
          release();
          payloadSha256 = sha256;
        } catch (error) {
          // SDKs may translate hook exceptions into an error response. Keep
          // only the allowlisted pre-release stop, not raw provider diagnostics.
          if (error instanceof AssignmentStop) blocked = error;
          throw error;
        }
      },
      onResponse(response) { responses++; status = response.status; },
    });
    if (!payloadSha256 || requests !== 1 || responses !== 1 || !Number.isInteger(status) || status < 200 || status >= 300 ||
        msg.role !== 'assistant' || msg.provider !== PROVIDER || msg.model !== MODEL || msg.stopReason !== 'stop') throw new Error();
    stage = 'provider usage';
    const { input, output, cacheRead, cacheWrite, totalTokens } = msg.usage;
    if (![input, output, cacheRead, cacheWrite, totalTokens].every(nonnegative) || !output || !totalTokens) throw new Error();
    stage = 'model result';
    if (!msg.content.every(p => p.type === 'thinking' || p.type === 'text')) throw new Error();
    const parsed = JSON.parse(msg.content.filter(p => p.type === 'text').map(p => p.text).join(''));
    if (!hasKeys(parsed, ['answer', 'inScopeIds', 'otherSavedIds', 'witness']) || parsed.witness !== witness ||
        !sameList(parsed.inScopeIds, expectedScope) || !sameList(parsed.otherSavedIds, otherIds) ||
        parsed.answer !== (excludedFiles > 0 ? 'no' : includedFiles > 0 ? 'yes' : 'not-established')) throw new Error();
    return {
      provider: msg.provider, model: msg.model, piVersion: VERSION, methodRevision: job.methodRevision,
      ...wire, assignmentVerified: true,
      payloadVerified: true, payloadSha256, toolCount: 0, witnessVerified: true, providerStatus: status,
      stopReason: msg.stopReason, usage: { input, output, cacheRead, cacheWrite, totalTokens },
      result: { answer: parsed.answer, inScopeIds: parsed.inScopeIds, otherSavedIds: parsed.otherSavedIds },
    };
  } catch {
    if (blocked) throw blocked;
    // SDK errors and malformed JSON diagnostics may quote the payload or raw model text.
    throw new Error(`Saved capture review failed at ${stage}.`);
  }
}
