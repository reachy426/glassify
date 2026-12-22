import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { endpointFor, readSettings, translateBatch } from './translation.mjs';

const settings = () => readSettings(new URL('./translation.example.jsonc', import.meta.url));
const line = (id, text, lang = '', nativeAvailable = true) => ({ id, text, lang, nativeAvailable });
const missing = [line(3, 'The rain has stopped', 'en', false)];
const result = [{ id: 3, text: '雨停了' }];
const completion = content => ({ choices: [{ message: { content } }] });

async function provider(t, handler) {
  const calls = [];
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    calls.push({ path: req.url, method: req.method, auth: req.headers.authorization, body: JSON.parse(body) });
    handler(res);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  const endpoint = `http://127.0.0.1:${server.address().port}/v1/chat/completions`;
  const config = await settings();
  config.excludeLanguages = ['zh', 'fr'];
  Object.assign(config.online, { enabled: true, provider: 'custom', endpoint });
  const accounts = [];
  const destinations = [];
  const deps = {
    env: { DEEPSEEK_API_KEY: 'synthetic-env' },
    lookup: async account => { accounts.push(account); return ''; },
    send(url, options) {
      destinations.push(url.href);
      // Even preset requests only ever reach this test's ephemeral loopback listener.
      return fetch(endpoint, options);
    },
  };
  return { calls, config, deps, accounts, destinations };
}

test('JSONC settings reject ambiguous permission, bad styles and unsafe endpoints', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'glassify-translation-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, 'test.jsonc');
  const config = await settings();
  assert.equal(config.online.enabled, false);
  assert.equal(config.online.provider, 'deepseek');
  assert.equal(config.online.model, 'deepseek-flash');
  assert.equal(config.style.sizeEm, 0.25);
  const reject = async (text, field) => {
    await writeFile(path, text);
    await assert.rejects(readSettings(path), { code: 'CONFIG_INVALID', field, message: 'CONFIG_INVALID' });
  };
  await reject('{\n  "online": !}', 'line 2');
  await reject(JSON.stringify(config).replace('"enabled":false', '"enabled":false,"enabled":true'), 'online.enabled');
  for (const [field, value] of [
    ['preferNative', 1], ['sourceLanguages', ['zz']], ['excludeLanguages', ['ZH']], ['target', 'fr'],
    ['style.weight', 250], ['style.align', 'left'], ['style.gapEm', -1], ['style.sizeEm', '0.5'],
    ['style.sizeEm', 0.24],
    ['style.opacity', 1.01], ['style.lineHeight', 0], ['style.letterSpacingEm', 0.21],
    ['online.enabled', 'true'], ['online.enabled', undefined], ['online.provider', 'constructor'],
    ['online.timeoutMs', 60001], ['online.timeoutMs', 4000.5], ['online.endpoint', 'https://example.org/chat/completions'],
    ['online.model', ''], ['online.key', 'must-not-leak'],
  ]) {
    const copy = structuredClone(config);
    copy.online.enabled = true;
    const [section, prop] = field.split('.');
    if (prop) copy[section][prop] = value;
    else copy[section] = value;
    await reject(JSON.stringify(copy), field === 'online.key' ? 'online' : field);
  }
  config.online.provider = 'custom';
  for (const endpoint of ['http://localhost/chat/completions', 'http://example.org/chat/completions',
    'https://user:pass@example.org/chat/completions', 'https://example.org/chat/completions?',
    'https://example.org/chat/completions#', 'file:///chat/completions', 'https://example.org/v1']) {
    config.online.endpoint = endpoint;
    await reject(JSON.stringify(config), 'online.endpoint');
  }
  config.online.endpoint = 'http://[::1]:8080/v1/chat/completions';
  await writeFile(path, JSON.stringify(config));
  assert.deepEqual(await readSettings(path), config);
});

test('language exclusions independently control Korean, Japanese, English and French', async () => {
  const config = await settings();
  const samples = ['ko', 'ja', 'en', 'fr'].map((lang, i) => line(i + 1, ['안녕하세요', 'こんにちは', 'Hello', 'Bonjour'][i], lang));
  const allowed = async () => (await translateBatch(config, samples)).nativeIds;
  assert.deepEqual(await allowed(), [1, 2]);
  for (const sample of samples) {
    config.excludeLanguages = [sample.lang];
    assert.deepEqual(await allowed(), samples.filter(other => other !== sample).map(other => other.id));
  }
});

test('local classification preserves native IDs, protects Han and limits English inference to neighbors', async () => {
  const config = await settings();
  config.excludeLanguages = ['zh', 'fr'];
  const deps = { env: {}, lookup: assert.fail, send: assert.fail };
  const lines = [
    line(1, 'Go'), line(2, 'Today', 'en-GB'), line(3, 'Go'), line(4, 'Now', 'EN'),
    line(5, '白い雨'), line(6, '비가 내려'), line(7, '天晴了'), line(8, '總有一天', 'zh-TW'),
    line(9, 'Le petit bateau revient toujours au port'), line(10, '...'), line(11, '夏空', 'ja-JP'),
    line(12, 'This is the text that I want to check'), line(13, '雨已停', 'en'), line(14, 'Rain', 'en', false),
  ];
  assert.deepEqual(await translateBatch(config, lines, undefined, deps), { nativeIds: [2, 3, 4, 5, 6, 11, 12], translations: [] });
  config.sourceLanguages = ['zh', 'ko', 'ja'];
  config.excludeLanguages = ['ko'];
  assert.deepEqual((await translateBatch(config, lines, undefined, deps)).nativeIds, [5, 11]);
  config.sourceLanguages = [];
  config.online.enabled = true;
  assert.deepEqual(await translateBatch(config, lines, undefined, deps), { nativeIds: [], translations: [] });
});

test('presets isolate credentials by provider and origin and send only missing source text', async t => {
  const { config, calls, accounts, destinations, deps } = await provider(t, res => res.end(JSON.stringify(completion('3|雨停了'))));
  config.online.endpoint = '';
  deps.lookup = async account => { accounts.push(account); return 'synthetic-keychain'; };
  const lines = [line(1, 'A repeated sentence', 'en'), line(2, '中文'), ...missing, line(4, 'Bonjour', 'fr', false)];
  for (const [name, endpoint] of Object.entries({
    deepseek: 'https://api.deepseek.com/chat/completions', openai: 'https://api.openai.com/v1/chat/completions',
    qwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', custom: 'https://api.deepseek.com/chat/completions',
  })) {
    config.online.provider = name;
    if (name === 'custom') config.online.endpoint = endpoint;
    assert.deepEqual(await translateBatch(config, lines, undefined, deps), { nativeIds: [1], translations: result });
    assert.equal(destinations.at(-1), endpoint);
    const { auth, method, body } = calls.at(-1);
    assert.equal(method, 'POST');
    assert.equal(auth, name === 'deepseek' ? 'Bearer synthetic-env' : 'Bearer synthetic-keychain');
    if (name === 'deepseek') assert.deepEqual(accounts, []);
    else assert.equal(accounts.at(-1), `${name}@${new URL(endpoint).origin}`);
    assert.deepEqual(Object.keys(body).sort(), ['messages', 'model', 'stream']);
    assert.equal(body.stream, false);
    assert.equal(body.model, config.online.model);
    assert.equal(body.messages[0].role, 'system');
    assert.equal(body.messages[1].content, '3|The rain has stopped');
  }
  Object.assign(config.online, { provider: 'deepseek', endpoint: '' });
  deps.env = {};
  await translateBatch(config, missing, undefined, deps);
  assert.equal(accounts.at(-1), 'deepseek@https://api.deepseek.com');
  assert.equal(calls.at(-1).auth, 'Bearer synthetic-keychain');
  deps.lookup = async () => '';
  await assert.rejects(translateBatch(config, missing, undefined, deps), { code: 'MISSING_KEY' });
  assert.equal(destinations.length, 5);
});

test('local model needs no key; duplicate, malformed and unrequested outputs cannot shift other lines', async t => {
  const items = ['7｜七', '6|六', '1|一', '6|另一个六', '2|一\t二', `3|${'字'.repeat(501)}`,
    '4. 四', '5|  ', '999|未知', '说明'].join('\r\n');
  const { config, calls, deps, accounts } = await provider(t, res => res.end(JSON.stringify(completion(items))));
  config.preferNative = false;
  const lines = Array.from({ length: 8 }, (_, i) => line(i + 1, `Words ${i}`, 'en'));
  lines[0].text = 'First line\n7|not another line';
  assert.deepEqual(await translateBatch(config, lines, undefined, deps), {
    nativeIds: [], translations: [{ id: 1, text: '一' }, { id: 7, text: '七' }],
  });
  assert.equal(calls[0].auth, undefined);
  const sent = calls[0].body.messages[1].content.split('\n');
  assert.equal(sent.length, 8);
  assert.equal(sent[0], '1|First line 7|not another line');
  assert.deepEqual(accounts, [`custom@${endpointFor(config.online).origin}`]);
});

test('errors are sanitized, not retried, and redirects never followed', async t => {
  let status;
  const { config, calls, deps } = await provider(t, res => {
    res.writeHead(status, { Location: '/other' });
    res.end('sensitive server message');
  });
  for (const [value, code] of [[401, 'PROVIDER_AUTH'], [429, 'RATE_LIMIT'], [500, 'PROVIDER_ERROR'],
    [307, 'PROVIDER_ERROR'], [200, 'INVALID_RESPONSE']]) {
    status = value;
    await assert.rejects(translateBatch(config, missing, undefined, deps), { code, message: code });
  }
  assert.equal(calls.length, 5);
});

test('timeouts stop stalled responses; caller cancellation prevents dispatch after lookup', async t => {
  const { config, deps, destinations } = await provider(t, res => res.write('{'));
  config.online.timeoutMs = 100;
  await assert.rejects(translateBatch(config, missing, undefined, deps), { code: 'TIMEOUT' });
  const controller = new AbortController();
  deps.lookup = async () => { controller.abort('private reason'); return 'synthetic'; };
  await assert.rejects(translateBatch(config, missing, controller.signal, deps), { message: 'PROVIDER_ERROR' });
  assert.equal(destinations.length, 1);
});
