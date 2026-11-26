# Corne playground

A typing trainer for a 42-key Corne (3x6 + 3 thumb keys) with LOWER and RAISE thumb layers.
One HTML file with no dependencies: open `index.html` in a browser, or use the GitHub Pages site.

- The on-screen board shows the next key, which layer it's on, and which layer key to hold
- Lessons: home, top and bottom rows, all letters, common words, capitals + punctuation,
  numbers and arrows (LOWER), symbols and code snippets (RAISE), mixed, weak keys, your own text
- Free play: press or click any key to see where it lives
- Live WPM and accuracy, per-key miss rates, heat map, history; saved in your browser

`Esc` starts a new drill. LOWER and RAISE send nothing to the computer, so the page checks only the
character that comes out and lights up the layer key you should be holding.

## Layout

| Layer | Hold | Keys |
|---|---|---|
| Base | nothing | QWERTY; Tab/Ctrl/Shift on the left, Bksp/'/Esc on the right; thumbs GUI LOWER Space / Enter RAISE Alt |
| LOWER | left middle thumb | 1–0, ← ↓ ↑ → on H J K L, Home PgDn PgUp End |
| RAISE | right middle thumb | ! @ # $ % ^ & * ( ), - = [ ] \ ` and _ + { } \| ~ |
| ADJUST | LOWER + RAISE | Bluetooth slots, USB/BLE, bootloader, reset |

To change the layout, edit the `BASE`, `LOWER`, `RAISE` and `ADJUST` arrays near the top of the script in `index.html`.
