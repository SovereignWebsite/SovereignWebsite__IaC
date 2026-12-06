// GitHub Pages on repositories outside the SovereignWebsite organisation, from org/external-pages.json.
// Only turns Pages on with source GitHub Actions and limits the github-pages environment to dev; never turns Pages off,
// never sets a custom domain. Every repository must also be listed in policy/abp.json (pipeline external-pages, limits.repositories).
// An entry with "create" is made first when it is missing: public, a README, dev branch made and set as default,
// is_template when create.template. "pages": false leaves Pages off (made, not yet public as a site). Never archived, made private or deleted.
// "renamed_from": "<owner>/<old name>" renames the old repository to this entry's name when the new name is missing and the
// old one answers as itself; only a pair the policy also lists (limits.renames). GitHub keeps redirecting the old name.
// Usage:
//   node build/external-pages.mjs check            offline: the list is well formed and allowed by the policy
//   node build/external-pages.mjs create <owner>   make that owner's missing "create" repositories (GH_TOKEN: a token for the owner)
//   node build/external-pages.mjs apply <owner>    plan against GitHub for that owner's repositories, check, then apply
//                                                  (GH_TOKEN: an App installation token for that owner)
// Prints no secret.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gh } from './github.mjs';
import { load, validate, checkActions } from './abp.mjs';

export const PIPELINE = 'external-pages';
const REPO = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/;

export const loadList = (file = 'org/external-pages.json') => JSON.parse(readFileSync(file, 'utf8'));

export function validateList(list) {
  const e = [];
  if (!Array.isArray(list?.repositories)) return ['repositories missing'];
  for (const x of list.repositories) {
    if (!REPO.test(x.repository || '')) e.push(`${x.repository}: repository is <owner>/<name>`);
    else if (x.repository.split('/')[0].toLowerCase() === 'sovereignwebsite') e.push(`${x.repository}: a SovereignWebsite repository takes Pages from its request, not here`);
    if (!x.source) e.push(`${x.repository}: needs a source (Dinis's words)`);
    if (x.create !== undefined) {
      const c = x.create, extra = Object.keys(c || {}).filter((k) => !['description', 'template'].includes(k));
      if (!c || typeof c !== 'object' || typeof c.description !== 'string' || !c.description) e.push(`${x.repository}: create needs a description`);
      if (extra.length) e.push(`${x.repository}: create takes only description and template (${extra.join(', ')})`);
      if (c && c.template !== undefined && typeof c.template !== 'boolean') e.push(`${x.repository}: create.template is true or false`);
    }
    if (x.pages !== undefined && typeof x.pages !== 'boolean') e.push(`${x.repository}: pages is true or false`);
    if (x.renamed_from !== undefined && (!REPO.test(x.renamed_from) || x.renamed_from.split('/')[0].toLowerCase() !== String(x.repository).split('/')[0].toLowerCase())) e.push(`${x.repository}: renamed_from is <owner>/<name> under the same owner`);
  }
  return e;
}

const CREATE = ['repo.create', 'branch.create_dev', 'repo.set_default_branch'];
const renameOf = (x) => (x.renamed_from ? [{ action: 'repo.rename', target: x.repository, from: x.renamed_from }] : []);
export const allActions = (list) => ({ pipeline: PIPELINE, actions: list.repositories.flatMap((x) => [...renameOf(x), ...[...(x.create ? CREATE : []), ...(x.pages === false ? [] : ['pages.enable'])].map((action) => ({ action, target: x.repository }))]) });

export async function create(owner, p = load(), list = loadList()) {
  const errs = [...validate(p), ...validateList(list), ...checkActions(p, allActions(list))];
  if (errs.length) throw new Error(errs.join('\n'));
  const mine = list.repositories.filter((x) => x.create && x.repository.split('/')[0].toLowerCase() === owner.toLowerCase());
  const refused = checkActions(p, { pipeline: PIPELINE, actions: mine.flatMap((x) => [...renameOf(x), ...CREATE.map((action) => ({ action, target: x.repository }))]) });
  if (refused.length) throw new Error(refused.join('\n'));
  for (const x of mine) {
    const [o, name] = x.repository.split('/'), base = `/repos/${x.repository}`;
    let repo = await gh('GET', base);
    if (repo.status === 404 && x.renamed_from) {
      const old = await gh('GET', `/repos/${x.renamed_from}`);
      if (old.status === 200 && old.data?.full_name?.toLowerCase() === x.renamed_from.toLowerCase()) {
        const r = await gh('PATCH', `/repos/${x.renamed_from}`, { name });
        if (r.status !== 200) throw new Error(`${x.renamed_from}: rename to ${name}: HTTP ${r.status} ${r.data?.message || ''}`);
        console.log(`done: ${x.renamed_from} renamed to ${x.repository}`);
        repo = await gh('GET', base);
      } else if (old.status !== 404) throw new Error(`${x.renamed_from}: cannot read before renaming (HTTP ${old.status} ${old.data?.message || ''})`);
    }
    if (repo.status === 404) {
      const r = await gh('POST', `/orgs/${o}/repos`, { name, visibility: 'public', auto_init: true, description: x.create.description, is_template: x.create.template === true, has_wiki: false, has_projects: false });
      if (r.status !== 201) throw new Error(`${x.repository}: create: HTTP ${r.status} ${r.data?.message || ''}; does the App have Administration write on ${o}?`);
      console.log(`done: ${x.repository} created (public${x.create.template ? ', template' : ''})`);
      repo = await gh('GET', base);
    } else if (repo.status === 200) console.log(`${x.repository}: already exists`);
    else throw new Error(`${x.repository}: cannot read (HTTP ${repo.status} ${repo.data?.message || ''})`);
    if (repo.data?.default_branch !== 'dev') {
      const ref = await gh('GET', `${base}/git/ref/heads/${repo.data.default_branch}`);
      const b = await gh('POST', `${base}/git/refs`, { ref: 'refs/heads/dev', sha: ref.data?.object?.sha });
      if (![201, 422].includes(b.status)) throw new Error(`${x.repository}: dev branch: HTTP ${b.status} ${b.data?.message || ''}`);
      const d = await gh('PATCH', base, { default_branch: 'dev' });
      if (d.status !== 200) throw new Error(`${x.repository}: default branch dev: HTTP ${d.status} ${d.data?.message || ''}`);
      console.log(`done: ${x.repository} dev is the default branch`);
    }
  }
  if (!mine.length) console.log(`${owner}: nothing to create`);
}

export async function apply(owner, p = load(), list = loadList()) {
  const errs = [...validate(p), ...validateList(list), ...checkActions(p, allActions(list))];
  if (errs.length) throw new Error(errs.join('\n'));
  const mine = list.repositories.filter((x) => x.pages !== false && x.repository.split('/')[0].toLowerCase() === owner.toLowerCase());
  const plan = { pipeline: PIPELINE, owner, actions: mine.map((x) => ({ action: 'pages.enable', target: x.repository })) };
  const refused = checkActions(p, plan);
  if (refused.length) throw new Error(refused.join('\n'));
  for (const a of plan.actions) {
    const base = `/repos/${a.target}`;
    const pg = await gh('GET', `${base}/pages`);
    if (pg.status === 200 && pg.data?.build_type === 'workflow') console.log(`${a.target}: Pages already on, source GitHub Actions`);
    else if (pg.status === 200) {
      const r = await gh('PUT', `${base}/pages`, { build_type: 'workflow' });
      if (r.status !== 204) throw new Error(`${a.target}: set source GitHub Actions: HTTP ${r.status} ${r.data?.message || ''}`);
      console.log(`done: ${a.target} Pages source set to GitHub Actions`);
    } else if (pg.status === 404) {
      const r = await gh('POST', `${base}/pages`, { build_type: 'workflow' });
      if (![201, 409].includes(r.status)) throw new Error(`${a.target}: turn Pages on: HTTP ${r.status} ${r.data?.message || ''}; is the App installed on it with Pages write?`);
      console.log(`done: ${a.target} Pages on, source GitHub Actions`);
    } else throw new Error(`${a.target}: cannot read Pages (HTTP ${pg.status} ${pg.data?.message || ''}); is the App installed on it?`);
    const env = await gh('PUT', `${base}/environments/github-pages`, { deployment_branch_policy: { protected_branches: false, custom_branch_policies: true } });
    if (env.status !== 200) throw new Error(`${a.target}: github-pages environment: HTTP ${env.status} ${env.data?.message || ''}; does the App have Administration write?`);
    const pol = await gh('GET', `${base}/environments/github-pages/deployment-branch-policies`);
    if (!(pol.data?.branch_policies || []).some((b) => b.name === 'dev')) {
      const b = await gh('POST', `${base}/environments/github-pages/deployment-branch-policies`, { name: 'dev', type: 'branch' });
      if (b.status !== 200) throw new Error(`${a.target}: deploy from dev only: HTTP ${b.status} ${b.data?.message || ''}`);
    }
    console.log(`done: ${a.target} github-pages deploys from dev only`);
  }
  if (!plan.actions.length) console.log(`${owner}: nothing to do`);
  return plan;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, owner] = process.argv.slice(2);
  try {
    if (cmd === 'check') {
      const p = load(), list = loadList();
      const errs = [...validateList(list), ...checkActions(p, allActions(list))];
      if (errs.length) throw new Error(errs.join('\n'));
      console.log(`external pages OK (${list.repositories.length} repositor${list.repositories.length === 1 ? 'y' : 'ies'})`);
    } else if (cmd === 'apply' && owner) await apply(owner);
    else if (cmd === 'create' && owner) await create(owner);
    else throw new Error('usage: check | create <owner> | apply <owner>');
  } catch (err) { console.error(err.message); console.error('EXTERNAL PAGES REFUSED'); process.exit(1); }
}
