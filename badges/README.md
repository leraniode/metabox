# Badges

Small signs for READMEs, 28 px high. Each one opens with a strip of the swash edge, in a duet. The letters are shapes, so they look the same everywhere.

| Badge | File |
|---|---|
| ![changelog](./changelog.svg) | `changelog.svg` |
| ![contribute](./contribute.svg) | `contribute.svg` |
| ![docs](./docs.svg) | `docs.svg` |
| ![follow-on-x](./follow-on-x.svg) | `follow-on-x.svg` |
| ![go](./go.svg) | `go.svg` |
| ![go-reference](./go-reference.svg) | `go-reference.svg` |
| ![honest-limits](./honest-limits.svg) | `honest-limits.svg` |
| ![license-mit](./license-mit.svg) | `license-mit.svg` |
| ![part-of-leraniode](./part-of-leraniode.svg) | `part-of-leraniode.svg` |
| ![rust](./rust.svg) | `rust.svg` |
| ![see-inside](./see-inside.svg) | `see-inside.svg` |
| ![typescript](./typescript.svg) | `typescript.svg` |
| ![wondertone](./wondertone.svg) | `wondertone.svg` |
| ![zig](./zig.svg) | `zig.svg` |

## Using one

```md
[![part of leraniode](https://raw.githubusercontent.com/leraniode/metabox/main/badges/part-of-leraniode.svg)](https://github.com/leraniode)
```

They only say things that stay true.

## Live badges

A version and a test result change by themselves. Each repo draws its own again when its tests finish on `main` or a version is tagged, and keeps them on its own `live` branch. There is no server and no shared key. [`live.py`](./live/live.py) does the drawing.

```md
[![tests](https://raw.githubusercontent.com/leraniode/imnetia/live/tests.svg)](https://github.com/leraniode/imnetia/actions/workflows/ci.yml)
[![version](https://raw.githubusercontent.com/leraniode/imnetia/live/version.svg)](https://github.com/leraniode/imnetia/releases)
```

GitHub keeps a copy of an image for a few minutes, so a README can be that far behind.

To add a repo whose tests are in a workflow named `CI` (`ci.yml`), give it this file as `.github/workflows/live-badges.yml`, and add its duet to `REPOS` in `live.py`:

```yaml
name: Live badges

on:
  workflow_run:
    workflows: [CI]
    types: [completed]
    branches: [main]
  push:
    branches: [main]
    paths: [".github/workflows/live-badges.yml"]
    tags: ["v*"]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  badges:
    uses: leraniode/metabox/.github/workflows/live-badges.yml@main
```
