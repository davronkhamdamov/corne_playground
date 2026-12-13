# Corne playground

A typing trainer for a 42-key Corne (3x6 + 3 thumb keys) with home-row mods and LOWER / RAISE thumb layers,
tuned for vim, tmux and Claude Code.
Open `index.html` in a browser or use the GitHub Pages site. The trainer loads `styles.css` and
`playground.js` from the same folder and needs no build step or dependencies.

- The on-screen board shows the next key, which layer it's on, and which layer key to hold
- Lessons: home, top and bottom rows, all letters, common words, capitals + punctuation,
  numbers and arrows (LOWER), symbols and code snippets (RAISE), mixed, weak keys, your own text
- Home-row mods: capitals with the opposite-hand Shift, fast rolls, Ctrl/Cmd shortcuts.
  The hint names the exact home key to hold, and the board shows each key's hold modifier in its corner
- vim, tmux and Claude Code drills: motions and text objects, LazyVim leader keys, tmux prefix (left outer thumb)
  sequences, Ctrl+h/j/k/l pane moves, Shift+Tab, Esc, slash commands
- Misfire counter: a Ctrl/Cmd/Option chord or stray capital in normal typing means a home key was held too long
- Free play: press or click any key to see where it lives
- Live WPM and accuracy, per-key miss rates, heat map, history; saved in your browser

`Esc` starts a new drill (except in drills that ask for Esc). LOWER and RAISE send nothing to the computer, so the page checks only the
character that comes out and lights up the layer key you should be holding.

## Layout

| Layer | Hold | Keys |
|---|---|---|
| Base | nothing | QWERTY with home-row mods (A S D F = Cmd Alt Ctrl Shift, J K L ; = Shift Ctrl Alt Cmd); Esc/Ctrl on the caps-lock spot; thumbs C-a/Cmd, LOWER, Space / Enter, RAISE, Bksp/Option |
| LOWER | left middle thumb | 1–0, ← ↓ ↑ → on H J K L, Home PgDn PgUp End, Del, caps word, volume, brightness, media |
| RAISE | right middle thumb | ! @ # $ % ^ & * ( ), - = [ ] \\ ` and _ + { } \| ~ on the right; < > ( ) ` and { } ~ on the left |
| ADJUST | LOWER + RAISE | Bluetooth slots, USB/BLE, bootloader, reset, Studio unlock, F1–F12 |

To change the layout, edit the `BASE`, `LOWER`, `RAISE` and `ADJUST` arrays and `HOLD_SUB` (the home-row mods)
near the top of `playground.js`.
