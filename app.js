const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html) => Object.assign(document.createElement(tag), {className: cls || '', innerHTML: html || ''});

/* ---- boot ---- */
const boot = $('#boot'), log = $('#bootlog');
const lines = ['HECKUR_OS 2027.1 (tty1)', '[ OK ] Loading kernel modules', '[ OK ] Mounting /dev/brain', '[ OK ] Starting coffee.service',
  '[ OK ] Raising firewall: Ghost-Lab', '[WARN] Curious visitor detected', '[ OK ] Tracing visitor... just kidding', '[ OK ] Decrypting portfolio ████████ 100%', '', 'ACCESS GRANTED'];
let bi = 0, bt;
function endBoot() { clearTimeout(bt); boot.remove(); }
(function step() { if (calm) return endBoot(); if (bi === lines.length) return bt = setTimeout(endBoot, 600); log.textContent += lines[bi++] + '\n'; bt = setTimeout(step, 170); })();
$('#skip').onclick = endBoot;

/* ---- wallpaper: warp tunnel / matrix rain ---- */
const cv = $('#bg'), cx = cv.getContext('2d'), glyphs = '01<>{}[]#$%&アカサタナ';
let W, H, mode = 1, mx = 0, my = 0, stars = [], drops = [];
const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--a').trim();
let ac = accent();
const rnd = () => glyphs[Math.random() * glyphs.length | 0];
function size() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  stars = Array.from({length: W < 700 ? 150 : 380}, () => ({x: (Math.random() - .5) * W, y: (Math.random() - .5) * H, z: Math.random() * W, c: rnd()}));
  drops = Array.from({length: Math.ceil(W / 16)}, () => Math.random() * -60);
}
addEventListener('resize', size); size();
addEventListener('pointermove', e => { mx = e.clientX - W / 2; my = e.clientY - H / 2; });
function frame() {
  cx.fillStyle = 'rgba(3,6,5,.28)'; cx.fillRect(0, 0, W, H); cx.fillStyle = ac;
  if (mode === 0) {
    for (const s of stars) {
      s.z -= 4; if (s.z < 1) s.z = W;
      const k = 300 / s.z, x = s.x * k + W / 2 - mx * k * .15, y = s.y * k + H / 2 - my * k * .15;
      cx.globalAlpha = Math.max(0, 1 - s.z / W); cx.font = Math.min(30, 8 * k + 4) + 'px monospace'; cx.fillText(s.c, x, y);
    }
    cx.globalAlpha = 1;
  } else {
    cx.font = '15px monospace';
    drops.forEach((d, i) => { cx.fillText(rnd(), i * 16, d * 16); drops[i] = d * 16 > H && Math.random() > .97 ? 0 : d + 1; });
  }
}
let last = 0;
(function loop(t = 0) { if (!document.hidden && t - last > 33) { frame(); last = t; } if (!calm) requestAnimationFrame(loop); })();

/* ---- original icon set: [top colour, bottom colour, glyph] ---- */
const ICONS = {
  terminal: ['#3a4750', '#0b0f12', '<path d="M13 17l9 7-9 7" stroke="#00ff9c"/><path d="M26 32h10"/>'],
  about: ['#8a6bff', '#4527b8', '<circle cx="24" cy="18" r="7"/><path d="M11 37c2-8 7-11 13-11s11 3 13 11"/>'],
  projects: ['#ff7a59', '#d62f4b', '<path d="M24 9c7 5 9 13 6 22H18c-3-9-1-17 6-22z"/><circle cx="24" cy="20" r="3.5"/><path d="M18 26l-6 7v5l7-4M30 26l6 7v5l-7-4M24 35v5"/>'],
  writeups: ['#35c8ff', '#1565c0', '<path d="M24 14c-4-3-9-3-14-2v24c5-1 10-1 14 2 4-3 9-3 14-2V12c-5-1-10-1-14 2zM24 14v24"/>'],
  trophies: ['#ffd54a', '#e08600', '<path d="M16 10h16v9c0 6-3 10-8 10s-8-4-8-10zM16 13h-6c0 6 3 9 7 9M32 13h6c0 6-3 9-7 9M24 29v7M17 38h14"/>'],
  arsenal: ['#2fe0a0', '#087a5b', '<path d="M24 8l14 5v10c0 9-6 14-14 17-8-3-14-8-14-17V13z"/><path d="M17 23l5 5 9-10"/>'],
  resume: ['#c9d6df', '#6b7f8e', '<path d="M13 8h15l8 8v24H13zM28 8v8h8M19 23h11M19 29h11M19 35h7"/>'],
  contact: ['#ff5fa8', '#a3167a', '<path d="M39 10L9 22l11 5 5 12zM20 27l19-17"/>']
};
let uid = 0;
const svg = id => { const [a, b, g] = ICONS[id], n = `g${uid++}`; return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="${n}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="12" fill="url(#${n})" stroke="#fff" stroke-opacity=".25"/><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${g}</g></svg>`; };

/* ---- window manager ---- */
const apps = {};
$$('#content section').forEach(s => apps[s.dataset.app] = {icon: s.dataset.icon, title: s.dataset.title, make: () => s.cloneNode(true)});
apps.terminal = {icon: '💻', title: 'terminal', make: makeTerminal};
let z = 10, opened = 0;
const wins = {};
const focus = w => w.style.zIndex = ++z;
function open(id) {
  if (!apps[id]) return false;
  let w = wins[id];
  if (w) { w.classList.remove('min'); focus(w); return true; }
  const a = apps[id], n = opened++ % 5;
  w = wins[id] = el('div', 'win', `<div class="bar"><button aria-label="Close"></button><button aria-label="Minimise"></button><button aria-label="Maximise"></button><em>heckur@os: ~/${a.title}</em></div><div class="body"></div>`);
  const ww = Math.min(640, innerWidth * .92), wh = Math.min(470, innerHeight * .7);
  Object.assign(w.style, {width: ww + 'px', height: wh + 'px', left: Math.max(0, (innerWidth - ww) / 2 + n * 28 - 56) + 'px', top: 60 + n * 24 + 'px'});
  const body = w.querySelector('.body'); body.append(a.make());
  if (id === 'terminal') body.style.padding = 0;
  const [x, mi, mxb] = w.querySelectorAll('.bar button');
  x.onclick = () => { w.remove(); delete wins[id]; mark(); };
  mi.onclick = () => w.classList.add('min');
  mxb.onclick = () => w.classList.toggle('max');
  w.addEventListener('pointerdown', () => focus(w));
  const bar = w.querySelector('.bar');
  bar.onpointerdown = e => {
    if (e.target.tagName === 'BUTTON') return;
    const dx = e.clientX - w.offsetLeft, dy = e.clientY - w.offsetTop;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = m => { w.style.left = Math.min(innerWidth - 60, Math.max(60 - w.offsetWidth, m.clientX - dx)) + 'px'; w.style.top = Math.min(innerHeight - 40, Math.max(36, m.clientY - dy)) + 'px'; };
    bar.onpointerup = bar.onpointercancel = () => bar.onpointermove = null;
  };
  $('#windows').append(w); focus(w); mark();
  if (id === 'terminal') w.querySelector('input').focus();
  return true;
}
const dockBtns = {};
const mark = () => Object.entries(dockBtns).forEach(([id, b]) => b.classList.toggle('on', !!wins[id]));
for (const id of ['terminal', 'about', 'projects', 'writeups', 'trophies', 'arsenal', 'resume', 'contact']) {
  const a = apps[id];
  const i = el('button', '', svg(id) + a.title), d = el('button', '', svg(id) + a.title);
  d.title = a.title; d.setAttribute('aria-label', a.title);
  i.onclick = d.onclick = () => open(id);
  $('#icons').append(i); $('#dock').append(d); dockBtns[id] = d;
}
$('#dock').onpointermove = e => { if (e.pointerType !== 'mouse') return; Object.values(dockBtns).forEach(b => { const r = b.getBoundingClientRect(), k = Math.max(0, 1 - Math.abs(e.clientX - r.x - r.width / 2) / 130); b.style.transform = `scale(${1 + k * .5}) translateY(${-k * 8}px)`; }); };
$('#dock').onpointerleave = () => Object.values(dockBtns).forEach(b => b.style.transform = '');

/* ---- flags ---- */
const found = new Set();
const FLAGS = [2230078471, 979450311, 1176528594]; // hashes only, no shortcuts
const hash = t => [...t].reduce((v, c) => Math.imul(v ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
function submit(f = '') {
  if (!FLAGS.includes(hash(f))) return 'Wrong flag. Keep digging.';
  if (found.has(f)) return 'Already captured.';
  found.add(f); $('#score').textContent = `⚑ ${found.size}/3`;
  if (found.size === 3) { setTheme(['#ffd700', '#ff8c00']); return '🏆 ALL FLAGS! You are root. Send me a screenshot, I want to talk to you.'; }
  return `Captured! ${3 - found.size} to go.`;
}
// no answer is stored here: the right input is what decrypts it
const vault = [64, 213, 97, 244, 9, 113, 36, 182, 204, 37, 210, 71, 189, 87, 129, 1, 110, 213, 117, 239, 226, 124, 222, 44, 191, 4, 119, 231, 85];
const spare = [203, 118, 230, 147, 26, 186, 83, 193, 103, 246, 103, 238, 148, 226, 28, 152, 55, 136, 224, 118, 103, 221, 135, 57, 170, 93, 214, 98, 208];
const unlock = (code, box = vault) => { const t = String.fromCharCode(...box.map((n, i) => n ^ (hash(code + i) & 255))); return hash(t) === FLAGS[2] ? t : ''; };
const short = k => k.replace('arrow', '')[0];
let keys = '';
addEventListener('keydown', e => {
  keys = (keys + short(e.key.toLowerCase())).slice(-10);
  const f = unlock(keys);
  if (f) alert('Cheat code accepted: ' + f + '\nSubmit it in the terminal.');
});

let n = 0;
$('.brand').onclick = () => { const f = unlock('tap' + ++n, spare); if (f) alert('Secret tap accepted: ' + f + '\nSubmit it in the terminal.'); };

/* ---- themes and top bar ---- */
const themes = [['#00ff9c', '#00d2e3'], ['#ff2e97', '#8a5bff'], ['#ff3b3b', '#ffb000'], ['#35c8ff', '#b4f8ff']];
let ti = 0;
function setTheme([a, b]) { const r = document.documentElement.style; r.setProperty('--a', a); r.setProperty('--b', b); ac = a; }
const acts = {theme: () => setTheme(themes[++ti % themes.length]), wall: () => mode ^= 1, plain: () => document.body.classList.toggle('plain')};
$$('[data-act]').forEach(b => b.onclick = acts[b.dataset.act]);
$$('a').forEach(a => { if (a.protocol.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; } });
setInterval(() => $('#clock').textContent = new Date().toLocaleTimeString('en-GB'), 1000);

/* ---- hero typing ---- */
const roles = ['Ethical Hacker', 'Penetration Tester', 'CTF Player', 'AI Security Builder'];
let r = 0, c = 0, dir = 1;
(function type() {
  c += dir; $('#typed').textContent = '> ' + roles[r].slice(0, c) + '_';
  let wait = dir > 0 ? 80 : 35;
  if (c === roles[r].length) { dir = -1; wait = 1300; } else if (c === 0) { dir = 1; r = (r + 1) % roles.length; }
  setTimeout(type, wait);
})();

/* ---- terminal ---- */
function makeTerminal() {
  const t = el('div', 'term', `<div></div><form><span>$</span><input aria-label="command" autocomplete="off" autocapitalize="off" spellcheck="false"></form>`);
  const out = t.firstChild, form = t.querySelector('form'), input = t.querySelector('input'), hist = [];
  let hi = 0;
  const print = s => { out.append(s + '\n'); t.scrollTop = t.scrollHeight; };
  const files = ['about', 'projects', 'writeups', 'trophies', 'arsenal', 'resume', 'contact'];
  const cmds = {
    help: () => 'whoami  ls  cat <file>  open <app>  neofetch  nmap  matrix  theme\nsubmit <flag>  cheat <code>  clear  exit\n(some commands are not listed...)',
    whoami: () => 'Yash Bhure (Heckur): ethical hacker, CTF player, open to internships.',
    ls: a => (a.includes('-a') || a.includes('-la') ? '.secret  ' : '') + files.join('  '),
    cat: ([f]) => f === '.secret' ? 'synt{uvqqra_svyrf_ner_abg_frperg}\n# hint: Caesar would rotate this 13 times' : files.includes(f) ? apps[f].make().textContent.replace(/[ \t]+/g, ' ').replace(/(\s*\n)+\s*/g, '\n').trim() : 'cat: no such file',
    open: ([a]) => open(a) ? 'opening ' + a + '...' : 'open: unknown app',
    neofetch: () => '  ☠   heckur@os\n      OS: HECKUR_OS (Kali at heart)\n      Role: Security student\n      Base: Pune, India\n      Flags: ' + found.size + '/3',
    nmap: () => 'PORT     STATE  SERVICE\n22/tcp   open   curiosity\n80/tcp   open   portfolio\n443/tcp  open   internship-offers\n9999/tcp closed giving-up',
    matrix: () => { mode ^= 1; return 'wallpaper switched'; },
    theme: () => { acts.theme(); return 'theme switched'; },
    submit: ([f]) => submit(f),
    cheat: a => unlock(a.map(w => short(w.toLowerCase())).join('')) || 'Nothing happens. Old gamers know the code.',
    clear: () => { out.textContent = ''; return ''; },
    exit: () => { t.closest('.win').querySelector('.bar button').click(); return ''; },
    sudo: a => a.join(' ') === 'hire-yash' ? (open('contact'), 'Excellent decision. Opening contact...') : a.join(' ') === 'rm -rf /' ? destroy() : 'visitor is not in the sudoers file. Try: sudo hire-yash'
  };
  print('Welcome to HECKUR_OS. Type help.');
  form.onsubmit = e => {
    e.preventDefault();
    const line = input.value.trim(); input.value = ''; if (!line) return;
    hist.push(line); hi = hist.length; print('$ ' + line);
    const [name, ...args] = line.split(/\s+/);
    const res = Object.hasOwn(cmds, name) ? cmds[name](args) : name + ': command not found';
    if (res) print(res);
  };
  input.onkeydown = e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    hi = Math.max(0, Math.min(hist.length, hi + (e.key === 'ArrowUp' ? -1 : 1))); input.value = hist[hi] || ''; e.preventDefault();
  };
  t.onclick = () => { if (!getSelection().toString()) input.focus(); };
  return t;
}
function destroy() {
  document.body.classList.add('boom');
  setTimeout(() => { document.body.classList.remove('boom'); alert('Nice try. System restored from backup 😎'); }, 1700);
  return 'Deleting everything...';
}
