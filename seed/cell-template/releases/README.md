# Release manifests

One file per release, named after its tag: `releases/video-v1.json` for the approved final v1, `releases/video-v1-pre.json` (or `-pre2`, ...) for working files such as renders and review recordings. Commit the manifest on dev, then push the tag on that commit; `.github/workflows/release.yml` downloads each file, checks it and creates the release (a pre-release for `-pre` tags).

```json
{
  "title": "v1: the approved final",
  "notes": "What this version is and what changed; who approved it (also in chronicle.md).",
  "files": [
    {
      "name": "film-v1.mp4",
      "url": "https://... (where the workflow can download it, for example the vault's published copy)",
      "size": 123456789,
      "sha256": "64 hex characters",
      "vault": { "id": "the sgit vault id", "path": "path in the vault", "read_key_ref": "where the published read key is recorded" }
    }
  ]
}
```

`vault` is the record of where the file lives; the workflow uses only `url`, `size` and `sha256`, and publishes nothing if either check fails. No file over 2 MB goes into git: the manifest is small, the file is in the release.
