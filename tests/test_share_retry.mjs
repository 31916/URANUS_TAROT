import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../docs/result-image.js', import.meta.url), 'utf8');
function runPreview(fetch, setTimer = queueMicrotask, clearTimer = () => {}) {
  return runInNewContext(source + '\nwaitForShareImage', { fetch, setTimeout: setTimer, clearTimeout: clearTimer });
}

test('one share action recovers from rate limits and network errors on the same result', async () => {
  const results = [new Response(null, { status: 429, headers: { 'Retry-After': '12' } }),
    new TypeError('offline'), new Response(null, { headers: { 'Content-Type': 'image/jpeg' } })];
  const waits = [], signal = new AbortController().signal;
  const share = runPreview(async (url, options) => {
    assert.equal(url, 'preview/work.0u.1r.2u.jpg');
    assert.equal(options.method, 'HEAD');
    assert.equal(options.signal, signal);
    const next = results.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  await share('preview/work.0u.1r.2u.jpg', signal, seconds => waits.push(seconds));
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
  await assert.rejects(share('preview.jpg', controller.signal, () => {}), { name: 'AbortError' });
  assert.equal(requests, 1);
  assert.ok(cleared);
});

test('an unknown result or a non-image success cannot open X', async () => {
  for (const response of [new Response(null, { status: 404 }), new Response('html')]) {
    const share = runPreview(async () => response);
    await assert.rejects(share('preview.jpg', new AbortController().signal, () => assert.fail('unexpected retry')), /[Pp]review/);
  }
});
