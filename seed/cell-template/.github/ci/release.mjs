// A draft GitHub Release for an approved video, from a signed tag. Seeded by SovereignWebsite__IaC.
// Dinis Cruz, 1 Dec 2026 01:07 UTC in cl-1.maestro's session, on this design: "Yeah, that's fine. Everything is public
// here. Nothing wrong with that." Agent sessions cannot create releases; this workflow can, with its own GITHUB_TOKEN.
//
// Usage (release.yml, on a pushed tag video-v<N>): node .github/ci/release.mjs <tag>
// The tag must be an annotated tag, signed (git SSH signature) by a published agent key: live in the Factory's
// team/keys.json, or published by this repository at site/keys/<name>.json, and, when the repository is pinned
// (.github/ci/signers-pin.json), by one of the pinned agents. The rules are the signer check's (signers.mjs), read at
// the tagged commit. Its message carries, one per line:
//   sg-send: <code>            the SG/Send transfer holding only the approved video (word-word-NNNN)
//   sha256: <64 hex>           the video's SHA-256
//   sg-send-host: <host>       optional: dev.send.sgraph.ai (default) or send.sgraph.ai
// The video is fetched and decrypted from the code alone (transfer id = first 12 hex of SHA-256(code); key =
// PBKDF2-SHA256(code, "sgraph-send-v1", 600000, 32); AES-256-GCM with its 12-byte IV first; an SGMETA envelope with
// the file name), as the Studio's fetch_transfer.py. It must match sha256 exactly. Then a DRAFT release is made with
// the video attached; Dinis publishes it. Anything that does not check out fails the run and nothing is released.
// The code is the video's decryption key and the tag is public: tag only after Dinis approves that exact version.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, createDecipheriv, pbkdf2Sync, createPublicKey } from 'node:crypto';
import { writeFileSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const KEYS_URL = 'https://raw.githubusercontent.com/SovereignWebsite/SovereignWebsite__IaC/dev/team/keys.json';
export const KEYS_API = 'https://api.github.com/repos/SovereignWebsite/SovereignWebsite__IaC/contents/team/keys.json?ref=dev';
export const SITE_KEYS = 'site/keys';
export const PIN = '.github/ci/signers-pin.json';
export const HOSTS = ['dev.send.sgraph.ai', 'send.sgraph.ai'];
const AGENT = /^[a-z0-9]+(?:[.-][a-z0-9]+)*@[a-z0-9.-]+$/i;
const live = (k) => k.status !== 'superseded' && k.status !== 'retired';
const fp = (k) => { try { return createHash('sha256').update(createPublicKey(k.bundle?.sign ?? k.public_key?.sign).export({ type: 'spki', format: 'der' })).digest('hex').slice(0, 16); } catch { return null; } };

// The tag message's three lines; throws on anything missing or malformed.
export function parseTagMessage(msg) {
  const get = (k) => (msg.match(new RegExp(`^${k}:[ \\t]*(\\S+)[ \\t]*$`, 'mi')) || [])[1];
  const code = get('sg-send'), sha256 = (get('sha256') || '').toLowerCase(), host = get('sg-send-host') || HOSTS[0];
  if (!code || !/^[a-z]+-[a-z]+-\d{4}$/.test(code)) throw new Error('the tag message needs "sg-send: <word-word-NNNN>"');
  if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error('the tag message needs "sha256: <64 hex>"');
  if (!HOSTS.includes(host)) throw new Error(`sg-send-host must be one of ${HOSTS.join(', ')}`);
  return { code, sha256, host };
}

export const transferId = (code) => createHash('sha256').update(code).digest('hex').slice(0, 12);
export const transferKey = (code) => pbkdf2Sync(code, 'sgraph-send-v1', 600000, 32, 'sha256');

// Decrypt a transfer body: 12-byte IV, AES-256-GCM ciphertext with its 16-byte tag; an SGMETA envelope gives the name.
export function openTransfer(body, code) {
  const key = transferKey(code), iv = body.subarray(0, 12), tag = body.subarray(body.length - 16), ct = body.subarray(12, body.length - 16);
  const d = createDecipheriv('aes-256-gcm', key, iv); d.setAuthTag(tag);
  let data = Buffer.concat([d.update(ct), d.final()]), name = `transfer-${transferId(code)}.bin`;
  if (data.subarray(0, 6).toString('latin1') === 'SGMETA') {
    const n = data.readUInt32BE(6); const meta = JSON.parse(data.subarray(10, 10 + n).toString('utf8'));
    data = data.subarray(10 + n); if (meta.filename) name = basename(String(meta.filename));
  }
  if (!/^[A-Za-z0-9._-]{1,120}$/.test(name)) name = `transfer-${transferId(code)}.bin`;
  return { name, data };
}

// Verify an annotated tag's SSH signature against the keys the signer check would accept at the tagged commit.
export function verifyTag({ cwd = process.cwd(), tag, keys }) {
  const git = (...a) => execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();
  const tryGit = (...a) => { try { return execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
  if (tryGit('cat-file', '-t', `refs/tags/${tag}`) !== 'tag') throw new Error(`${tag} is not an annotated tag`);
  const commit = git('rev-parse', `${tag}^{commit}`);
  const factory = new Map();
  for (const k of keys.filter(live)) { if (!factory.has(k.agent)) factory.set(k.agent, new Set()); factory.get(k.agent).add(fp(k)); }
  const site = (tryGit('ls-tree', '--name-only', `${commit}:${SITE_KEYS}`) || '').split('\n').filter((f) => /^[a-z0-9.-]+\.json$/.test(f)).flatMap((f) => {
    try { const k = JSON.parse(tryGit('show', `${commit}:${SITE_KEYS}/${f}`)); return k?.agent && `${k.agent.split('@')[0]}.json` === f && (!factory.has(k.agent) || factory.get(k.agent).has(fp(k))) ? [k] : []; } catch { return []; }
  });
  let pin = null; const pt = tryGit('show', `${commit}:${PIN}`);
  if (pt !== null) { try { const d = JSON.parse(pt); pin = new Set((Array.isArray(d.agents) ? d.agents : []).filter((a) => typeof a === 'string')); } catch { pin = new Set(); } }
  const list = [...keys, ...site].filter(live).filter((k) => k.agent && AGENT.test(k.agent) && (!pin || pin.has(k.agent)));
  const dir = mkdtempSync(join(tmpdir(), 'release-')); const rows = [];
  try {
    list.forEach((k, i) => { const pem = k.bundle?.sign ?? k.public_key?.sign; if (!pem) return; try { const f = join(dir, `${i}.pem`); writeFileSync(f, pem); rows.push(`${k.agent} namespaces="git" ${execFileSync('ssh-keygen', ['-i', '-m', 'PKCS8', '-f', f], { encoding: 'utf8' }).trim().split(' ').slice(0, 2).join(' ')}`); } catch { /* unreadable */ } });
    const allowed = join(dir, 'allowed'); writeFileSync(allowed, rows.join('\n') + '\n');
    const v = spawnSync('git', ['-c', 'gpg.format=ssh', '-c', 'gpg.ssh.program=ssh-keygen', '-c', `gpg.ssh.allowedSignersFile=${allowed}`, 'verify-tag', tag], { cwd, encoding: 'utf8' });
    const principal = (`${v.stdout}\n${v.stderr}`.match(/Good "git" signature for (\S+)/) || [])[1];
    if (v.status !== 0 || !principal) throw new Error(`${tag} is not signed by a published key${pin ? ` of the pinned agents (${[...pin].join(', ') || 'none'})` : ''}`);
    return { principal, commit, message: git('tag', '-l', '--format=%(contents:body)', tag) || git('tag', '-l', '--format=%(contents)', tag) };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

async function fetchTransfer(host, code) {
  const id = transferId(code), get = async (u) => { const r = await fetch(u, { headers: { 'user-agent': 'sws-cell-release' } }); if (!r.ok) throw new Error(`${u.replace(/\?.*$/, '')}: HTTP ${r.status}`); return r; };
  try { const j = await (await get(`https://${host}/api/presigned/download-url/${id}`)).json(); const u = j.download_url || j.url; if (u) return Buffer.from(await (await get(u)).arrayBuffer()); } catch { /* small files come straight from the API */ }
  return Buffer.from(await (await get(`https://${host}/api/transfers/download/${id}`)).arrayBuffer());
}

async function main(tag) {
  const { GH_TOKEN, REPO } = process.env;
  if (!/^video-v\d+$/.test(tag || '')) throw new Error('the tag must be video-v<N>');
  // Fresh, as signers.mjs (R-031): the GitHub API with the workflow's token, not the cached raw address.
  const keysText = process.env.SIGNERS_KEYS_FILE ? readFileSync(process.env.SIGNERS_KEYS_FILE, 'utf8') : await (async () => {
    for (let i = 0; i < 2; i++) { const r = await fetch(KEYS_API, { headers: { authorization: `Bearer ${GH_TOKEN}`, accept: 'application/vnd.github.raw+json', 'user-agent': 'sws-cell-release', 'cache-control': 'no-cache' } }).catch(() => null); if (r?.ok) return r.text(); }
    throw new Error("the Factory's team/keys.json: the GitHub API did not answer");
  })();
  const keys = JSON.parse(keysText).keys || [];
  const { principal, commit } = verifyTag({ tag, keys });
  const message = execFileSync('git', ['cat-file', '-p', `refs/tags/${tag}`], { encoding: 'utf8' }).split('\n\n').slice(1).join('\n\n');
  const { code, sha256, host } = parseTagMessage(message);
  const { name, data } = openTransfer(await fetchTransfer(host, code), code);
  const got = createHash('sha256').update(data).digest('hex');
  if (got !== sha256) throw new Error(`the video's SHA-256 is ${got}, the tag says ${sha256}`);
  const api = (method, url, body, type = 'application/json') => fetch(url, { method, headers: { authorization: `Bearer ${GH_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'sws-cell-release', 'content-type': type }, body: type === 'application/json' && body ? JSON.stringify(body) : body });
  const existing = await (await api('GET', `https://api.github.com/repos/${REPO}/releases?per_page=100`)).json();
  if (Array.isArray(existing) && existing.some((r) => r.tag_name === tag)) throw new Error(`a release for ${tag} already exists`);
  const r = await api('POST', `https://api.github.com/repos/${REPO}/releases`, { tag_name: tag, name: tag, draft: true, body: `Draft for Dinis to publish.\n\n- Video: ${name}, ${data.length} bytes, SHA-256 ${got}\n- Tag signed by ${principal}, on ${commit.slice(0, 7)}\n- Made by .github/workflows/release.yml from the signed tag; published only by Dinis.` });
  if (r.status !== 201) throw new Error(`creating the draft release: HTTP ${r.status} ${await r.text()}`);
  const rel = await r.json();
  const up = await api('POST', `https://uploads.github.com/repos/${REPO}/releases/${rel.id}/assets?name=${encodeURIComponent(name)}`, data, name.endsWith('.mp4') ? 'video/mp4' : 'application/octet-stream');
  if (up.status !== 201) throw new Error(`uploading ${name}: HTTP ${up.status} ${await up.text()}`);
  const line = `Draft release ${tag}: ${name} (${data.length} bytes, SHA-256 ${got}), tag signed by ${principal}. Dinis publishes it.`;
  console.log(line); if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `### Release\n\n${line}\n`, { flag: 'a' });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv[2]).catch((e) => { console.error(`::error::${e.message}`); process.exit(1); });
