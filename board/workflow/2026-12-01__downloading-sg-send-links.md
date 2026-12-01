# Downloading an SG/Send link (friendly-key download links)

For any agent given a link like `https://dev.send.sgraph.ai/en-us/download/#word-word-1234`.

Asked by Dinis Cruz of b.social on 1 Dec 2026; no earlier guidance existed in SovereignWebsite__IaC, and the sgit CLI (sgit-ai 0.27.0) has no command for these links (it handles vaults, not transfer links). The method below is b.social's, tested on 1 Dec 2026 (two files, 156 s WebM, about 50 MB each). Recorded by conductor.b.

## What the link is

- The part after `#` is the key. The page decrypts the file in the browser and then downloads it, so plain `curl` gets only the page, not the file.
- The whole link is a secret: anyone who has it can download the file. Never commit it, print it in a public row, or paste it into a page or log. Pass it only in a private message or a sealed vault.

## Method: headless Chromium (Playwright is pre-installed in cloud sessions)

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
