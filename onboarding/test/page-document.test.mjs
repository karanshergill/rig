import test from 'node:test';
import assert from 'node:assert/strict';
import { brotliCompressSync, deflateSync, gzipSync } from 'node:zlib';
import { inspectHtmlResponse } from '../page-document.mjs';

const document = 'https://store.example.invalid/account/index';
function capture(body, headers = [], status = '200 OK') {
  return Buffer.concat([Buffer.from([`HTTP/1.1 ${status}`, ...headers, '', ''].join('\r\n')), Buffer.from(body)]);
}
const html = 'Content-Type: text/html; charset=utf-8';
const inspect = raw => inspectHtmlResponse(raw, document);

test('extracts plain static evidence without opening or executing the document', () => {
  const body = `<!doctype html><title>Store &amp; Support</title><base href="../catalog/">
    <a href="products?a=1&amp;b=2">Pro<span>ducts</span><span hidden>tracking</span></a>
    <a href="products?a=1&amp;b=2">Products</a>
    <a href="/help#shipping"><img alt="Help" src="/never-request"></a>
    <a href="../login">Sign&nbsp;in</a>
    <section hidden><a href="/hidden">Hidden</a></section>
    <section aria-hidden="true"><a href="/aria">Hidden</a></section>
    <a style="display: none !important" href="/css">Hidden</a>
    <template><a href="/template">Hidden</a></template>
    <details><summary>More</summary><a href="/collapsed">Hidden</a></details>
    <dialog><a href="/dialog">Hidden</a></dialog>
    <script>throw Error('<a href="/script">bad</a>')</script><style>/* <a href="/style"> */</style>
    <a href="javascript:alert(1)">JS</a><a href="data:text/html,hi">Data</a>
    <a href="https://user:secret@example.invalid/">Credentials</a>
    <a href="${document}#jump">Local jump</a>`;
  const result = inspect(capture(body, [html]));
  assert.equal(result.title, 'Store & Support');
  assert.deepEqual(result.links, [
    { label: 'Products', url: 'https://store.example.invalid/catalog/products?a=1&b=2' },
    { label: 'Help', url: 'https://store.example.invalid/help#shipping' },
    { label: 'Sign in', url: 'https://store.example.invalid/login' },
  ]);
  assert.match(result.note, /static.*runtime/i);
});

test('decodes bounded compressed HTML and chunk framing', () => {
  const body = Buffer.from('<title>Grüße</title>');
  for (const [encoding, compress] of [['gzip', gzipSync], ['br', brotliCompressSync], ['deflate', deflateSync]]) {
    const wire = compress(body);
    const chunks = Buffer.concat([Buffer.from(`${wire.length.toString(16)}\r\n`), wire, Buffer.from('\r\n0\r\n\r\n')]);
    assert.equal(inspect(capture(chunks, [html, 'Transfer-Encoding: chunked', `Content-Encoding: ${encoding}`])).title, 'Grüße');
  }
});

test('does not treat redirects, authorization failures or unsupported captures as successful empty HTML', () => {
  for (const [raw, reason] of [
    [capture('', ['Location: https://secret.invalid'], '302 Found'), /302.*empty/i],
    [capture('secret', ['Content-Type: text/plain'], '401 Unauthorized'), /401.*media type/i],
    [capture('secret', [html, 'Content-Length: 17']), /length/i],
    [capture('secret', [html, 'Content-Encoding: secret']), /encoding/i],
    [capture('secret', [html, 'Content-Encoding: gzip']), /compressed/i],
    [capture('a\r\nsecret', [html, 'Transfer-Encoding: chunked']), /chunk/i],
    [capture('secret', [html, 'Content-Length: 6', 'Content-Length: 5']), /ambiguous/i],
    [capture('secret', [html], '206 Partial Content'), /partial/i],
    [Buffer.from('HTTP/1.1 200 OK\r\nX-secret: unfinished'), /headers/i],
    [capture('secret', [html, 'X-private: secret\x00']), /headers/i],
    [capture(Buffer.from([0xff]), [html]), /charset/i],
    [capture('secret\0', [html]), /binary/i],
    [capture('<a href="secret', [html]), /incomplete/i],
    [capture(gzipSync(Buffer.alloc(2 * 1024 * 1024 + 1, 65)), [html, 'Content-Encoding: gzip']), /2 MiB/i],
  ]) {
    const result = inspect(raw);
    assert.deepEqual(result.links, []);
    assert.equal(result.title, null);
    assert.match(result.note, reason);
    assert.doesNotMatch(result.note, /secret/i);
  }
  assert.equal(inspect(capture('<title>Sign in</title>', [html], '401 Unauthorized')).title, 'Sign in');
});

test('marks shortened output and distinguishes destinations without inventing URLs', () => {
  const links = Array.from({ length: 101 }, (_, i) => `<a href="./${i}">item</a>`).join('');
  const { links: result, title, note } = inspect(capture(`<title>${'t'.repeat(300)}</title><a href="/${'a'.repeat(2100)}">long URL</a>${links}`, [html]));
  assert.equal(title.length, 240);
  assert.equal(result.length, 100);
  assert.equal(result.at(-1).url, 'https://store.example.invalid/account/99');
  for (const limit of ['240', '2048', '100']) assert.ok(note.includes(limit));
});
