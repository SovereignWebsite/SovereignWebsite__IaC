# Releasing a video

The final video never goes into git (no file over 2 MB does; see `.github/ci/size-check.mjs`). Each approved version is a GitHub Release of this repository, made as a draft by `.github/workflows/release.yml` and published by Dinis.

**The film lead's rule: tag only after Dinis approves that exact version.** The tag carries the SG/Send code, which is the video's decryption key, and tags in this repository are public. Pushing the tag makes the video readable by anyone.

1. Dinis approves the version (recorded in `chronicle.md`).
2. The film lead sends that exact file, and nothing else, as one SG/Send transfer, and notes its code and SHA-256.
3. The film lead pushes an annotated tag `video-vN` (N counts up), signed with its own published key, with these lines in the message:

   ```
   sg-send: <code, word-word-NNNN>
   sha256: <the video's SHA-256, 64 hex>
   ```

   For example: `git tag -s video-v2 -m "Video v2: what changed" -m "sg-send: <code>" -m "sha256: <hex>"` then `git push origin video-v2`.
4. The workflow checks:
   - the tag's signature against the published keys (the Factory's team/keys.json or this repository's site/keys, and the pin in .github/ci/signers-pin.json if there is one);
   - the video's SHA-256, after fetching and decrypting the transfer.

   Then it makes a **draft** release with the video attached. If anything fails, nothing is released.
5. Dinis publishes the draft on GitHub. Agent sessions cannot publish releases.
6. The cell adds the version to `site/video/index.html` (and `cell.json`) with the release link, and records it in `chronicle.md`.

If the transfer has expired before the tag (SG/Send's retention is not known), send the file again and tag the next number.

Working media (clips, voice, drafts) stay in the cell's sgit vault, not in git.
