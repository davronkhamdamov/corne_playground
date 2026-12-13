(() => {
"use strict";
const $ = s => document.querySelector(s);

/* ---------- Layout (KEYMAP.txt) ---------- */
// 42 positions: rows 0-2 x 12 columns (left outer .. right outer), then 6 thumbs:
// 36 C-a/Cmd, 37 LOWER, 38 Space | 39 Enter, 40 RAISE, 41 Bksp/Option
const T = null, N = '---';
const BASE = ['Tab','Q','W','E','R','T', 'Y','U','I','O','P','Bksp',
  'Esc','A','S','D','F','G', 'H','J','K','L',';',"'",
  'Shift','Z','X','C','V','B', 'N','M',',','.','/','Esc',
  'C-a','LOWER','Space', 'Enter','RAISE','Bksp'];
const LOWER = ['Tab','1','2','3','4','5', '6','7','8','9','0','Bksp',
  T,'Mute','Vol-','Vol+',T,'CapsW', '←','↓','↑','→','Del',T,
  'Shift','Bri-','Bri+','Prev','Play','Next', 'Home','PgDn','PgUp','End',T,T,
  T,'LOWER',T, T,'ADJUST',T];
const RAISE = ['Tab','!','@','#','$','%', '^','&','*','(',')','Bksp',
  T,'<','>','(',')','`', '-','=','[',']','\\','`',
  'Shift',N,N,'{','}','~', '_','+','{','}','|','~',
  T,'ADJUST',T, T,'RAISE',T];
const ADJUST = ['BOOT','BT0','BT1','BT2','BT3','BT4', 'F1','F2','F3','F4','F5','BOOT',
  'BTCLR','USB','BLE',N,N,N, 'F6','F7','F8','F9','F10',N,
  'RESET',N,N,N,N,N, 'F11','F12',N,N,N,'RESET',
  'UNLCK','LOWER',N, N,'RAISE',N];

// Home-row mods and mod-taps: what a key does when HELD (shown small in the key's corner).
const HOLD_SUB = { 12: '⌃', 13: '⌘', 14: '⌥', 15: '⌃', 16: '⇧', 19: '⇧', 20: '⌃', 21: '⌥', 22: '⌘', 36: '⌘', 41: '⌥' };
const MOD_NAME = { '⌃': 'Ctrl', '⌥': 'Option', '⇧': 'Shift', '⌘': 'Cmd' };
// The home key to hold for each modifier: l = on the left hand, r = on the right hand.
const MOD_POS = { '⌃': { l: 15, r: 20 }, '⌥': { l: 14, r: 21 }, '⇧': { l: 16, r: 19 }, '⌘': { l: 13, r: 22 } };
const isLeft = i => i < 36 ? (i % 12) < 6 : i < 39;
const holdInfo = i => {
  const s = HOLD_SUB[i]; if (!s) return '';
  if (i === 12 || i === 36 || i === 41) return `; hold: ${MOD_NAME[s]} (with any other key)`;
  return `; hold: ${MOD_NAME[s]}, but only together with a key on the ${isLeft(i) ? 'right' : 'left'} hand or a thumb`;
};
const LAYERS = { base: BASE, lower: LOWER, raise: RAISE, adjust: ADJUST };
const LAYER_NAMES = { base: 'Base', lower: 'LOWER', raise: 'RAISE', adjust: 'ADJUST' };
const LAYER_NOTES = {
  base: 'No thumb key held',
  lower: 'Hold LOWER (left middle thumb): numbers, vim arrows, media',
  raise: 'Hold RAISE (right middle thumb): symbols, ( ) < > { } on the left hand',
  adjust: 'Hold LOWER + RAISE: Bluetooth, system, F-keys',
};
const HELD = { lower: [37], raise: [40], adjust: [37, 40] };
const SPECIAL_INFO = {
  BOOT: 'puts that half into the bootloader (a USB drive appears, to copy a .uf2)',
  RESET: 'restarts that half', BTCLR: 'forgets the computer in the current Bluetooth slot',
  USB: 'sends keys over the USB cable', BLE: 'sends keys over Bluetooth',
  UNLCK: 'unlocks ZMK Studio to edit the keymap live',
  BT0: 'Bluetooth slot 0', BT1: 'Bluetooth slot 1', BT2: 'Bluetooth slot 2', BT3: 'Bluetooth slot 3', BT4: 'Bluetooth slot 4',
  Shift: 'Shift modifier (home-row Shift on F / J is usually easier)',
  'C-a': 'tap: Ctrl+A, the tmux prefix', Esc: 'tap: Esc (vim, Claude interrupt)', Bksp: 'tap: Backspace (tap then hold to repeat)',
  LOWER: 'hold for numbers, arrows, media', RAISE: 'hold for symbols', ADJUST: 'with the other layer key held: ADJUST layer',
  Mute: 'mute', 'Vol-': 'volume down', 'Vol+': 'volume up', 'Bri-': 'screen brightness down', 'Bri+': 'screen brightness up',
  Prev: 'previous track', Play: 'play / pause', Next: 'next track',
  CapsW: 'caps word: the next word comes out in CAPITALS (MAX_SIZE), stops at a space',
};

const NAMED = { Tab: 'Tab', Bksp: 'Backspace', Esc: 'Escape', Space: ' ', Enter: 'Enter',
  '←': 'ArrowLeft', '↓': 'ArrowDown', '↑': 'ArrowUp', '→': 'ArrowRight',
  Home: 'Home', End: 'End', PgUp: 'PageUp', PgDn: 'PageDown', Del: 'Delete' };
const SHIFTED = { ';': ':', "'": '"', ',': '<', '.': '>', '/': '?' };
const DISP = { Enter: '⏎', Tab: '⇥', Backspace: '⌫', Escape: 'Esc', ArrowLeft: '←', ArrowDown: '↓',
  ArrowUp: '↑', ArrowRight: '→', Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn', Delete: 'Del' };
const outOf = lab => lab == null ? null : NAMED[lab] || (lab.length === 1 ? lab.toLowerCase() : null);

// key value (as in KeyboardEvent.key) -> where it lives
const MAP = {};
for (const L of ['base', 'lower', 'raise']) {
  // On RAISE, ( ) < > { } ` ~ exist on both hands: prefer the left-hand copy (opposite the RAISE thumb).
  const order = [...Array(42).keys()];
  if (L === 'raise') order.sort((a, b) => (isLeft(a) ? 0 : 1) - (isLeft(b) ? 0 : 1) || a - b);
  order.forEach(i => { const o = outOf(LAYERS[L][i]); if (o && !(o in MAP)) MAP[o] = { layer: L, i, shift: false }; });
}
BASE.forEach((lab, i) => {
  const o = outOf(lab); if (!o) return;
  const s = /^[a-z]$/.test(o) ? o.toUpperCase() : SHIFTED[o];
  if (s && !(s in MAP)) MAP[s] = { layer: 'base', i, shift: true };
});

// Chords (Ctrl/Cmd/Option/Shift + key) are tokens like '⌃C', '⌘S', '⇧⇥'. The modifier comes from the
// home key on the opposite hand to the key itself, like the real home-row mods require.
const CHORD_RE = /^([⌃⌥⇧⌘]+)(.+)$/;
const isChord = t => CHORD_RE.test(t) && t.length > 1;
function registerChord(id) {
  if (MAP[id]) return MAP[id];
  const m = CHORD_RE.exec(id); if (!m) return null;
  const key = m[2], mods = [...m[1]];
  if (id === '⌃A') return (MAP[id] = { layer: 'base', i: 36, chord: true, holds: [], thumbPrefix: true });
  const i = key === '⇥' ? 0 : BASE.indexOf(key);
  if (i < 0) return null;
  const side = isLeft(i) ? 'r' : 'l';
  return (MAP[id] = { layer: 'base', i, chord: true, mods, holds: mods.map(s => MOD_POS[s][side]) });
}
// keydown -> chord token, or null for plain keys
function chordToken(e) {
  if (e.key === 'Tab' && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) return '⇧⇥';
  if (!(e.ctrlKey || e.metaKey || e.altKey)) return null;
  const lm = /^Key([A-Z])$/.exec(e.code);
  const key = lm ? lm[1] : e.code === 'Tab' ? '⇥' : (e.key.length === 1 ? e.key.toUpperCase() : e.key);
  return (e.ctrlKey ? '⌃' : '') + (e.altKey ? '⌥' : '') + (e.shiftKey ? '⇧' : '') + (e.metaKey ? '⌘' : '') + key;
}
const shiftPos = i => isLeft(i) ? MOD_POS['⇧'].r : MOD_POS['⇧'].l;
function holdsFor(m) {
  const h = [];
  if (m.layer === 'lower') h.push(37);
  if (m.layer === 'raise') h.push(40);
  if (m.shift) h.push(shiftPos(m.i));
  if (m.holds) h.push(...m.holds);
  return h;
}

const FINGER = ['pinky','pinky','ring','middle','index','index','index','index','middle','ring','pinky','pinky'];
const fingerClass = i => i >= 36 ? 'thumb' : FINGER[i % 12];
const fingerName = i => i >= 36 ? (i < 39 ? 'left thumb' : 'right thumb')
  : ((i % 12) < 6 ? 'left ' : 'right ') + FINGER[i % 12];
const rowName = i => i >= 36 ? 'thumb row' : ['top row', 'home row', 'bottom row'][Math.floor(i / 12)];

/* ---------- Geometry (layout.json, mm) ---------- */
const MM = 19.05, SPLIT = 12;
const COL_X = [-142.875, -123.825, -104.775, -85.725, -66.675, -47.625];
const COL_TOP = [50.006, 50.006, 45.243, 42.862, 45.242, 47.626];
const THUMBS = [[-76.2, 104.775, 0], [-55.385, 106.951, 11.94], [-33.544, 109.033, 23.88]];
function keyGeom(i) {
  if (i < 36) {
    const r = Math.floor(i / 12), c = i % 12;
    if (c < 6) return { x: COL_X[c] - SPLIT, y: COL_TOP[c] + r * MM, rot: 0 };
    const m = 11 - c; return { x: -COL_X[m] + SPLIT, y: COL_TOP[m] + r * MM, rot: 0 };
  }
  const t = i - 36;
  if (t < 3) { const [x, y, rot] = THUMBS[t]; return { x: x - SPLIT, y, rot }; }
  const [x, y, rot] = THUMBS[5 - t]; return { x: -x + SPLIT, y, rot: -rot };
}
const BX0 = -(142.875 + SPLIT + 11), BW = -2 * BX0, BY0 = 42.862 - 11, BH = 123 - BY0;

/* ---------- Word material ---------- */
const COMMON = [...new Set(`the be to of and a in that have it for not on with he as you do at this but his by from they we say her
she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know
take people into year your good some could them see other than then now look only come its over think also back after use two how
our work first well way even new want because any these give day most us is was are has had were said did may find long down little
very still own here thing great old big high small large next early young few public same able last late hard real best world school
life hand part child eye woman man place week case point home water room mother area money story fact month lot right study book job
word side kind head house friend father power hour game line end member law car city name team minute idea kid body face level office
door health person art war history party result change morning reason research girl guy moment air teacher force foot boy age music
market sense plan class field type key board press shift layer thumb space enter quick brown fox jumps lazy dog zone zero box quiet
quite size extra exact puzzle jazz quiz queen maze fix mix six wax next text joy jump just major object value very voice view wave
quality question square require equal zip lazy crazy prize freeze amaze expect example explain complex`.split(/\s+/))];
const HOME_EXTRA = `as ask add all dad fall flask flag glad hall half has had lad lads lag sad salad gas hash dash ash gash lass sash
falls shall alas gall jag slash flash glass shah`.split(/\s+/);
const WORDS = [...new Set([...COMMON, ...HOME_EXTRA])];
const NAMES = ['Corne', 'ZMK', 'Mac', 'Tokyo', 'Paris', 'Alice', 'Bob', 'Monday', 'June', 'Blender', 'Bambu', 'I'];
const CONTRACTIONS = ["don't", "it's", "I'm", "can't", "we're", "you'll", "that's", "isn't"];
const SNIPPETS = [
  'if (x[i] == y) { return; }', 'const sum = (a, b) => a + b;', 'arr.map((x) => x * 2);',
  'let total = price * (1 + tax);', 'print(f"{name}: {score}")', "data = {'a': 1, 'b': [2, 3]}",
  'cd ~/keyboard_project && ls -la', 'git commit -m "fix: thumb keys"', 'while (n > 0) { n -= 1; }',
  'if (a != b || !c) { a = b; }', '#include <stdio.h>', 'printf("%d\\n", count);',
  'echo $HOME | grep -i corne', 'x = y ^ (z & mask);', 'for (let i = 0; i < 10; i++) {}',
  'def add(a, b): return a + b', 'obj?.items?.[0] ?? null', 'grid[r][c] = `${row}-${col}`;',
  'path = "~/notes/todo.md"', 'user@host:~$ make flash', 'assert len(keys) == 42',
];
const SYM_PATTERNS = ['50%', '#1', '$9', 'a+b', 'x_y', 'user@mail', '(x)', '[i]', '{a}', 'a-b', 'a=b', '~/', 'a|b',
  '`ls`', '\\n', '2^8', '*p', '&x', 'x!=y', 'a==b', '#tag', '(a+b)*c', '[1]', '{key}', '~user', 'a_b_c', 'x-=1',
  '!done', '@home', '%s', '^_^', 'a&&b', 'x||y', '$(pwd)', '<a>', '"hi"', 'f(x)=2'];
const RAISE_SYMS = '!@#$%^&*()-=[]\\`_+{}|~';
const NAV = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'];
const NAV_EXTRA = ['Home', 'End', 'PageUp', 'PageDown', 'Delete'];
const AZ = 'abcdefghijklmnopqrstuvwxyz';

// Drill pools. <Esc> <CR> <Tab> <S-Tab> <C-x> (Ctrl) <D-x> (Cmd) are special keys; everything else is typed as is.
const SHORTCUTS = ['<C-c>', '<C-r>', '<C-d>', '<C-u>', '<C-o>', '<C-g>', '<C-h>', '<C-j>', '<C-k>', '<C-l>', '<C-a>',
  '<D-c>', '<D-v>', '<D-x>', '<D-z>', '<D-s>', '<D-f>', '<D-a>', '<D-k>', '<S-Tab>', '<C-e>', '<C-w>', '<C-b>'];
const VIM = ['ciw', 'dd', 'yy', 'p', 'P', 'u', '<C-r>', 'gg', 'G', 'x', 'dw', 'cw', 'ci"', "ci'", 'di(', 'da{', 'yi{', 'vi(',
  'f(', 't,', ';', '%', '*', 'n', 'N', '0', '$', '^', 'w', 'b', 'e', '5j', '10k', 'zz', '>>', '<<', '.', 'J', 'yiw', 'viwp',
  'ggVG', 'dap', 'ct)', 'dt;', 'gd', 'gr', 'K', '<C-d>', '<C-u>', '<C-o>', ':w<CR>', ':wq<CR>', ':q!<CR>', '/TODO<CR>',
  ':%s/old/new/g<CR>', 'ihello<Esc>', 'A;<Esc>', 'oreturn nil<Esc>', 'Oimport os<Esc>', 'cwvalue<Esc>', 'I// <Esc>',
  '<C-v>jj$A,<Esc>', ' ff', ' sg', ' e', ' gg', ' ac', ' aa', ' ad', ' cy', '<C-h>', '<C-l>', 'gcc', 'gsaiw"', 'gsd"', 'gsr"\''];
const TMUX = ['<C-a>|', '<C-a>-', '<C-a>c', '<C-a>1', '<C-a>2', '<C-a>3', '<C-a>z', '<C-a>x', '<C-a>f', '<C-a>a', '<C-a>A',
  '<C-a>C', '<C-a>g', '<C-a>t', '<C-a>s', '<C-a>d', '<C-a>r', '<C-a><Tab>', '<C-a>v', '<C-a>H', '<C-a>L', '<C-a><C-l>',
  '<C-h>', '<C-j>', '<C-k>', '<C-l>', 'ts<CR>', 'lg<CR>', 'tmux a<CR>'];
const CLAUDE = ['<S-Tab>', '<S-Tab><S-Tab>', '<Esc>', '<Esc><Esc>', '<C-c>', '<C-r>', '<C-g>', '<C-o>', '<C-t>', '<C-b>',
  '/clear<CR>', '/compact<CR>', '/model<CR>', '/resume<CR>', '/ide<CR>', '/init<CR>', '/context<CR>', '/cost<CR>',
  '!git status<CR>', '!npm test<CR>', '@src/main.ts ', '@README.md ', 'fix the failing test<CR>',
  'explain this function<CR>', 'commit and push<CR>', 'ccc<CR>', 'ccr<CR>', '<C-a>a', '<C-a>A'];

const SPECIAL_TOK = { Esc: 'Escape', CR: 'Enter', Tab: 'Tab', 'S-Tab': '⇧⇥' };
// '<C-r>ihi<Esc>' -> ['⌃R', 'i', 'h', 'i', 'Escape']
function tokx(str) {
  const out = [];
  const re = /<(Esc|CR|Tab|S-Tab|[CD]-[a-zA-Z])>/g;
  let last = 0, m;
  while ((m = re.exec(str))) {
    out.push(...tok(str.slice(last, m.index)));
    const s = m[1];
    if (SPECIAL_TOK[s]) { if (s === 'S-Tab') registerChord('⇧⇥'); out.push(SPECIAL_TOK[s]); }
    else { const id = (s[0] === 'C' ? '⌃' : '⌘') + s[2].toUpperCase(); if (registerChord(id)) out.push(id); }
    last = re.lastIndex;
  }
  out.push(...tok(str.slice(last)));
  return out;
}
// Random commands from a pool, separated by a space (or by the Enter they end with).
function drill(pool, n) {
  const out = []; let prev = null;
  while (out.length < n * 1.4) {
    let c; do c = pick(pool); while (c === prev && pool.length > 1);
    prev = c;
    const t = tokx(c);
    if (out.length && out[out.length - 1] !== 'Enter' && t[0] !== ' ') out.push(' ');
    out.push(...t);
  }
  while (out.length && (out[out.length - 1] === ' ')) out.pop();
  return out;
}

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const cap = w => w[0].toUpperCase() + w.slice(1);
const tok = str => [...str].map(c => c === '\n' ? 'Enter' : c === '\t' ? 'Tab' : c).filter(t => t in MAP);

function pseudo(allowed, must) {
  let s = ''; const L = 2 + rnd(4);
  for (let k = 0; k < L; k++) s += (must && Math.random() < 0.5) ? pick(must) : pick(allowed);
  return s;
}
function wordsFor(allowed, must, count) {
  const A = new Set(allowed);
  let pool = WORDS.filter(w => [...w].every(c => A.has(c)));
  if (must) { const M = new Set(must); const m = pool.filter(w => [...w].some(c => M.has(c))); if (m.length >= 6) pool = m; }
  const out = [];
  while (out.length < count) {
    const w = (pool.length >= 6 && Math.random() < 0.8) ? pick(pool) : pseudo(allowed, must);
    if (w !== out[out.length - 1]) out.push(w);
  }
  return out;
}
function sentences(n) {
  const out = []; let words = 0;
  while (words < n) {
    const len = 4 + rnd(6); const ws = [];
    for (let k = 0; k < len; k++) ws.push(pick(COMMON));
    words += len;
    ws[0] = Math.random() < 0.3 ? pick(NAMES) : cap(ws[0]);
    if (Math.random() < 0.25) ws.splice(1 + rnd(len - 1), 0, pick(CONTRACTIONS));
    if (Math.random() < 0.2) { const j = 1 + rnd(ws.length - 2); ws[j] = '"' + ws[j] + '"'; }
    if (Math.random() < 0.35) { const j = 1 + rnd(ws.length - 2); ws[j] += ','; }
    else if (Math.random() < 0.15) { const j = 1 + rnd(ws.length - 2); ws[j] += ';'; }
    if (Math.random() < 0.12) ws.push('<' + pick(COMMON) + '>');
    ws[ws.length - 1] += pick(['.', '.', '.', '?', ':']);
    out.push(ws.join(' '));
  }
  return out.join(' ');
}
function numbers(n) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const r = Math.random();
    if (r < 0.55) out.push(String(rnd(10 ** (1 + rnd(4)))));
    else if (r < 0.75) out.push(pick(['room', 'page', 'line', 'key', 'row', 'year', 'item', 'step']) + ' ' + (1 + rnd(99)));
    else out.push(Array.from({ length: 3 + rnd(3) }, () => rnd(10)).join(''));
  }
  return out.join(' ');
}
function symbols(n) {
  const out = [];
  for (let k = 0; k < n; k++) {
    if (Math.random() < 0.5) out.push(pick(SYM_PATTERNS));
    else { let s = ''; const L = 2 + rnd(2); for (let j = 0; j < L; j++) s += pick(RAISE_SYMS); out.push(s); }
  }
  return out.join(' ');
}
function navTokens(n) {
  const out = [];
  while (out.length < n) {
    if (Math.random() < 0.2) out.push(pick(NAV_EXTRA));
    else { const k = pick(NAV); const rep = 1 + rnd(3); for (let j = 0; j < rep; j++) out.push(k); }
  }
  return out.slice(0, n);
}
function snippets(count) {
  const pool = [...SNIPPETS].sort(() => Math.random() - 0.5).slice(0, count);
  const out = [];
  pool.forEach((s, k) => { out.push(...tok(s)); if (k < pool.length - 1) out.push('Enter'); });
  return out;
}
function weakList() {
  return Object.entries(store.stats)
    .filter(([, s]) => s.n >= 3)
    .map(([k, s]) => ({ k, rate: s.miss / s.n, avg: s.tn ? s.time / s.tn : 0, n: s.n }))
    .filter(x => x.k in MAP && x.k !== ' ')
    .sort((a, b) => (b.rate - a.rate) || (b.avg - a.avg));
}
function weakTokens(n) {
  const list = weakList();
  if (list.length < 4) return null;
  const weak = list.slice(0, 6).map(x => x.k);
  const letters = weak.filter(k => /^[a-zA-Z]$/.test(k)).map(k => k.toLowerCase());
  const out = [];
  for (let k = 0; k < n; k++) {
    const c = pick(weak);
    if (out.length) out.push(' ');
    if (/^[a-z]$/.test(c) || (/^[A-Z]$/.test(c) && Math.random() < 0.5)) {
      const w = wordsFor(AZ, letters.join('') || c.toLowerCase(), 1)[0];
      out.push(...tok(/^[A-Z]$/.test(c) ? cap(w) : w));
    } else if (/^[A-Z]$/.test(c)) {
      out.push(...tok(c + pseudo(AZ, null)));
    } else if (c.length > 1) {
      out.pop(); out.push(c, c);
    } else {
      out.push(...tok(pick([c + c, pick(AZ) + c + pick(AZ), c + pseudo(AZ, null), pseudo(AZ, null) + c])));
    }
  }
  if (out[0] === ' ') out.shift();
  return out;
}
function customTokens() {
  const t = (store.custom || '')
    .replace(/\r/g, '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...')
    .replace(/ /g, ' ').trim();
  const out = tok(t);
  while (out.length && out[out.length - 1] === 'Enter') out.pop();
  return out;
}

/* ---------- Lessons ---------- */
const LESSONS = [
  { id: 'home', group: 'Base layer', name: 'Home row', desc: "A S D F G · H J K L ; '",
    gen: n => tok(wordsFor('asdfghjkl', null, n).map(w => { const r = Math.random(); return r < 0.12 ? w + ';' : r < 0.2 ? w + "'s" : w; }).join(' ')) },
  { id: 'top', group: 'Base layer', name: 'Top row', desc: 'Q W E R T · Y U I O P (+ home row)',
    gen: n => tok(wordsFor('qwertyuiopasdfghjkl', 'qwertyuiop', n).join(' ')) },
  { id: 'bottom', group: 'Base layer', name: 'Bottom row', desc: 'Z X C V B · N M , . / (+ home row)',
    gen: n => { const ws = wordsFor('zxcvbnmasdfghjkl', 'zxcvbnm', n);
      return tok(ws.map(w => { const r = Math.random(); return r < 0.12 ? w + ',' : r < 0.2 ? w + '.' : r < 0.26 ? w + '/' + pick(ws) : w; }).join(' ')); } },
  { id: 'letters', group: 'Base layer', name: 'All letters', desc: 'Every letter, extra rare ones (q z x j k v)',
    gen: n => tok(wordsFor(AZ, 'qzxjkvbpwy', n).join(' ')) },
  { id: 'words', group: 'Base layer', name: 'Common words', desc: 'The most used English words',
    gen: n => tok(Array.from({ length: n }, () => pick(COMMON)).join(' ')) },
  { id: 'caps', group: 'Base layer', name: 'Capitals + punctuation', desc: 'Shift, ; : \' " , . < > / ?',
    gen: n => tok(sentences(n)) },
  { id: 'hrm-caps', group: 'Home-row mods', name: 'Capitals', desc: 'Shift = hold the home key on the OTHER hand: J for left-hand letters, F for right-hand ones',
    gen: n => tok(Array.from({ length: n }, () => { const w = pick(COMMON); return Math.random() < 0.65 ? cap(w) : w; }).join(' ')) },
  { id: 'hrm-rolls', group: 'Home-row mods', name: 'Fast rolls', desc: 'Words full of A S D F J K L at full speed: keep the misfire count at 0',
    gen: n => tok(wordsFor(AZ, 'asdfjkl', n).join(' ')) },
  { id: 'shortcuts', group: 'Home-row mods', name: 'Shortcuts', desc: 'Ctrl / Cmd chords: hold the mod on the opposite hand, tap the key',
    gen: n => drill(SHORTCUTS, Math.round(n * 0.5)) },
  { id: 'numbers', group: 'LOWER (left thumb)', name: 'Numbers', desc: 'Hold LOWER: 1 2 3 4 5 · 6 7 8 9 0',
    gen: n => tok(numbers(Math.round(n * 0.8))) },
  { id: 'nav', group: 'LOWER (left thumb)', name: 'Arrows + navigation', desc: 'Hold LOWER: ← ↓ ↑ → on H J K L, Home PgDn PgUp End',
    gen: n => navTokens(Math.round(n * 1.4)) },
  { id: 'symbols', group: 'RAISE (right thumb)', name: 'Symbols', desc: 'Hold RAISE: ! @ # $ % ^ & * ( ) - = [ ] \\ ` _ + { } | ~',
    gen: n => tok(symbols(Math.round(n * 0.8))) },
  { id: 'code', group: 'RAISE (right thumb)', name: 'Code snippets', desc: 'Brackets, operators, Enter between lines',
    gen: n => snippets(Math.max(3, Math.round(n / 5))) },
  { id: 'vim', group: 'vim · tmux · Claude', name: 'Vim', desc: 'Motions, text objects, Esc on the pinky, LazyVim <Space> keys',
    gen: n => drill(VIM, n) },
  { id: 'tmux', group: 'vim · tmux · Claude', name: 'tmux', desc: 'Prefix = tap the left outer thumb (Ctrl+A), then a key. Ctrl+h/j/k/l moves between panes',
    gen: n => drill(TMUX, Math.round(n * 0.7)) },
  { id: 'claude', group: 'vim · tmux · Claude', name: 'Claude Code', desc: 'Shift+Tab modes, Esc to interrupt, Ctrl+R/G/O, slash commands, ! and @',
    gen: n => drill(CLAUDE, n) },
  { id: 'mixed', group: 'Review', name: 'Mixed', desc: 'Words, sentences, numbers, symbols and code',
    gen: n => { const q = Math.max(3, Math.round(n / 4));
      return tok([wordsFor(AZ, null, q).join(' '), sentences(q), numbers(Math.round(q / 1.5)), symbols(Math.round(q / 1.5)), pick(SNIPPETS)]
        .sort(() => Math.random() - 0.5).join(' ')); } },
  { id: 'weak', group: 'Review', name: 'Weak keys', desc: 'Built from the keys you miss most', gen: n => weakTokens(n) },
  { id: 'custom', group: 'Review', name: 'Your own text', desc: 'Paste anything', gen: () => customTokens() },
  { id: 'free', group: 'Explore', name: 'Free play', desc: 'Press any key to see where it lives', gen: () => null },
];
const LEN = { short: 15, normal: 30, long: 60 };
const lessonById = id => LESSONS.find(l => l.id === id) || LESSONS[0];

/* ---------- Storage ---------- */
const KEY = 'corne-playground-v1';
let store = { settings: { mode: 'stop', length: 'normal', fingers: true, heat: false }, stats: {}, history: [], custom: '', lesson: 'home' };
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && typeof s === 'object') store = { ...store, ...s, settings: { ...store.settings, ...(s.settings || {}) } };
} catch (e) { /* no storage: works for this visit only */ }
Object.keys(store.stats).forEach(k => { if (isChord(k)) registerChord(k); });
function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }

/* ---------- State ---------- */
let state;
function freshState(lesson) {
  return { lesson, tokens: null, spans: [], marks: [], idx: 0, firstTry: true, started: 0, ended: 0, lastT: 0,
    keys: 0, errors: 0, misfires: 0, note: '', runMiss: {}, done: false, peek: null, freeKey: null, freeLabel: null, freeLayer: 'base', editing: false };
}

/* ---------- Board ---------- */
const boardEl = $('#board');
const keyEls = [];
for (let i = 0; i < 42; i++) {
  const d = document.createElement('div');
  d.className = 'key f-' + fingerClass(i);
  d.innerHTML = '<span class="lab"></span><span class="sub"></span>';
  d.addEventListener('animationend', () => d.classList.remove('fl-ok', 'fl-bad'));
  d.addEventListener('click', () => onKeyClick(i));
  boardEl.appendChild(d); keyEls.push(d);
}
function layoutBoard() {
  const s = boardEl.clientWidth / BW; if (!s) return;
  boardEl.style.height = (BH * s) + 'px';
  boardEl.style.setProperty('--fs', Math.max(10, s * 4.4) + 'px');
  const sz = 17.4 * s;
  keyEls.forEach((d, i) => {
    const g = keyGeom(i);
    d.style.width = d.style.height = sz + 'px';
    d.style.left = ((g.x - BX0) * s - sz / 2) + 'px';
    d.style.top = ((g.y - BY0) * s - sz / 2) + 'px';
    d.style.transform = g.rot ? `rotate(${g.rot}deg)` : '';
    d.style.borderRadius = Math.max(5, s * 2.4) + 'px';
  });
}
if (window.ResizeObserver) new ResizeObserver(layoutBoard).observe(boardEl);
window.addEventListener('resize', layoutBoard);

const tabsEl = $('#tabs');
for (const L of Object.keys(LAYERS)) {
  const b = document.createElement('button');
  b.textContent = LAYER_NAMES[L]; b.dataset.layer = L;
  b.addEventListener('click', () => { state.peek = (state.peek === L && state.lesson !== 'free') ? null : L;
    if (state.lesson === 'free') { state.freeLayer = L; state.peek = null; state.freeKey = null; state.freeLabel = null; renderFree(); }
    updateBoard(); });
  tabsEl.appendChild(b);
}

function heatRate(o) {
  const s = o && store.stats[o];
  return s && s.n >= 3 ? s.miss / s.n : 0;
}
function currentTarget() {
  if (state.lesson === 'free') {
    if (state.freeKey && MAP[state.freeKey]) return { ...MAP[state.freeKey], ch: state.freeKey };
    return null;
  }
  if (state.done || !state.tokens || state.idx >= state.tokens.length) return null;
  const t = state.tokens[state.idx];
  return MAP[t] ? { ...MAP[t], ch: t } : null;
}
function updateBoard() {
  const target = currentTarget();
  let layer = 'base';
  if (state.lesson === 'free') layer = target ? target.layer : state.freeLayer;
  else if (target) layer = target.layer;
  if (state.peek) layer = state.peek;
  const labs = LAYERS[layer];
  boardEl.classList.toggle('fingers', !!store.settings.fingers);
  boardEl.classList.toggle('free-mode', state.lesson === 'free');
  keyEls.forEach((d, i) => {
    let lab = labs[i], trans = false, none = false;
    if (lab === null) { lab = BASE[i]; trans = true; }
    if (lab === N) { lab = ''; none = true; }
    const isT = !!target && target.layer === layer && target.i === i;
    if (isT && target.shift) lab = target.ch;
    const isMod = !!target && target.layer === layer && holdsFor(target).includes(i);
    d.firstChild.textContent = lab;
    d.children[1].textContent = (layer === 'base' || trans) ? (HOLD_SUB[i] || '') : '';
    d.classList.toggle('trans', trans);
    d.classList.toggle('none', none);
    d.classList.toggle('small', lab.length > 2 || (lab.length === 2 && !/^[A-Z]{2}$/.test(lab) && lab !== 'Fn'));
    d.classList.toggle('held', (HELD[layer] || []).includes(i) && !isMod);
    d.classList.toggle('target', isT || (state.lesson === 'free' && state.freeLabel === i && !target));
    d.classList.toggle('mod', isMod);
    let heat = 0;
    if (store.settings.heat && !trans && !none) {
      const o = outOf(labs[i]);
      heat = Math.max(heatRate(o), layer === 'base' && o ? heatRate(/^[a-z]$/.test(o) ? o.toUpperCase() : SHIFTED[o]) : 0);
    }
    d.classList.toggle('heat', heat > 0);
    if (heat > 0) d.style.setProperty('--heat', Math.min(85, Math.round(15 + heat * 200)) + '%');
  });
  for (const b of tabsEl.children) {
    b.classList.toggle('active', b.dataset.layer === layer);
    b.classList.toggle('need', !!target && b.dataset.layer === target.layer && target.layer !== layer);
  }
  $('#layerNote').textContent = LAYER_NOTES[layer];
  $('#fingerLegend').style.display = store.settings.fingers ? '' : 'none';
}
function flash(i, ok) {
  if (i == null) return;
  const d = keyEls[i]; d.classList.remove('fl-ok', 'fl-bad'); void d.offsetWidth; d.classList.add(ok ? 'fl-ok' : 'fl-bad');
}
function flashFor(k, ok) {
  const m = MAP[k]; if (!m) return;
  flash(m.i, ok);
  holdsFor(m).forEach(i => flash(i, ok));
}

/* ---------- Text ---------- */
const textEl = $('#text');
function buildText() {
  textEl.innerHTML = ''; state.spans = [];
  const frag = document.createDocumentFragment();
  state.tokens.forEach(t => {
    const s = document.createElement('span');
    let base = 'tk';
    if (t.length > 1) { base += ' chip'; s.textContent = DISP[t] || t; }
    else { s.textContent = t; if (t === ' ') base += ' sp'; }
    s._base = base; frag.appendChild(s); state.spans.push(s);
    if (t === 'Enter') frag.appendChild(document.createElement('br'));
  });
  textEl.appendChild(frag); textEl.scrollTop = 0;
}
function paintText(nowErr) {
  state.spans.forEach((s, i) => {
    const m = state.marks[i];
    let c = s._base;
    if (m) c += ' ' + m;
    if (i === state.idx && !state.done) c += ' cur' + (nowErr ? ' now-err' : '');
    if (s.className !== c) s.className = c;
  });
  const cur = state.spans[Math.min(state.idx, state.spans.length - 1)];
  if (cur) {
    const lh = parseFloat(getComputedStyle(textEl).lineHeight) || 40;
    const top = cur.offsetTop;
    if (top - textEl.scrollTop > lh * 1.5 || top < textEl.scrollTop) textEl.scrollTop = Math.max(0, top - lh);
  }
}
function keyName(t) {
  if (t === ' ') return 'Space';
  if (t.length > 1) return DISP[t] && DISP[t].length === 1 ? DISP[t] + ' ' + t.replace('Arrow', '') : (DISP[t] || t);
  return t;
}
const homeKey = i => BASE[i];
function holdText(sym, pos) {
  return `hold <b>${esc(homeKey(pos))}</b> (${fingerName(pos)}) as ${MOD_NAME[sym]}`;
}
function describe(m) {
  if (m.thumbPrefix) return 'tap the <b>left outer thumb</b>: it sends Ctrl+A, the tmux prefix';
  const parts = [];
  if (m.layer === 'lower') parts.push('hold <b>LOWER</b> (left thumb)');
  if (m.layer === 'raise') parts.push('hold <b>RAISE</b> (right thumb)');
  if (m.shift) parts.push(holdText('⇧', shiftPos(m.i)));
  if (m.mods) m.mods.forEach((s, k) => {
    let alt = '';
    if (s === '⌃' && isLeft(m.i)) alt = ', or the Esc/Ctrl pinky key';
    if (s === '⌘') alt = ', or hold the left outer thumb';
    parts.push(holdText(s, m.holds[k]) + alt);
  });
  const what = m.i === 12 ? 'tap the <b>Esc/Ctrl</b> key (caps-lock spot)' : `press with your <b>${fingerName(m.i)}</b>, ${rowName(m.i)}`;
  parts.push(what);
  return parts.join(' + ');
}
function updateHint() {
  const h = $('#hint');
  if (state.lesson === 'free' || state.done || !state.tokens || state.editing) { h.innerHTML = ''; return; }
  const t = state.tokens[state.idx];
  const lead = state.started ? '' : 'Start typing; the timer starts on your first key. ';
  h.innerHTML = `${lead}Next: <span class="big">${esc(keyName(t))}</span>: ${describe(MAP[t])}` +
    (state.note ? `<span class="note">${state.note}</span>` : '');
}
// A modifier showing up where plain typing was expected = a home-row key was held too long.
function misfireNote(k, t) {
  if (isChord(k) && !isChord(t)) {
    const mods = [...CHORD_RE.exec(k)[1]].map(s => MOD_NAME[s]).join('+');
    return `Misfire: <b>${esc(k)}</b>. A home-row key was held as ${mods}. Lift each home key before the next key goes down.`;
  }
  if (t.length === 1 && t !== k && (t.toUpperCase() === k && /[a-z]/.test(t) || SHIFTED[t] === k)) {
    return `Misfire: Shift. <b>F</b> or <b>J</b> was held a moment too long before <b>${esc(t)}</b>.`;
  }
  return '';
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Stats ---------- */
const fmtTime = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function liveNumbers() {
  const end = state.done ? state.ended : performance.now();
  const ms = state.started ? end - state.started : 0;
  const good = state.marks.filter(m => m === 'ok' || m === 'fixed').length;
  const wpm = ms > 1500 ? Math.round((good / 5) / (ms / 60000)) : 0;
  const acc = state.keys ? Math.round(100 * (state.keys - state.errors) / state.keys) : 100;
  return { ms, wpm, acc };
}
function updateStats() {
  if (!state.tokens) { $('#sWpm').textContent = '0'; $('#sAcc').textContent = '100%'; $('#sTime').textContent = '0:00'; $('#prog').style.width = '0'; return; }
  const { ms, wpm, acc } = liveNumbers();
  $('#sWpm').textContent = wpm; $('#sAcc').textContent = acc + '%'; $('#sTime').textContent = fmtTime(ms);
  $('#prog').style.width = (100 * state.idx / state.tokens.length) + '%';
}
setInterval(() => { if (state && state.started && !state.done) updateStats(); }, 250);
function recordStat(t, miss, dt) {
  const s = store.stats[t] || (store.stats[t] = { n: 0, miss: 0, time: 0, tn: 0 });
  s.n++; if (miss) s.miss++;
  if (dt != null && dt > 0 && dt < 3000) { s.time += dt; s.tn++; }
}

/* ---------- Drill flow ---------- */
let lastTokens = null;
function newDrill(repeat) {
  const L = lessonById(store.lesson);
  state = freshState(L.id);
  $('#result').hidden = true;
  $('#custom').hidden = true;
  textEl.hidden = false;
  $('#lessonName').textContent = L.name;
  $('#lessonDesc').innerHTML = esc(L.desc);
  if (L.id === 'free') { renderFree(); afterChange(); return; }
  let tokens = repeat && lastTokens ? lastTokens : L.gen(LEN[store.settings.length] || 30);
  if (L.id === 'weak' && !tokens) {
    tokens = lessonById('letters').gen(LEN[store.settings.length] || 30);
    $('#lessonDesc').innerHTML = 'Not enough data yet: finish a few drills first. Practising all letters meanwhile.';
  }
  if (L.id === 'custom') {
    $('#lessonDesc').innerHTML = esc(L.desc) + ' · <button class="link" id="editCustom">edit text</button>';
    $('#editCustom').addEventListener('click', openCustom);
    if (!tokens || !tokens.length) { openCustom(); return; }
  }
  state.tokens = tokens; lastTokens = tokens;
  buildText(); paintText(); afterChange();
}
function openCustom() {
  state.editing = true; state.tokens = null;
  textEl.hidden = true; $('#result').hidden = true; $('#custom').hidden = false;
  $('#customText').value = store.custom || '';
  $('#customText').focus();
  afterChange();
}
$('#customGo').addEventListener('click', () => {
  store.custom = $('#customText').value; save();
  if (!customTokens().length) { $('#customText').focus(); return; }
  $('#customText').blur(); newDrill();
});
function afterChange() { updateBoard(); updateHint(); updateStats(); renderLessons(); }

function finish() {
  state.done = true; state.ended = performance.now();
  const { ms, wpm, acc } = liveNumbers();
  const prevBest = bestFor(state.lesson);
  store.history.unshift({ lesson: state.lesson, wpm, acc, ms, n: state.tokens.length, mf: state.misfires, at: Date.now() });
  store.history = store.history.slice(0, 100);
  save();
  const misses = Object.entries(state.runMiss).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const missHtml = misses.length
    ? 'Missed: ' + misses.map(([k, c]) => `<code>${esc(keyName(k))}</code>${c > 1 ? ' ×' + c : ''}`).join(', ')
    : 'No misses. Clean run.';
  const best = prevBest != null && wpm > prevBest ? ` <span class="newbest">New best for this lesson (was ${prevBest} wpm)</span>` : '';
  const r = $('#result');
  r.innerHTML = `<h3>Drill done.${best}</h3>
    <div class="res-stats"><div><b>${wpm}</b><span>wpm</span></div><div><b>${acc}%</b><span>accuracy</span></div><div><b>${fmtTime(ms)}</b><span>time</span></div></div>
    <div class="res-miss">${missHtml}</div>
    ${state.misfires ? `<div class="res-mf">Home-row mod misfires: <b>${state.misfires}</b>. Lift home keys sooner when rolling between hands.</div>`
      : /^hrm-/.test(state.lesson) ? '<div class="res-mf">No home-row mod misfires.</div>' : ''}
    <div class="row"><button class="primary" data-act="next">Next drill <kbd>Enter</kbd></button>
    <button class="plain" data-act="again">Same text again <kbd>R</kbd></button></div>`;
  r.querySelector('[data-act=next]').addEventListener('click', () => newDrill());
  r.querySelector('[data-act=again]').addEventListener('click', () => newDrill(true));
  textEl.hidden = true; r.hidden = false;
  updateStats(); updateBoard(); updateHint(); renderLessons(); renderSide();
}

/* ---------- Free play ---------- */
function renderFree() {
  textEl.hidden = false;
  let big = '', info = 'Press any key on your Corne.';
  if (state.freeKey) {
    const m = MAP[state.freeKey];
    big = esc(keyName(state.freeKey));
    info = m ? (m.chord ? describe(m) : `${LAYER_NAMES[m.layer]} layer: ${describe(m)}`) : 'This key is not on the Corne layout.';
  } else if (state.freeLabel != null) {
    const i = state.freeLabel;
    const lab = LAYERS[state.freeLayer][i];
    const real = lab === null ? BASE[i] : lab;
    const o = outOf(real);
    big = esc(real === N ? 'nothing' : real);
    const onBase = lab === null || state.freeLayer === 'base';
    const what = real === N ? 'does nothing on this layer'
      : (SPECIAL_INFO[real] || (o ? `tap: ${esc(keyName(o))}` : '')) + (onBase ? holdInfo(i) : '');
    info = `${LAYER_NAMES[state.freeLayer]} layer, ${fingerName(i)}, ${rowName(i)}: ${what}` +
      (lab === null && state.freeLayer !== 'base' ? ' (same as Base)' : '');
  }
  textEl.innerHTML = `<div class="free"><div class="free-key">${big || '…'}</div><div class="free-info">${info}</div>
    <div class="muted">Click a layer tab to browse it, or click a key on the board to see what it does.</div></div>`;
}
function onKeyClick(i) {
  if (state.lesson !== 'free') return;
  const L = state.freeKey && MAP[state.freeKey] ? MAP[state.freeKey].layer : state.freeLayer;
  state.freeLayer = state.peek || L; state.peek = null;
  state.freeKey = null; state.freeLabel = i;
  renderFree(); updateBoard();
}

/* ---------- Keyboard ---------- */
const IGNORE = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Fn', 'FnLock', 'Dead', 'Unidentified', 'OS', 'Hyper', 'Super']);
document.addEventListener('keydown', e => {
  const tg = e.target;
  if (tg && /^(TEXTAREA|INPUT|SELECT)$/.test(tg.tagName)) return;
  if (e.isComposing || IGNORE.has(e.key)) return;
  const chord = chordToken(e);
  const drilling = state.lesson === 'free' || (!!state.tokens && !state.done && !state.editing);
  // Outside a drill, leave browser shortcuts alone (Cmd+R etc.).
  if (chord && chord !== '⇧⇥' && !drilling) return;
  const k = chord || e.key;
  if (chord) registerChord(chord);
  if (chord || k.length === 1 || k in MAP || k === 'Escape' || k === 'Backspace') e.preventDefault();
  else return;
  if (tg && tg.tagName === 'BUTTON') tg.blur();
  if (e.repeat) return;

  if (state.lesson === 'free') {
    state.freeKey = k; state.freeLabel = null; state.peek = null;
    if (MAP[k]) { state.freeLayer = MAP[k].layer; flashFor(k, true); }
    renderFree(); updateBoard(); return;
  }
  const want = state.tokens && !state.done ? state.tokens[state.idx] : null;
  if (k === 'Escape' && want !== 'Escape') { save(); newDrill(); return; }
  if (state.editing || !state.tokens) return;
  if (state.done) {
    if (k === 'Enter' || k === ' ') newDrill();
    else if (k === 'r' || k === 'R') newDrill(true);
    return;
  }
  const flow = store.settings.mode === 'flow';
  if (k === 'Backspace') {
    if (flow && state.idx > 0) { state.idx--; state.marks[state.idx] = null; state.firstTry = true; paintText(); afterKey(); }
    return;
  }
  const now = performance.now();
  if (!state.started) { state.started = now; state.lastT = now; }
  state.peek = null;
  const t = state.tokens[state.idx];
  state.keys++;
  let nowErr = false;
  if (k === t) {
    if (state.firstTry) recordStat(t, false, state.idx > 0 ? now - state.lastT : null);
    state.marks[state.idx] = state.firstTry ? 'ok' : 'fixed';
    state.idx++; state.firstTry = true; state.lastT = now; state.note = '';
    flashFor(k, true);
  } else {
    state.errors++;
    const mf = misfireNote(k, t);
    if (mf) { state.misfires++; state.note = mf; } else state.note = '';
    if (state.firstTry) { recordStat(t, true, null); state.runMiss[t] = (state.runMiss[t] || 0) + 1; }
    flashFor(k, false);
    if (flow) { state.marks[state.idx] = 'err'; state.idx++; state.firstTry = true; state.lastT = now; }
    else { state.firstTry = false; nowErr = true; }
  }
  if (state.idx >= state.tokens.length) { paintText(); finish(); return; }
  paintText(nowErr); afterKey();
});
function afterKey() { updateBoard(); updateHint(); updateStats(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);
// keep focus off buttons so Space/Enter type instead of clicking
document.addEventListener('click', e => {
  if (e.target.closest('button')) setTimeout(() => { const a = document.activeElement; if (a && a.tagName === 'BUTTON') a.blur(); }, 0);
});

/* ---------- Sidebar, history, weak keys ---------- */
function bestFor(id) {
  const runs = store.history.filter(h => h.lesson === id);
  return runs.length ? Math.max(...runs.map(h => h.wpm)) : null;
}
function renderLessons() {
  const nav = $('#lessons'); nav.innerHTML = '';
  let g = null;
  for (const L of LESSONS) {
    if (L.group !== g) { g = L.group; const h = document.createElement('div'); h.className = 'grp'; h.textContent = g; nav.appendChild(h); }
    const b = document.createElement('button');
    b.className = L.id === store.lesson ? 'active' : '';
    const best = bestFor(L.id);
    b.innerHTML = `<span>${esc(L.name)}</span>${best != null ? `<span class="best">${best} wpm</span>` : ''}`;
    b.addEventListener('click', () => { store.lesson = L.id; save(); newDrill(); });
    nav.appendChild(b);
  }
}
function renderSide() {
  const wl = weakList().filter(x => x.rate > 0).slice(0, 10);
  $('#weak').innerHTML = wl.length
    ? wl.map(x => `<div class="wk"><b>${esc(keyName(x.k))}</b><span>${Math.round(x.rate * 100)}% miss</span><span>${x.avg ? Math.round(x.avg) + ' ms' : ''}</span></div>`).join('')
    : '<span class="muted">Nothing yet. Keys you miss show up here after a few tries each; the Weak keys lesson drills them.</span>';
  const rows = store.history.slice(0, 8);
  $('#history').innerHTML = rows.length
    ? `<table><tr><th>Lesson</th><th class="num">wpm</th><th class="num">acc</th><th class="num">time</th><th class="num">when</th></tr>` +
      rows.map(h => `<tr><td>${esc(lessonById(h.lesson).name)}</td><td class="num">${h.wpm}</td><td class="num">${h.acc}%</td><td class="num">${fmtTime(h.ms)}</td><td class="num">${ago(h.at)}</td></tr>`).join('') + '</table>'
    : '<span class="muted">Finished drills show up here.</span>';
}
function ago(t) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'now'; if (s < 3600) return Math.round(s / 60) + ' min';
  if (s < 86400) return Math.round(s / 3600) + ' h'; return Math.round(s / 86400) + ' d';
}
let resetArmed = null;
$('#reset').addEventListener('click', () => {
  const b = $('#reset');
  if (!resetArmed) {
    b.textContent = 'Click again to erase all stats';
    resetArmed = setTimeout(() => { resetArmed = null; b.textContent = 'Reset all stats'; }, 3000);
    return;
  }
  clearTimeout(resetArmed); resetArmed = null; b.textContent = 'Reset all stats';
  store.stats = {}; store.history = []; save(); renderSide(); renderLessons(); updateBoard();
});

/* ---------- Settings ---------- */
const setMode = $('#setMode'), setLen = $('#setLen'), setFingers = $('#setFingers'), setHeat = $('#setHeat');
setMode.value = store.settings.mode; setLen.value = store.settings.length;
setFingers.checked = !!store.settings.fingers; setHeat.checked = !!store.settings.heat;
setMode.addEventListener('change', () => { store.settings.mode = setMode.value; save(); setMode.blur(); newDrill(true); });
setLen.addEventListener('change', () => { store.settings.length = setLen.value; save(); setLen.blur(); newDrill(); });
setFingers.addEventListener('change', () => { store.settings.fingers = setFingers.checked; save(); setFingers.blur(); updateBoard(); });
setHeat.addEventListener('change', () => { store.settings.heat = setHeat.checked; save(); setHeat.blur(); updateBoard(); });

/* ---------- Go ---------- */
layoutBoard();
newDrill();
renderSide();
window.__corne = { MAP, LAYERS, get state() { return state; } };
})();
