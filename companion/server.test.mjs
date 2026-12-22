import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createCompanion, initialize } from './server.mjs';
import { endpointFor, readSettings, translateBatch } from './translation.mjs';

const origin = 'https://xpui.app.spotify.com';
const lines = [{ id: 1, text: '雨がやんだ', lang: 'ja', nativeAvailable: true },
  { id: 2, text: '雨がやんだ', lang: 'ja', nativeAvailable: false }];

async function fixture(t, { directory, send = assert.fail } = {}) {
  const dir = directory ?? await mkdtemp(join(tmpdir(), 'glassify-server-'));
  if (!directory) t.after(() => rm(dir, { recursive: true, force: true }));
  const files = await initialize(dir);
  const opened = [];
  const server = createCompanion({ ...files, readSettings, endpointFor,
    translateBatch: (config, text, signal, options) => translateBatch(config, text, signal,
      { ...options, env: { DEEPSEEK_API_KEY: 'synthetic' }, lookup: assert.fail, send }), open: path => opened.push(path) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.close(); server.closeAllConnections(); });
  const url = `http://127.0.0.1:${server.address().port}/v1/`;
  function post(action, body = {}, headers = {}) {
    return fetch(url + action, { method: 'POST', headers: { origin, authorization: `Bearer ${files.token}`,
      'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  }
  return { ...files, dir, opened, post, url };
}

test('only the paired Spotify origin can open the fixed file, including after a syntax error', async t => {
  const { dir, opened, post, path, token, url } = await fixture(t);
  assert.equal((await stat(path)).mode & 0o777, 0o600);
  assert.equal((await stat(join(dir, 'pairing-token'))).mode & 0o777, 0o600);
  assert.deepEqual(await (await fetch(url + 'health', { headers: { origin } })).json(), { ok: true });
  const preflight = await fetch(url + 'settings', { method: 'OPTIONS', headers: { origin } });
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  assert.equal((await fetch(url + 'health')).status, 403);
  const req = request(url + 'health', { headers: { origin, host: 'other.test' } });
  req.end();
  const [response] = await once(req, 'response');
  assert.equal(response.statusCode, 403);
  response.resume();
  assert.equal((await post('open-settings', {}, { origin: 'https://other.test' })).status, 403);
  assert.equal((await post('open-settings', {}, { authorization: 'Bearer unpaired' })).status, 401);
  assert.equal((await post('open-settings', { path: '/tmp/other' })).status, 400);
  assert.deepEqual(opened, []);
  await writeFile(path, '{"secret": ');
  assert.equal((await initialize(dir)).token, token);
  assert.equal(await readFile(path, 'utf8'), '{"secret": ');
  assert.deepEqual(await (await post('settings')).json(), { code: 'CONFIG_INVALID', field: 'line 1' });
  assert.equal((await post('open-settings')).status, 200);
  assert.deepEqual(opened, [path]);
});

test('native beats persisted translation; only missing lines reach the provider across restarts', async t => {
  const calls = [];
  const send = async (_, options) => {
    const input = JSON.parse(options.body).messages[1].content;
    calls.push(input);
    const content = input.split('\n').map(line => {
      const [id] = line.split('|');
      return `${id}|译文${id}`;
    }).join('\n');
    return Response.json({ choices: [{ message: { content } }] });
  };
  const { dir, path, post, archiveDir } = await fixture(t, { send });
  const config = await readSettings(path);
  config.online.enabled = true;
  await writeFile(path, JSON.stringify(config));
  const trackId = 'A'.repeat(22);
  const session = '1234567890123456';
  const first = { revision: (await (await post('settings')).json()).revision, trackId, session, lines };
  assert.deepEqual(await (await post('translate', { ...first, archiveOnly: true })).json(),
    { nativeIds: [1], translations: [], missing: [{ id: 2, lang: 'ja' }] });
  assert.deepEqual(calls, []);
  assert.deepEqual(await (await post('translate', first)).json(), {
    nativeIds: [1], translations: [{ id: 2, text: '译文2' }],
  });
  const file = join(archiveDir, `${trackId}.json`);
  assert.equal((await stat(file)).mode & 0o777, 0o600);
  assert.ok(!(await readFile(file, 'utf8')).includes(lines[1].text));
  const next = await fixture(t, { directory: dir, send });
  const batch = { trackId, session, revision: (await (await next.post('settings')).json()).revision,
    lines: [lines[0], { ...lines[1], id: 7 }, { ...lines[1], id: 8, text: '雲が流れる' }] };
  const replay = await (await next.post('translate', batch)).json();
  assert.deepEqual(replay.nativeIds, [1]);
  assert.deepEqual(replay.translations, [{ id: 7, text: '译文2', archived: true }, { id: 8, text: '译文8' }]);
  assert.deepEqual(calls, ['2|雨がやんだ', '8|雲が流れる']);
  config.online.enabled = false;
  await writeFile(path, JSON.stringify(config));
  batch.revision = (await (await next.post('settings')).json()).revision;
  assert.deepEqual((await (await next.post('translate', batch)).json()).translations.map(item => item.text), ['译文2', '译文8']);
  assert.deepEqual((await (await next.post('translate', { ...batch, trackId: 'B'.repeat(22) })).json()).translations, []);
  await writeFile(file, '{');
  config.online.enabled = true;
  await writeFile(path, JSON.stringify(config));
  batch.revision = (await (await next.post('settings')).json()).revision;
  assert.deepEqual(await (await next.post('translate', batch)).json(), { code: 'ARCHIVE_ERROR' });
  assert.equal(calls.length, 2);
});

test('one numbered request covers a song, then replay needs no provider', async t => {
  const requests = [];
  const { path, post } = await fixture(t, { send: async (_, options) => {
    const records = JSON.parse(options.body).messages[1].content.split('\n');
    requests.push(records);
    const content = records.toReversed().map(record => {
      const id = record.split('|')[0];
      return `${id}|第${id}句`;
    }).join('\n');
    return Response.json({ choices: [{ message: { content } }] });
  } });
  const config = await readSettings(path);
  config.online.enabled = true;
  await writeFile(path, JSON.stringify(config));
  const { revision } = await (await post('settings')).json();
  const song = Array.from({ length: 45 }, (_, i) => ({ ...lines[1], id: i + 1, text: `空を見上げる${i}` }));
  const batch = { session: '1234567890123456', trackId: 'C'.repeat(22), revision, lines: song };
  const local = await (await post('translate', { ...batch, archiveOnly: true, lines: [
    ...song, { ...lines[0], id: 46 }, { ...lines[1], id: 47, text: 'Skipped English', lang: 'en' },
  ] })).json();
  assert.deepEqual(local.missing, song.map(({ id, lang }) => ({ id, lang })));
  const first = await (await post('translate', batch)).json();
  assert.deepEqual(first.translations, song.map(({ id }) => ({ id, text: `第${id}句` })));
  const replay = await (await post('translate', { ...batch, archiveOnly: true })).json();
  assert.deepEqual(replay.missing, []);
  assert.deepEqual(replay.translations, first.translations.map(item => ({ ...item, archived: true })));
  assert.deepEqual(requests, [song.map(({ id, text }) => `${id}|${text}`)]);
});

test('offline batches reuse native rows, reject oversized input and stop at settings changes', async t => {
  const { path, post, token } = await fixture(t);
  const settings = await (await post('settings')).json();
  assert.equal(settings.onlineEnabled, false);
  assert.ok(!JSON.stringify(settings).includes(token));
  const batch = { session: '1234567890123456', trackId: 'A'.repeat(22), revision: settings.revision, lines };
  assert.equal((await post('translate', { ...batch, trackId: '../other' })).status, 400);
  assert.deepEqual(await (await post('translate', batch)).json(), { nativeIds: [1], translations: [] });
  const many = Array.from({ length: 160 }, (_, i) => ({ ...lines[0], id: i + 1 }));
  for (const valid of [many, [{ ...lines[0], text: 'あ'.repeat(6000) }]]) {
    assert.equal((await post('translate', { ...batch, lines: valid })).status, 200);
  }
  for (const invalid of [[], [lines[0], lines[0]], [{ ...lines[0], text: 'a'.repeat(6001) }],
    [...many, { ...lines[0], id: 161 }]]) {
    assert.equal((await post('translate', { ...batch, lines: invalid })).status, 400);
  }
  assert.equal((await post('translate', { ...batch, extra: 'a'.repeat(65536) })).status, 413);
  const config = await readSettings(path);
  config.online.enabled = true;
  await writeFile(path, JSON.stringify(config));
  assert.equal((await post('translate', batch)).status, 409);
  await writeFile(path, 'not valid');
  assert.equal((await post('translate', batch)).status, 422);
});
