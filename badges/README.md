# Badges

Small signs for READMEs, 28 px high. Each one opens with a strip of the swash edge, in a duet. The letters are shapes, so they look the same everywhere.

| Badge | File |
|---|---|
| ![changelog](./changelog.svg) | `changelog.svg` |
| ![contribute](./contribute.svg) | `contribute.svg` |
| ![docs](./docs.svg) | `docs.svg` |
| ![follow-on-x](./follow-on-x.svg) | `follow-on-x.svg` |
| ![go](./go.svg) | `go.svg` |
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

A version and a test result change by themselves, so these are drawn again every hour by [`live.py`](./live/live.py) and kept on the `live` branch. There is no server: the workflow asks GitHub, draws the badge and saves it.

| Badge | File on `live` |
|---|---|
| version | `<repo>-version.svg` |
| tests | `<repo>-tests.svg` |

```md
[![tests](https://raw.githubusercontent.com/leraniode/metabox/live/imnetia-tests.svg)](https://github.com/leraniode/imnetia/actions)
```

To add a repo, add its name and duet to `REPOS` in `live.py`. They can be up to about an hour behind.
