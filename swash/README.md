# Swash

Leraniode's background: thin sheets of clear film in a duet. There is one style, in two forms.

| Form | What it is | Use it for |
|---|---|---|
| **Swash** | A tilted ~ in the top left corner and one in the bottom right, one tone each | Lockups, covers, headers, the opening of a page |
| **Swash edge** | One set of sheets on the left edge, both tones | Strips, footers, badges, small cards |

On a moving page, scrolling can level the swash into the top and bottom of the screen, so there's room to read. That is the same background, not a third one.

## Files

- `swash.js` draws both, in one WebGL2 pass with no dependencies.
- `melt` takes the mark to the corners: 0 is the mark, 1 is the corners. Each half of the mark is a corner's whole sheet, crumpled small, and it unfolds into place. `halves.js` holds those two halves.
  - `reach` below 1 keeps the swash clear of what's in the middle. Lockups use .72.
  - `side` above 0 draws the edge form.
  - `band` from 0 to 1 levels it.
- `stills/<duet>-swash.jpg` is 2400×1350.
- `stills/<duet>-swash-edge.jpg` is 2400×600.
