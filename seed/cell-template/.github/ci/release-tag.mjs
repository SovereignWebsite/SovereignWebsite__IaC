// The release tag's signer check: a release is made only from an annotated tag signed (git SSH signature) by a
// published agent key, on a commit that is on dev. Seeded by SovereignWebsite__IaC. From cl-1.head-of-production's
// review of release.yml as it landed in AgileCell__Video__Sovereign-Creation: "It doesn't verify the tag's signer".
// The keys are the signer check's (signers.mjs): live in the Factory's team/keys.json (read fresh from the GitHub API),
// or published by this repository at site/keys/<name>.json at the tagged commit, unless the Factory holds a different
// live key for that agent; when the repository is pinned (.github/ci/signers-pin.json at the tagged commit), only the
// pinned agents' keys count. There is no person route: a tag not signed by an agent key is refused, and a person who
// holds the repository's rights can still make a release by hand.
// Known limit, as R-031: a tag push runs the workflow from the tagged tree, so this guards against mistakes and puts a
// signed name on every release; it cannot stop someone who can push a commit with a changed workflow.
// Usage (release.yml): node .github/ci/release-tag.mjs <tag>     prints the signer; exits 1 on any failure.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, createPublicKey } from 'node:crypto';
import { writeFileSync, mkdtempSync, rmSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const SITE_KEYS = 'site/keys';
export const PIN = '.github/ci/signers-pin.json';
const AGENT = /^[a-z0-9]+(?:[.-][a-z0-9]+)*@[a-z0-9.-]+$/i;
const live = (k) => k.status !== 'superseded' && k.status !== 'retired';
const pemOf = (k) => k?.bundle?.sign ?? k?.public_key?.sign;
const fp = (k) => { try { return createHash('sha256').update(createPublicKey(pemOf(k)).export({ type: 'spki', format: 'der' })).digest('hex'); } catch { return null; } };

// keys: the Factory's team/keys.json entries. base: the ref the tagged commit must be on (default origin/dev).
export function verifyTag({ cwd = process.cwd(), tag, keys, base = 'origin/dev' }) {
  const tryGit = (...a) => { try { return execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
  if (tryGit('cat-file', '-t', `refs/tags/${tag}`) !== 'tag') throw new Error(`${tag} is not an annotated tag (git tag -s ${tag} -m ...)`);
  const commit = tryGit('rev-parse', '--verify', '--quiet', `refs/tags/${tag}^{commit}`);
  if (!commit) throw new Error(`${tag} does not point at a commit`);
  if (spawnSync('git', ['merge-base', '--is-ancestor', commit, base], { cwd }).status !== 0) throw new Error(`${tag} is on ${commit.slice(0, 7)}, which is not on ${base.replace(/^origin\//, '')}`);
  const factory = new Map();
  for (const k of keys.filter(live)) { if (!factory.has(k.agent)) factory.set(k.agent, new Set()); factory.get(k.agent).add(fp(k)); }
  const site = (tryGit('ls-tree', '--name-only', `${commit}:${SITE_KEYS}`) || '').split('\n').filter((f) => /^[a-z0-9.-]+\.json$/.test(f)).flatMap((f) => {
    try { const k = JSON.parse(tryGit('show', `${commit}:${SITE_KEYS}/${f}`)); return k?.agent && `${k.agent.split('@')[0]}.json` === f && (!factory.has(k.agent) || factory.get(k.agent).has(fp(k))) ? [k] : []; } catch { return []; }
  });
  let pin = null; const pt = tryGit('show', `${commit}:${PIN}`);
  if (pt !== null) { try { const d = JSON.parse(pt); pin = new Set((Array.isArray(d.agents) ? d.agents : []).filter((a) => typeof a === 'string' && AGENT.test(a))); } catch { pin = new Set(); } }
  const list = [...keys, ...site].filter(live).filter((k) => k.agent && AGENT.test(k.agent) && pemOf(k) && (!pin || pin.has(k.agent)));
  const dir = mkdtempSync(join(tmpdir(), 'release-tag-')); const rows = [];
  try {
    list.forEach((k, i) => { try { const f = join(dir, `${i}.pem`); writeFileSync(f, pemOf(k)); rows.push(`${k.agent} namespaces="git" ${execFileSync('ssh-keygen', ['-i', '-m', 'PKCS8', '-f', f], { encoding: 'utf8' }).trim().split(' ').slice(0, 2).join(' ')}`); } catch { /* an unreadable key verifies nothing */ } });
    const allowed = join(dir, 'allowed'); writeFileSync(allowed, rows.join('\n') + '\n');
    const v = spawnSync('git', ['-c', 'gpg.format=ssh', '-c', 'gpg.ssh.program=ssh-keygen', '-c', `gpg.ssh.allowedSignersFile=${allowed}`, 'verify-tag', `refs/tags/${tag}`], { cwd, encoding: 'utf8' });
    const principal = (`${v.stdout}\n${v.stderr}`.match(/Good "git" signature for (\S+)/) || [])[1];
    if (v.status !== 0 || !principal) throw new Error(`${tag} is not signed by a published agent key${pin ? ` of the pinned agents (${[...pin].join(', ') || 'none'})` : ''}`);
    return { principal, commit };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

async function main(tag) {
  const { readKeys } = await import('./signers.mjs');
  const { text, at } = await readKeys();
  const { principal, commit } = verifyTag({ tag, keys: JSON.parse(text).keys || [] });
  const line = `${tag} on ${commit.slice(0, 7)}: signed by ${principal} (keys from ${at})`;
  console.log(line); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n\n`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv[2]).catch((e) => { console.error(`::error::${e.message}`); process.exit(1); });
