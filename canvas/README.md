# Canvas

The [swash](../swash/) carried across the whole surface, so the film itself is the page.

- `stills/<duet>.jpg` is the full canvas, 2400×1350, for covers and artwork.
- `stills/<duet>-quiet.jpg` is dim enough to put text on. Only the edges of the folds stay lit.
- `neutral` is for things that wear no duet.
- `canvas.js` draws it at any size, still or moving, in one WebGL2 pass with no dependencies:

```js
import { Canvas } from './canvas.js';
const view = new Canvas(document.querySelector('canvas'));
view.draw({ a: [.66, .38, .95], b: [.89, .23, .70], light: 1, time: 0, width: 1600, height: 900 });
```

| Setting | What it does |
|---|---|
| `light` | 1 is full, .3 is quiet |
| `end` | How much of the surface it covers. Below 1 it stops at a fold and the rest is black, as on the document cover |
| `turn` | The slope of the folds |
| `scale` | Bigger folds above 1 |
| `time` | Any number. The folds sit differently at each one, and drift if it rises |
| `ring` | The same film around the rim of a circle |
