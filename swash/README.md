# Swash

Leraniode's background: thin sheets of clear film in a duet, a tilted ~ in two corners. `swash.js` draws it in one WebGL2 pass and has no dependencies.

- **Corners** (default): site openings, banners, lockups. `reach` below 1 keeps clear of a lockup.
- **Bands** (`band: 1`): the same sheets level along the top and bottom, for scrolling and text-heavy cards.
- **Quiet** (`side`): one set on the left edge, for strips, wordmarks and footers.

It replaces the halftone, corner flow and edge band. The old files stay in `designs/` because `underlight.css` still loads `corner_flow.svg`.
