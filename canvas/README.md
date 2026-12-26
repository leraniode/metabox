# Canvas

Leraniode's background for things to sit on: images, words, code and documents.

- `templates/` has blank, signed backgrounds in Paragon, ready to put something on. Plain names have the swash in two corners; `-level` has it along the top and bottom.
- `index.html` is a small tool that places an image, words, code or a document for you, in any size and duet, and saves a PNG. Serve this folder to use it (`python3 -m http.server`); opening the file directly won't load its scripts.
- `swash-canvas.js` draws the swash with plain arithmetic, so it works on any 2D canvas, in a worker or in Node, without WebGL. It makes the same picture as [`swash/swash.js`](../swash/), as a still.

| Template | Size |
|---|---|
| `post` | 1600×900 |
| `square` | 1080×1080 |
| `portrait` | 1080×1350 |
| `phone` | 1080×1920 |
| `a4` | 1240×1754 |
