import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const id = 'a'.repeat(64), jpeg = new Blob(['photo'], {type:'image/jpeg'});
const source = readFileSync(new URL('../docs/result-image.js', import.meta.url), 'utf8');
function runPreview(fetch, setTimer = queueMicrotask, clearTimer = () => {}) {
  return runInNewContext(source + '\nsaveShareImage', { fetch, setTimeout: setTimer, clearTimeout: clearTimer });
}

test('one share action recovers from rate limits and network errors on the same result', async () => {
  const results = [new Response(null, { status: 429, headers: { 'Retry-After': '12' } }),
    new TypeError('offline'), Response.json({image:id})];
  const waits = [], signal = new AbortController().signal;
  const share = runPreview(async (url, options) => {
    assert.equal(url, 'preview/work.0u.1r.2u.jpg');
    assert.equal(options.method, 'POST');
    assert.equal(options.body, jpeg);
    assert.equal(options.signal, signal);
    const next = results.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  assert.equal(await share('preview/work.0u.1r.2u.jpg', jpeg, signal, seconds => waits.push(seconds)),id);
  assert.equal(waits.length, 2);
  assert.ok(waits[0] >= 12 && waits[1] >= 4);
  assert.equal(results.length, 0);
});

test('leaving the result cancels the pending retry', async () => {
  const controller = new AbortController();
  let requests = 0, cleared = false;
  const share = runPreview(async () => {
    requests++;
    return new Response(null, { status: 503 });
  }, () => { queueMicrotask(() => controller.abort()); return 7; }, id => { cleared = id === 7; });
  await assert.rejects(share('preview.jpg', jpeg, controller.signal, () => {}), { name: 'AbortError' });
  assert.equal(requests, 1);
  assert.ok(cleared);
});

test('an unknown result or a non-image success cannot open X', async () => {
  for (const response of [new Response(null, { status: 404 }), new Response('html')]) {
    const share = runPreview(async () => response);
    await assert.rejects(share('preview.jpg', jpeg, new AbortController().signal, () => assert.fail('unexpected retry')), /[Pp]review/);
  }
});
