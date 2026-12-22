import { execFile, spawnSync } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { constants } from 'node:fs';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const origin = 'https://xpui.app.spotify.com';
const port = 43827;
const configDir = join(homedir(), 'Library/Application Support/Glassify');
const template = new URL('./translation.example.jsonc', import.meta.url);
const openText = path => promisify(execFile)('/usr/bin/open', ['-t', path], { env: { HOME: homedir() } });
const newId = () => randomBytes(32).toString('base64url');

async function createOnce(path, content) {
  try {
    await writeFile(path, content, { flag: 'wx', mode: 0o600 });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
}

export async function initialize(dir = configDir) {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const path = join(dir, 'translation.jsonc');
  const archiveDir = join(dir, 'Translations');
  await mkdir(archiveDir, { recursive: true, mode: 0o700 });
  const pairing = join(dir, 'pairing-token');
  await createOnce(path, await readFile(template));
  await createOnce(pairing, newId());
  const token = (await readFile(pairing, 'utf8')).trim();
  if (!/^[\w-]{43}$/.test(token)) throw new Error('Invalid pairing-token. Remove it and restart the helper.');
  return { path, token, archiveDir };
}

// Leave room for JSON escaping and metadata within the 64 KiB local request limit.
const songLimits = { lines: 160, chars: 6000 };

function validLines(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > songLimits.lines) return false;
  const ids = new Set();
  let size = 0;
  for (const line of lines) {
    if (!line || !Number.isSafeInteger(line.id) || line.id < 1 || ids.has(line.id) ||
        typeof line.text !== 'string' || !line.text.trim() || typeof line.nativeAvailable !== 'boolean' ||
        typeof line.lang !== 'string' || !/^(?:[a-z]{2})?$/.test(line.lang)) return false;
    ids.add(line.id);
    size += line.text.length;
  }
  return size <= songLimits.chars;
}

const statuses = {
  CONFIG_INVALID: 422, MISSING_KEY: 422, PROVIDER_AUTH: 502, RATE_LIMIT: 429,
  TIMEOUT: 504, INVALID_RESPONSE: 502, PROVIDER_ERROR: 502,
  ARCHIVE_ERROR: 500,
};

export function createCompanion({ path, token, archiveDir, readSettings, endpointFor, translateBatch, open = openText }) {
  const auth = Buffer.from(`Bearer ${token}`);
  let revision, previous, session, batches = 0, busy = false;
  return createServer(async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    };
    if (req.headers.host !== `127.0.0.1:${req.socket.localPort}` || req.headers.origin !== origin) return send(403);
    res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Glassify');
      return send(204);
    }
    if (req.method === 'GET' && req.url === '/v1/health') return send(200, { ok: true });
    if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return send(400);
    const supplied = Buffer.from(req.headers.authorization ?? '');
    if (supplied.length !== auth.length || !timingSafeEqual(supplied, auth)) return send(401, { code: 'PAIR' });
    let body;
    try {
      let size = 0;
      const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 65536) return send(413);
        chunks.push(chunk);
      }
      body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (!body || typeof body !== 'object' || Array.isArray(body)) return send(400);
    } catch {
      return send(400);
    }
    if (req.url === '/v1/open-settings') {
      if (Object.keys(body).length) return send(400);
      try {
        await access(path);
        await open(path);
        return send(200, { ok: true });
      } catch {
        return send(500, { code: 'OPEN_FAILED' });
      }
    }
    if (!['/v1/settings', '/v1/translate'].includes(req.url)) return send(404);
    try {
      const settings = await readSettings(path);
      const snapshot = JSON.stringify(settings);
      if (previous !== snapshot) {
        previous = snapshot;
        revision = newId();
      }
      const { style, preferNative, online } = settings;
      if (req.url === '/v1/settings') {
        return send(200, { revision, style, preferNative, songLimits, archiveEnabled: true, onlineEnabled: online.enabled,
          provider: online.provider, model: online.model, origin: online.enabled ? endpointFor(online).origin : '' });
      }
      if (body.revision !== revision) return send(409, { code: 'SETTINGS_CHANGED' });
      if (typeof body.session !== 'string' || !/^[\w-]{16,64}$/.test(body.session) || !validLines(body.lines)) return send(400);
      if (busy) return send(429, { code: 'RATE_LIMIT' });
      if (session !== body.session) {
        batches = 0;
        session = body.session;
      }
      const needsArchive = body.lines.some(line => !preferNative || !line.nativeAvailable);
      if (needsArchive && (typeof body.trackId !== 'string' || !/^[a-zA-Z0-9]{22}$/.test(body.trackId))) {
        return send(400, { code: 'RELOAD_THEME' });
      }
      if (res.destroyed) return;
      const controller = new AbortController();
      res.once('close', () => controller.abort());
      busy = true;
      try {
        const result = await translateBatch(settings, body.lines, controller.signal, {
          archivePath: needsArchive ? join(archiveDir, `${body.trackId}.json`) : undefined,
          archiveOnly: body.archiveOnly === true,
          allowRequest: () => ++batches <= 20,
        });
        if (!res.destroyed) send(200, result);
      } finally {
        busy = false;
      }
    } catch (error) {
      if (res.destroyed) return;
      const code = Object.hasOwn(statuses, error.code) ? error.code : 'CONFIG_INVALID';
      send(statuses[code], { code, field: code === 'CONFIG_INVALID' ? error.field : undefined });
    }
  });
}

async function main() {
  if (process.platform !== 'darwin') throw new Error('Glassify Lyrics requires macOS.');
  const files = await initialize();
  if (process.argv[2] === '--pair') {
    const result = spawnSync('/usr/bin/pbcopy', [], { input: files.token, env: {} });
    if (result.status !== 0) throw new Error('Could not copy pairing token.');
    console.log('Pairing token copied. Paste in Glassify Lyrics, then clear the clipboard.');
    return;
  }
  const api = await import('./translation.mjs');
  const server = createCompanion({ ...files, ...api });
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? 'Glassify Lyrics: port 43827 already in use.' : 'Glassify Lyrics: cannot start.');
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => console.log(`Glassify Lyrics listening on 127.0.0.1:${port}. Ctrl+C to stop.`));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error('Glassify Lyrics:', error.message);
    process.exitCode = 1;
  });
}
