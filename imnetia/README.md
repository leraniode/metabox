# Imnetia — release kit

Imnetia's assets for v0.1, in the Nocturne duet (indigo `#4d85fd` + violet `#a861f2`). How to place and size the mark: [notes/mark-usage.md](notes/mark-usage.md).

| # | Piece | Files | Size | Where it's used |
|---|---|---|---|---|
| 1 | Mark kit | [svg/imnetia-mark.svg](svg/imnetia-mark.svg) · [svg/imnetia-mark-white.svg](svg/imnetia-mark-white.svg) · [svg/imnetia-mark-black.svg](svg/imnetia-mark-black.svg) · [png/imnetia-mark-16.png](png/imnetia-mark-16.png) · [png/imnetia-mark-32.png](png/imnetia-mark-32.png) · [png/imnetia-mark-64.png](png/imnetia-mark-64.png) · [png/imnetia-mark-512.png](png/imnetia-mark-512.png) · [png/imnetia-mark-white-512.png](png/imnetia-mark-white-512.png) · [png/imnetia-mark-black-512.png](png/imnetia-mark-black-512.png) | 96-unit grid; PNG 16–512 px | Avatars, favicons, docs. White on dark grounds, black on light (GitHub light mode). |
| 2 | Animated mark | [svg/imnetia-mark-animated.svg](svg/imnetia-mark-animated.svg) | 96-unit grid, plays once in 1.6 s | README (as `<img>`), docs. Shows the finished mark when motion is reduced or not supported. |
| 3 | Lockup | [svg/imnetia-lockup.svg](svg/imnetia-lockup.svg) · [png/imnetia-lockup-2048.png](png/imnetia-lockup-2048.png) | 2048×1152 | Press, docs, the end frame of the sting and video. |
| 3b | Lockup, swash edge | [svg/imnetia-lockup-edge.svg](svg/imnetia-lockup-edge.svg) · [png/imnetia-lockup-edge-2400.png](png/imnetia-lockup-edge-2400.png) | 2400×900 | Wide, short places. |
| 3c | Logo | [svg/imnetia-logo.svg](svg/imnetia-logo.svg) · [png/imnetia-logo-1024.png](png/imnetia-logo-1024.png) | 1024×1024 | The mark on its square tile. |
| 4 | README header | [png/imnetia-readme-header-3200x1280.png](png/imnetia-readme-header-3200x1280.png) · [source](../readme/imnetia-header.html) | 1600×640 (@2× 3200×1280) | Top of `leraniode/imnetia`'s README. Snippet: [notes/readme-snippet.md](notes/readme-snippet.md). |
| 5 | Repo social preview | [imnetia-1280x640.png](../social/github/imnetia-1280x640.png) | 1280×640, under 1 MB | GitHub → repo Settings → General → Social preview. |
| 6 | Announcement card | [svg/imnetia-v0.1-card.svg](svg/imnetia-v0.1-card.svg) · [png/imnetia-v0.1-card-1600x900.png](png/imnetia-v0.1-card-1600x900.png) | 1600×900 | X post image. Words: [notes/copy.md](notes/copy.md). |
| 7 | Sting | made in Motion; MP4 not exported yet | 7.5 s, 16:9 (Motion) | X, the start of the video. |
| 8 | Announcement video | made in Motion; MP4 not exported yet | 16 s, 16:9 (Motion) | X launch post. |
| 9 | Release notes | [notes/release-notes-v0.1.md](notes/release-notes-v0.1.md) | Markdown | GitHub release for v0.1.0. |

## Releases

Covers for GitHub releases, 1600×900, and a square one for posts. [Underlight](https://github.com/leraniode/underlight) makes them, with the version cut out of film. For the next one, run its "Make a set" workflow, or `npm run make -- imnetia --recipe release --version v1.0 --line "What changed." --to ../metabox/imnetia`.

| Version | Cover | Square | Line |
|---|---|---|---|
| v0.1 | [v0.1.png](releases/v0.1.png) | [v0.1-square.png](releases/v0.1-square.png) | Build intelligence you can trace, in a 2 MB binary. |
