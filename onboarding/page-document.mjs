import { MIMEType } from 'node:util';
import { brotliDecompressSync, gunzipSync, inflateSync } from 'node:zlib';
import { parse } from 'parse5';

const HEADER = 32 * 1024;
const BODY = 2 * 1024 * 1024;
export const MAX_CAPTURE_BYTES = HEADER + BODY;
const LINKS = 100;
const TEXT = 240;
const URL_LENGTH = 2048;
const HTML = 'http://www.w3.org/1999/xhtml';
const token = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const inert = new Set(['template', 'script', 'style', 'noscript']);
const unavailable = note => ({ title: null, links: [], note });
const attr = (node, name) => node.attrs?.find(a => !a.namespace && a.name === name)?.value;
const isHtml = (node, tag) => node.namespaceURI === HTML && node.tagName === tag;
const normalized = s => s.replace(/\s+/gu, ' ').trim();
const hidden = n => inert.has(n.tagName) || attr(n, 'hidden') !== undefined ||
  (isHtml(n, 'dialog') && attr(n, 'open') === undefined) ||
  attr(n, 'inert') !== undefined || attr(n, 'aria-hidden')?.trim().toLowerCase() === 'true' ||
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden)|content-visibility\s*:\s*hidden)\s*(?:!\s*important\s*)?(?:;|$)/i.test(attr(n, 'style') || '');

function* walk(root, skip) {
  const stack = [root];
  while (stack.length) {
    const n = stack.pop();
    if (skip?.(n)) continue;
    yield n;
    if (skip && isHtml(n, 'details') && attr(n, 'open') === undefined) {
      const summary = n.childNodes.find(child => isHtml(child, 'summary'));
      if (summary) stack.push(summary);
      continue;
    }
    for (let i = (n.childNodes?.length || 0) - 1; i >= 0; --i) stack.push(n.childNodes[i]);
  }
}

function text(root) {
  const parts = [];
  for (const n of walk(root, hidden)) {
    if (n.nodeName === '#text') parts.push(n.value);
    else if (isHtml(n, 'img')) parts.push(attr(n, 'alt') || '');
    else if (isHtml(n, 'br')) parts.push(' ');
  }
  return normalized(parts.join(''));
}

function httpUrl(value, base) {
  if (!value || /[\x00-\x1f\x7f]/.test(value)) return null;
  const u = URL.parse(value, base);
  return u && /^(?:http|https):$/.test(u.protocol) && !u.username && !u.password ? u : null;
}

// Only a simple chunked stream is supported; never interpret extensions or trailers as evidence.
function unchunk(body) {
  const chunks = [];
  let offset = 0, total = 0;
  while (chunks.length < 4096) {
    const end = body.indexOf('\r\n', offset);
    if (end < 0 || end - offset > 16) return null;
    const line = body.toString('latin1', offset, end);
    if (!/^[\da-f]+$/i.test(line)) return null;
    const size = Number.parseInt(line, 16);
    offset = end + 2;
    if (size > body.length - offset - 2 || body[offset + size] !== 13 || body[offset + size + 1] !== 10) return null;
    if (!size) return offset + 2 === body.length ? Buffer.concat(chunks, total) : null;
    chunks.push(body.subarray(offset, offset + size));
    total += size;
    offset += size + 2;
  }
  return null;
}

export function inspectHtmlResponse(raw, documentUrl) {
  const document = httpUrl(documentUrl);
  if (!document) return unavailable('Invalid or unsupported HTTP document URL.');
  if (!(raw instanceof Uint8Array)) return unavailable('Captured HTTP response bytes are unavailable.');
  if (raw.byteLength > MAX_CAPTURE_BYTES) return unavailable('Capture exceeds the inspection size limit.');
  const bytes = Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength);
  const prefix = bytes.subarray(0, HEADER);
  const separator = /\r?\n\r?\n/.exec(prefix.toString('latin1'));
  if (!separator) return unavailable('Incomplete or oversized HTTP headers (32 KiB limit).');
  const lines = prefix.toString('latin1', 0, separator.index).split(/\r?\n/);
  const status = /^HTTP\/(?:1\.[01]|2(?:\.0)?|3(?:\.0)?) ([1-5]\d\d)(?: [^\x00-\x1f\x7f]*)?$/.exec(lines.shift());
  const fields = new Map();
  const relevant = new Set(['content-type', 'content-length', 'transfer-encoding', 'content-encoding', 'content-range']);
  if (!status || lines.length > 256) return unavailable('Malformed or excessive HTTP headers.');
  for (const line of lines) {
    const colon = line.indexOf(':');
    const name = line.slice(0, colon).toLowerCase();
    if (colon <= 0 || !token.test(name) || /[\x00-\x08\x0a-\x1f\x7f]/.test(line)) return unavailable('Malformed HTTP headers.');
    if (!relevant.has(name)) continue;
    if (fields.has(name)) return unavailable('Ambiguous HTTP response headers.');
    fields.set(name, line.slice(colon + 1).trim());
  }
  const code = Number(status[1]);
  if (code < 200 || code === 204 || code === 205 || code === 304) return unavailable(`HTTP ${code} has no document body.`);
  if (code === 206 || fields.has('content-range')) return unavailable('Partial HTTP representation; document not inspected.');
  let body = bytes.subarray(separator.index + separator[0].length);
  if (body.length > BODY) return unavailable('Encoded body exceeds the 2 MiB inspection limit.');
  if (fields.has('transfer-encoding')) {
    if (fields.has('content-length') || fields.get('transfer-encoding').toLowerCase() !== 'chunked') return unavailable('Unsupported or ambiguous HTTP transfer framing.');
    body = unchunk(body);
    if (!body) return unavailable('Incomplete or unsupported chunked body (extensions, trailers and over 4095 chunks are unsupported).');
  } else if (fields.has('content-length')) {
    const size = fields.get('content-length');
    if (!/^\d+$/.test(size) || Number(size) !== body.length) return unavailable('Incomplete or inconsistent HTTP body length.');
  }
  if (!body.length) return unavailable(`HTTP ${code} has an empty captured body.`);
  let type;
  try { type = new MIMEType(fields.get('content-type') || ''); } catch { /* Missing or invalid media type. */ }
  if (type?.essence !== 'text/html') return unavailable(`HTTP ${code}: missing or unsupported HTML media type (requires text/html).`);
  const encoding = (fields.get('content-encoding') ?? 'identity').toLowerCase();
  if (encoding !== 'identity') {
    const decoder = new Map([['gzip', gunzipSync], ['deflate', inflateSync], ['br', brotliDecompressSync]]).get(encoding);
    if (!decoder) return unavailable('Unsupported HTTP content encoding.');
    try { body = decoder(body, { maxOutputLength: BODY }); }
    catch { return unavailable('Invalid, incomplete or oversized compressed body (2 MiB decoded limit).'); }
  }
  if (!body.length) return unavailable('Empty decoded HTML document.');
  const charset = type.params.get('charset') ?? 'utf-8';
  let source;
  try { source = new TextDecoder(charset, { fatal: true }).decode(body); }
  catch { return unavailable('Unsupported charset or invalid encoded HTML (UTF-8 expected unless HTTP declares a charset).'); }
  if (/[\x00-\x08\x0b\x0e-\x1f\x7f]/.test(source)) return unavailable('Binary or malformed HTML content.');
  let starts = 0;
  for (let i = source.indexOf('<'); i !== -1; i = source.indexOf('<', i + 1)) {
    if (++starts > 16384) return unavailable('HTML exceeds the markup complexity limit (16384 markup starts).');
  }
  let incomplete = false, recovered = false;
  const tree = parse(source, { onParseError({ code }) {
    if (code.includes('eof')) incomplete = true;
    else if (code !== 'missing-doctype') recovered = true;
  } });
  if (incomplete) return unavailable('Incomplete or malformed HTML at end of captured body.');
  let base = document;
  const notes = new Set(['Static HTML only; stylesheet and JavaScript runtime visibility are not evaluated.']);
  if (recovered) notes.add('The HTML parser recovered from malformed markup.');
  for (const n of walk(tree)) {
    if (!isHtml(n, 'base') || attr(n, 'href') === undefined) continue;
    base = attr(n, 'href').trim() ? httpUrl(attr(n, 'href'), document) : document;
    if (!base) notes.add('Unsupported document base; relative references could not be resolved.');
    break;
  }
  function limited(s) {
    if (s.length <= TEXT) return s;
    notes.add('Display text shortened to 240 characters.');
    return s.slice(0, TEXT - 1).replace(/[\uD800-\uDBFF]$/, '') + '…';
  }
  const links = [], seen = new Set();
  let title = null;
  for (const n of walk(tree, hidden)) {
    if (isHtml(n, 'title') && title === null) title = limited(text(n)) || null;
    if (!isHtml(n, 'a')) continue;
    const href = attr(n, 'href')?.trim();
    const target = httpUrl(href, base ?? undefined);
    if (!target) continue;
    const url = target.href;
    // Keep fragments on other documents; omit references that only jump inside this document.
    if (url.split('#', 1)[0] === document.href.split('#', 1)[0] && url.includes('#')) continue;
    if (url.length > URL_LENGTH) { notes.add('URLs longer than 2048 characters omitted.'); continue; }
    const label = limited(text(n) || normalized(attr(n, 'aria-label') || attr(n, 'title') || ''));
    const key = url + '\n' + label;
    if (seen.has(key)) continue;
    if (links.length === LINKS) { notes.add('Only the first 100 distinct links are shown.'); break; }
    seen.add(key);
    links.push({ label, url });
  }
  return { title, links, note: [...notes].join(' ') };
}
