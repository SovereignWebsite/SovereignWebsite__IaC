// Download the files a release manifest names, checking each one's size and SHA-256 before anything is published.
// node .github/ci/release-fetch.mjs releases/<tag>.json <out-dir>. Seeded by SovereignWebsite__IaC.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, join } from 'node:path';
const [manifestPath, out] = process.argv.slice(2);
const m = JSON.parse(readFileSync(manifestPath, 'utf8'));
const fail = (msg) => { console.error(`FAILED: ${msg}`); process.exit(1); };
if (!m.title || !Array.isArray(m.files) || !m.files.length) fail(`${manifestPath} needs a title and at least one file`);
mkdirSync(out, { recursive: true });
for (const f of m.files) {
  const name = basename(f.name || '');
  if (!name || name !== f.name) fail(`file name "${f.name}" must be a plain file name`);
  if (!/^https:\/\//.test(f.url || '')) fail(`${name}: url must be https`);
  if (!/^[0-9a-f]{64}$/.test(f.sha256 || '')) fail(`${name}: sha256 must be 64 hex characters`);
  if (!Number.isInteger(f.size) || f.size <= 0) fail(`${name}: size must be the file's size in bytes`);
  const r = await fetch(f.url);
  if (!r.ok) fail(`${name}: ${f.url} answered ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length !== f.size) fail(`${name}: size ${buf.length}, manifest says ${f.size}`);
  const sha = createHash('sha256').update(buf).digest('hex');
  if (sha !== f.sha256) fail(`${name}: sha256 ${sha}, manifest says ${f.sha256}`);
  writeFileSync(join(out, name), buf);
  console.log(`OK ${name} (${buf.length} bytes, sha256 ${sha.slice(0, 12)}...)`);
}
