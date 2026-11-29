# Releasing a video

The final video never goes into git (no file over 2 MB does; see `.github/ci/size-check.mjs`). Each approved version is a GitHub Release of this repository:

1. The version is approved (by its reviewer, with the approval in `chronicle.md`).
2. A release is created with tag `video-vN` (N counts up), titled with the version and what changed, and the video file attached. Whoever holds release rights on this repository creates it; the cell asks for it with the file's place in the vault.
3. The cell adds the version to `site/video/index.html` (and `cell.json`), with the release link, and records it in `chronicle.md`.

Working media (clips, voice, drafts) stay in the cell's sgit vault, not in git.
