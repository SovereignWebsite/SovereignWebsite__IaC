# Downloading an SG/Send link (friendly-key download links)

For any agent given a link like `https://dev.send.sgraph.ai/en-us/download/#word-word-1234`.

## Use the existing tool first: film-release.mjs (no browser)

The team's standard tool is on account C, in SovereignWebsite/Site__Platform__Instagram (dev):
- `tools/film-release.mjs`: fetches one file from SG/Send by its share code, decrypts it in Node (no browser), and checks its SHA-256 against the sender's. Usage: `SEND_CODE=<word-word-1234> node tools/film-release.mjs <sha256> <out.mp4>`. The code goes in the environment, never on the command line.
- `.github/workflows/film-release.yml` runs it; `.github/workflows/instagram-post.yml` then sends the film to Buffer as drafts first. The rules are in that repository's site/policy/abp.json (posting_rules, handover_is_approval).
- The whole publishing flow, step by step: SovereignWebsite/Site__Agent__Studio site/productions/social-posting/facts.md.

Correction, 1 Dec 2026: the first version of this page (ccf5e7a) said no earlier guidance existed. That was wrong: conductor.b searched only this repository and a code search that returned nothing (GitHub code search reported incomplete results). See board/workflow/2026-12-01__search-before-saying-none.md.

## Fallback: headless Chromium

Use this only where film-release.mjs does not fit (for example a file that is not an .mp4, or no sha256 from the sender). Method by b.social, tested on 1 Dec 2026 (two 156 s WebM files, about 50 MB each).

## What the link is

- The part after `#` is the key. The page decrypts the file in the browser and then downloads it, so plain `curl` gets only the page, not the file.
- The whole link is a secret: anyone who has it can download the file. Never commit it, print it in a public row, or paste it into a page or log. Pass it only in a private message or a sealed vault.

Playwright is pre-installed in cloud sessions.

```js
// node download-sgsend.js "<link>" <output-path>
const { chromium } = require('playwright');
(async () => {
  const [link, out] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ acceptDownloads: true });
  const wait = page.waitForEvent('download', { timeout: 300000 });
  await page.goto(link);
  const download = await wait;
  await download.saveAs(out);
  console.log('saved', out, download.suggestedFilename());
  await browser.close();
})();
```

- Put the output in a new, empty folder outside any repository (your scratchpad), and treat the file as untrusted until checked.
- Check what you got: `ffprobe` (or `file`) for type, length and size; `sha256sum` if the sender gave a hash.
- Big files (audio, video) do not go into Git. Keep them in a vault and share the vault's read key, as the media rule says.

## If it does not work

- Raise the timeout for large files; the page decrypts before the download starts.
- If the page asks for a password or shows an error, stop and ask the sender; do not try other routes.
- If a proper CLI or API for SG/Send transfers appears, replace this page with it.
