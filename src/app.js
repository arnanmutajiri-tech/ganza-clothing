import Lenis from 'lenis';
import { ANIMALS, SETS, BASICS, ANIMAL_PIECES, CLOTH, SIZES, FACTS, PREORDER, WHATSAPP, byId, colours, money } from './data.js';
import { Film, AT, span, smooth, clamp } from './film.js';
import { Viewer } from './viewer.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width:820px)').matches || document.documentElement.classList.contains('tv'); // a TV gets the light version
const body = document.body, filmEl = $('.film'), stage = $('.stage');
history.scrollRestoration = 'manual';

/* ---------- page pieces built from the data ---------- */
const dark = f => { const n = parseInt(f.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 128; };
const eyes = $('.eyes');
ANIMALS.forEach((a, i) => { const b = el('button', 'eye', `<img src="img/${a.id}-chip.webp" alt="" width="240" height="240">`); b.type = 'button'; b.setAttribute('aria-label', a.name); b.setAttribute('aria-pressed', i === 0); b.onclick = () => choose(i); eyes.append(b); });
const tile = p => {
  const second = p.art ? `art-${p.art}` : p.other && `g-${p.other}-m`, b = el('button', `tile${second ? ' two' : ''}${dark(p.field) ? ' dark' : ''}${p.colour === 'White' ? ' lite' : ''}`, `<i class="in3" data-par="${small ? 14 : 26}"><img src="img/g-${p.hero}-m.webp" alt="" loading="lazy" width="720" height="720">${second ? `<img${p.art ? ' class="art"' : ''} src="img/${second}.webp" alt="" loading="lazy" width="900" height="900">` : ''}</i><em class="dyes">${ANIMAL_PIECES.includes(p) ? '' : colours(p).map(() => '<i></i>').join('')}</em><b>${p.name}</b><span>${money(p.price)}</span>`);
  $$('.dyes i', b).forEach((n, k) => n.style.setProperty('--s', colours(p)[k].sw)); b.setAttribute('aria-label', `${p.name}, ${money(p.price)}${ANIMAL_PIECES.includes(p) ? '' : `, ${colours(p).length} colours`}`);
  b.type = 'button'; b.dataset.open = p.id; b.style.setProperty('--f', p.field); return b;
};
// the shop: one group of five for each eye, then the pieces that go with all of them
const wall = list => { const w = el('div', 'wall'); w.append(...list.map(tile)); if (!small || window.tvRatio) { const i = $('.tile img:not(.art)', w); i.src = i.src.replace('-m.webp', '.webp'); } return w; };
const groups = $('.groups');
SETS.forEach((list, i) => {
  const a = ANIMALS[i], g = el('section', 'group', `<header><img src="img/${a.id}-chip.webp" alt="" loading="lazy" width="240" height="240"><h3>${a.name}</h3><p>${a.line}</p><button class="lnk" type="button">Go in through this eye</button></header>`);
  g.id = `set-${a.id}`; $('.lnk', g).onclick = () => enter(i); g.append(wall(list)); groups.append(g);
});
{ const g = el('section', 'group', '<header><h3>Every day</h3><p>Black, white and charcoal. These go with all four.</p></header>'); g.append(wall(BASICS)); groups.append(g); }
$('.trio').append(...ANIMAL_PIECES.map(tile));
const panels = $('.panels');
Object.entries(FACTS).forEach(([id, f], i) => {
  const d = el('article', `panel${i ? '' : ' on'}`, `<img src="img/${id}${window.tvRatio ? '-t' : small ? '-m' : ''}.webp" alt="${f.h}" loading="lazy" width="2048" height="1152"><div class="panel-t"><div class="panel-n"><h3>${f.h}</h3><p>${f.rw}</p></div><div class="panel-f"><p>${f.t}</p><a href="${f.src}" target="_blank" rel="noopener">Source: ${f.by}</a></div></div>`);
  d.style.setProperty('--x', f.x); d.tabIndex = 0; const on = () => $$('.panel').forEach(x => x.classList.toggle('on', x === d));
  d.addEventListener('pointerenter', on); d.addEventListener('focusin', on); d.addEventListener('click', on); panels.append(d);
});
// one kind of clothing at a time, from all the groups together
const cats = $('.cats'), flat = $('.flat');
[['Everything'], ['Tees', 'tee'], ['Hoodies', 'hoodie'], ['Jackets', 'bomber', 'jacket'], ['Joggers and sweats', 'joggers', 'sweats'], ['Jeans', 'jeans'], ['Caps', 'cap']].forEach(([name, ...kinds], i) => {
  const b = el('button', 'cat', name); b.type = 'button'; b.setAttribute('aria-pressed', !i);
  b.onclick = () => {
    $$('.cat').forEach(x => x.setAttribute('aria-pressed', x === b)); groups.hidden = !!i; flat.hidden = !i;
    const list = [...SETS.flat(), ...BASICS].filter(p => kinds.includes(p.kind)); flat.replaceChildren(...list.map(tile)); requestAnimationFrame(() => requestAnimationFrame(() => $$('.tile', flat).forEach(t => t.classList.add('in'))));
    $('.cats-say').textContent = i ? `${list.length} pieces` : 'All pieces';
  };
  cats.append(b);
});
const measure = () => $$('.panel').forEach(p => p.style.setProperty('--h', $('.panel-f', p).offsetHeight + 'px'));

/* ---------- smooth scroll ---------- */
const lenis = still ? null : new Lenis({ lerp: .1, wheelMultiplier: .95, anchors: false });
const go = (y, now) => lenis && !now ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo(0, y);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault();
  go(t.id === 'top' ? 0 : t.getBoundingClientRect().top + scrollY); if (a.classList.contains('skip')) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
});

/* ---------- the film ---------- */
let film = null; try { film = new Film($('.gl'), { small, still }); } catch { document.documentElement.classList.add('nogl'); }
const who = $('.hero-who'), hero = $('.hero');
const re = (n, c = 'swap') => { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); };
function choose(i) {
  const a = ANIMALS[i]; body.dataset.animal = a.id; $$('.eye').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('.hero-name').textContent = a.name; $('.hero-line').textContent = a.line; re(who); film?.choose(i); dress(i);
}
const show = (n, o) => { n.style.setProperty('--o', o.toFixed(3)); n.classList.toggle('on', o > .01); };
const hump = (p, a, b, c, d) => smooth(span(p, a, b)) * (1 - smooth(span(p, c, d)));
const piece = $('.piece'), dots = $('.piece-dots'); let cur = -1;
let set = SETS[0];
set.forEach((p, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', p.name); b.onclick = () => turnTo(i); dots.append(b); });
function setPiece(i) {
  if (i === cur) return; cur = i; const p = set[i]; $('h2', piece).textContent = p.name; $('.piece-kind').textContent = `${CLOTH[p.kind]}, ${p.colour.toLowerCase()}`;
  $('.piece-price').textContent = money(p.price); $('.piece-flip').hidden = !p.other; $$('button', dots).forEach((b, k) => b.setAttribute('aria-current', k === i)); flipTo = 0; re(piece);
}
let flipTo = 0, spinTo = 0;
// the words that change with the eye
function dress(i) {
  set = SETS[i]; cur = -1; spinTo = 0; $$('button', dots).forEach((b, k) => b.setAttribute('aria-label', set[k].name));
  const p = set[0], n = (i + 1) % ANIMALS.length; $('.roof-about').textContent = `The ${p.name}. ${p.about}`; $('.roof .btn').dataset.open = p.id;
  $('.roof-next').textContent = `Try the ${ANIMALS[n].name.toLowerCase()}'s eye`; $('.roof-next').onclick = () => enter(n);
}
function enter(i) { choose(i); go(0, true); $$('.eye')[i].focus({ preventScroll: true }); }
dress(0);
$('.piece-flip').onclick = () => { flipTo = flipTo ? 0 : 1; };
$('.piece-open').onclick = () => open(set[cur].id);
function turnTo(i) { let d = i - film.frontNow; const n = set.length; d = ((d % n) + n + n / 2 | 0) % n - (n / 2 | 0); spinTo = Math.round(spinTo) + d; }
// drag sideways to turn the ring
{ let id = null, x0 = 0, s0 = 0, moved = false; stage.addEventListener('pointerdown', e => { if (!inRing || e.target.closest('button')) return; id = e.pointerId; x0 = e.clientX; s0 = spinTo; moved = false; });
  addEventListener('pointermove', e => { if (film && e.pointerType !== 'touch') film.mouse = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; if (e.pointerId !== id) return; const d = x0 - e.clientX; if (Math.abs(d) > 8) moved = true; spinTo = s0 + d / innerWidth * (small ? 2.4 : 3.2); });
  const up = e => { if (e.pointerId !== id) return; id = null; spinTo = Math.round(spinTo); if (!moved && e.type === 'pointerup') { const f = e.clientX / innerWidth; if (f > .3 && f < .7) open(set[cur].id); else turnTo((cur + (f < .5 ? -1 : 1) + set.length) % set.length); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); }
let inRing = false, spin = 0, flip = 0, last = 0, lastY = 0; const nav = $('.nav'), arch = $('.archer'), amark = $('.archer .amark');
const stars = $('.stars'), sx = stars.getContext('2d'); let dust = [];
function drawStars(t, r) {
  const w = stars.width, h = stars.height; sx.clearRect(0, 0, w, h); const k = -r.top / innerHeight;
  for (const s of dust) { const y = ((s.y * h - k * s.z * h * .12) % h + h) % h; sx.globalAlpha = (still ? .7 : .45 + .4 * Math.sin(t * s.f + s.x * 60)) * s.z; sx.fillStyle = s.c; sx.beginPath(); sx.arc(s.x * w, y, s.z * 1.5 * (w / innerWidth), 0, 7); sx.fill(); }
  sx.globalAlpha = 1;
}
// Phones can report a wrong screen size while a page opens and never announce the right one, which stretched the
// picture. So the real size is compared on every frame, and a new one is taken over at once.
let sized = '';
function fit() {
  if (!stage.clientWidth || !stage.clientHeight) return;
  if (sized !== [stage.clientWidth, stage.clientHeight, arch.clientWidth, arch.clientHeight, devicePixelRatio].join()) size();
}
function size() {
  sized = [stage.clientWidth, stage.clientHeight, arch.clientWidth, arch.clientHeight, devicePixelRatio].join();
  if (stage.clientWidth && stage.clientHeight) film?.size(stage.clientWidth, stage.clientHeight); const d = Math.min(devicePixelRatio || 1, 1.5); stars.width = arch.clientWidth * d; stars.height = arch.clientHeight * d;
  if (!dust.length) dust = Array.from({ length: small ? 90 : 220 }, () => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random() ** 3 * .9, f: .6 + Math.random() * 1.6, c: Math.random() < .14 ? '#f0b565' : '#dfe4ff' })); measure();
}
addEventListener('resize', size); size(); document.fonts?.ready.then(measure);
let viewer = null;
function tick(ms) {
  requestAnimationFrame(tick); const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t; lenis?.raf(ms);
  fit(); if (pv.open) { viewer?.frame(dt, t); return; }
  const y = scrollY, len = filmEl.offsetHeight - innerHeight, p = clamp(y / Math.max(1, len));
  if (Math.abs(y - lastY) > 4) { nav.classList.toggle('up', y > lastY && y > innerHeight * .5); lastY = y; }
  if (y < filmEl.offsetHeight && film?.ok && film.w) {
    spin += (spinTo - spin) * (1 - Math.exp(-dt * 7)); flip += (flipTo - flip) * (1 - Math.exp(-dt * 6)); film.spin = spin; film.flip = flip;
    if (p > AT.last && spinTo % set.length) spinTo = 0;
    film.frame(p, dt, t);
    const h = 1 - smooth(span(p, .012, .075)); hero.style.setProperty('--k', (1 - h).toFixed(3)); show(hero, h);
    show($('.cap-a'), hump(p, .09, .125, .17, .20)); show($('.cap-b'), hump(p, .225, .255, .285, .315));
    const o = hump(p, AT.pieces - .008, AT.pieces + .012, AT.last - .008, AT.last + .012); inRing = o > .5; show(piece, o); if (o > 0) setPiece(film.frontNow);
    show($('.one'), hump(p, AT.rail + .02, AT.rail + .045, AT.roof - .012, AT.roof + .012)); show($('.roof'), smooth(span(p, AT.roof + .045, AT.roof + .075)));
  } else inRing = false;
  parallax(); reveal(); const r = arch.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { drawStars(t, r); const m = amark.getBoundingClientRect().top; amark.style.setProperty('--shot', still ? 1 : (1 - Math.pow(1 - span(-m, -innerHeight, -innerHeight * .74), 3)).toFixed(3)); }
}

/* ---------- parallax and small transitions ---------- */
$$('.pride h2,.archer h2,.more h2,.group h3').forEach(n => n.classList.add('rise')); $$('.shop-top p,.more-top p,.archer-copy>p,.sign,.foot-row').forEach(n => n.classList.add('fade'));
// checked by position, because a fully clipped element never counts as visible to an IntersectionObserver
let hidden = $$('.rise,.fade,.tile'); hidden.forEach(n => { if (n.matches('.tile')) n.style.transitionDelay = `${[...n.parentNode.children].indexOf(n) % 4 * 70}ms`; });
function reveal() { if (hidden.length) hidden = hidden.filter(n => { const r = n.getBoundingClientRect(); if (r.top > innerHeight * .93) return true; n.classList.add('in'); return false; }); }
const par = still ? [] : $$('[data-par]').map(n => ({ n, k: +n.dataset.par, on: false, box: n.closest('.tile') || n.parentNode }));
const near = new IntersectionObserver(l => l.forEach(e => par.forEach(p => { if (p.box === e.target) p.on = e.isIntersecting; })), { rootMargin: '10% 0px' }); par.forEach(p => near.observe(p.box));
function parallax() { for (const p of par) if (p.on) { const r = p.box.getBoundingClientRect(); p.n.style.setProperty('--y', `${(((r.top + r.height / 2) / innerHeight - .5) * 2 * p.k).toFixed(1)}px`); } }

/* ---------- product view ---------- */
const pv = $('.pv'); let sel = { size: null };
const openNow = d => { d.showModal(); lenis?.stop(); body.classList.add('locked'); };
const closed = () => { if (!$('dialog[open]')) { lenis?.start(); body.classList.remove('locked'); } };
function open(id, keep, colour) {
  const p = byId(id, colour) || byId(id); if (!p) return; const was = sel.size, swap = sel.id === id && pv.open; sel = { id, size: null, colour: p.colour };
  pv.style.setProperty('--f', p.field); pv.classList.toggle('dark', dark(p.field)); $('#pv-name').textContent = p.name; $('.pv-price').textContent = money(p.price) + (PREORDER ? ', pre-order' : ''); $('.pv-about').textContent = p.about; $('.pv-note').textContent = '';
  const cs = $('.pv-colours div'), sz = $('.pv-sizes div'); cs.replaceChildren(); sz.replaceChildren();
  (ANIMAL_PIECES.includes(p) ? ANIMAL_PIECES : colours(byId(id))).forEach(q => {
    const b = el('button', 'sw'), on = q === p; b.type = 'button'; b.style.setProperty('--s', q.sw); b.setAttribute('aria-label', q.colour); b.setAttribute('aria-pressed', on); if (on) $('.pv-colours b').textContent = q.colour;
    b.onclick = () => { if (!on) { open(q.id, true, q.colour); $(`.sw[aria-label="${q.colour}"]`).focus(); } }; cs.append(b);
  });
  const pick = (s, b) => { sel.size = s; $$('.sz', sz).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.pv-sizes b').textContent = s; $('.pv-note').textContent = ''; };
  $('.pv-sizes b').textContent = 'pick one';
  SIZES[p.kind].forEach(s => { const b = el('button', 'sz', s); b.type = 'button'; b.setAttribute('aria-pressed', false); b.onclick = () => pick(s, b); sz.append(b); if (SIZES[p.kind].length === 1 || (keep && s === was)) pick(s, b); });
  if (!pv.open) { openNow(pv); pv.tabIndex = -1; pv.focus({ preventScroll: true }); }
  const link = `#/${id}${p.key ? '/' + p.colour.toLowerCase().replace(' ', '-') : ''}`; if (location.hash !== link) history.replaceState(null, '', link);
  if (!viewer) try { viewer = new Viewer($('.pv-gl'), still, small); viewer.touched = () => $('.pv-hint').classList.add('off'); } catch { $('.pv-hint').textContent = ''; }
  viewer?.show(p, swap);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); });
$('.pv-x').onclick = () => pv.close();
// while the view is still opening, its growing circle does not cover the Close button yet, so the press lands on the dialog
pv.addEventListener('click', e => { if (e.target !== pv) return; const r = $('.pv-x').getBoundingClientRect(); if (e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8) pv.close(); });
 pv.addEventListener('close', () => { history.replaceState(null, '', location.pathname + location.search); closed(); });

/* ---------- bag ---------- */
const bagD = $('.bag'), KEY = 'ganza-bag'; let bag = [];
try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) bag = v.filter(x => x && byId(x.id) && (!x.colour || byId(x.id, x.colour)) && SIZES[byId(x.id).kind].includes(x.size) && Number.isInteger(x.n) && x.n > 0 && x.n < 100).map(({ id, size, n, colour }) => ({ id, size, n, colour: colour || byId(id).colour })); } catch { /* start empty */ }
function drawBag() {
  try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { /* private mode */ }
  const n = bag.reduce((a, x) => a + x.n, 0); $('.bag-btn b').textContent = n; $('.bag-btn').setAttribute('aria-label', `Bag, ${n} ${n === 1 ? 'piece' : 'pieces'}`);
  const l = $('.bag-list'); l.replaceChildren(); $('.bag-total b').textContent = money(bag.reduce((a, x) => a + x.n * byId(x.id).price, 0)); $('.bag-pay').disabled = !n; $('.bag-note').textContent = '';
  if (!n) l.append(el('li', 'bag-empty', 'Nothing in here yet. The archer is waiting.'));
  bag.forEach((x, i) => { const p = byId(x.id, x.colour), li = el('li', '', `<img src="img/g-${p.hero}-m.webp" alt="" width="84" height="84"><div><b>${p.name}</b><small>${p.colour}, ${x.size}</small><div class="qty"><button type="button" aria-label="One less">−</button><i>${x.n}</i><button type="button" aria-label="One more">+</button></div></div><strong>${money(p.price * x.n)}</strong>`);
    const [a, b] = $$('button', li); a.onclick = () => { if (--x.n < 1) bag.splice(i, 1); drawBag(); $('.bag-x').focus(); }; b.onclick = () => { x.n = Math.min(99, x.n + 1); drawBag(); $$('.qty', l)[i].lastElementChild.focus(); }; l.append(li); });
}
$('.pv-add').onclick = () => {
  const p = byId(sel.id, sel.colour), note = $('.pv-note'); if (!sel.size) { note.textContent = 'Pick a size first.'; $('.sz').focus(); return; }
  const same = bag.find(x => x.id === p.id && x.size === sel.size && x.colour === p.colour); if (same) same.n = Math.min(99, same.n + 1); else bag.push({ id: p.id, colour: p.colour, size: sel.size, n: 1 });
  drawBag(); re($('.bag-btn'), 'pop'); pv.close(); openNow(bagD);
};
$('.bag-btn').onclick = () => openNow(bagD); $('.bag-x').onclick = () => bagD.close(); bagD.addEventListener('close', closed); bagD.addEventListener('click', e => { if (e.target === bagD) bagD.close(); });
// the order is written out as a WhatsApp message; nothing is sent until the buyer presses send there
$('.bag-end').onsubmit = e => {
  e.preventDefault(); const f = e.target, name = f.elements.name, area = f.elements.area, miss = [name, area].find(i => !i.value.trim());
  [name, area].forEach(i => i.setAttribute('aria-invalid', !i.value.trim())); if (miss) { $('.bag-note').textContent = miss === name ? 'Add your name so we know who to answer.' : 'Add your area so we can plan delivery.'; miss.focus(); return; }
  const lines = bag.map(x => `${x.n} x ${byId(x.id).name}, ${x.colour}, size ${x.size}: ${money(byId(x.id).price * x.n)}`);
  const what = [...lines, '', `Total: ${money(bag.reduce((a, x) => a + x.n * byId(x.id).price, 0))}`, `Name: ${name.value.trim()}`, `Area: ${area.value.trim()}`].join('\n');
  if (order.what !== what) order = { what, no: orderNo() }; // going back and forth keeps the number, a changed order gets a new one
  const text = `${PREORDER ? 'Pre-order' : 'Order'} ${order.no}\nHello GANZA, I would like:\n\n${what}\n\nI will pay with MoMo once you confirm.`;
  $('.order-no').textContent = order.no; $('.order-text').textContent = text; $('.order-copied').textContent = ''; $('.order-open').href = waLink(text);
  step(true); $('#order-h').focus();
};
let order = {};
const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
// GZ, the day, and three characters nobody can misread, e.g. GZ-1223-K7M: buyer and shop use it to match a payment to an order
function orderNo() { const d = new Date(), c = ['ACDEFHJKMNPRTUVWXY', '34679', 'ACDEFHJKMNPRTUVWXY'], r = crypto.getRandomValues(new Uint32Array(3)), two = n => String(n).padStart(2, '0'); return `GZ-${two(d.getMonth() + 1)}${two(d.getDate())}-${c.map((s, i) => s[r[i] % s.length]).join('')}`; }
const step = on => { $('.order').hidden = !on; $('.bag-in').hidden = on; };
async function copyOrder() {
  const t = $('.order-text'); let ok = false;
  try { await navigator.clipboard.writeText(t.textContent); ok = true; } catch { getSelection().selectAllChildren(t); try { ok = document.execCommand('copy'); } catch { /* the text stays selected */ } }
  $('.order-copied').textContent = ok ? 'Copied.' : 'Hold the text above and choose Copy.';
}
$('.order-copy').onclick = copyOrder; $('.order-open').addEventListener('click', copyOrder); // copied as well, in case the chat opens empty
$('.order-back').onclick = () => { step(false); $('.bag-pay').focus(); }; $('.order-x').onclick = () => bagD.close(); bagD.addEventListener('close', () => step(false));
$('.order-tel').textContent = `+${WHATSAPP.replace(/^(\d{3})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4')}`;
$('.foot .wa').href = waLink('Hello GANZA, I have a question.');
if (PREORDER) { $('.pv-add').textContent = 'Pre-order this'; $('.bag-pay').textContent = 'Review my pre-order'; }
drawBag();

/* ---------- TV remote (js/tv.js): in the ring, left and right turn it and OK opens the piece in front ---------- */
window.tvKeys = (dir, on) => {
  if (!inRing || $('dialog[open]') || (on && on.closest('header'))) return 0;
  if (dir === 'left' || dir === 'right') return on && on.closest('.piece-buy') ? 0 : 'site';
  if (dir === 'ok' && !(on && on.closest('.piece-buy'))) { $('.piece-open').click(); return true; }
};

/* ---------- F: full view ---------- */
addEventListener('keydown', e => {
  if ((e.key === 'f' || e.key === 'F' || e.key === 'F4') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(e.target.tagName)) {
    e.preventDefault(); if (document.fullscreenElement) document.exitFullscreen(); else (document.documentElement.requestFullscreen?.() || Promise.reject()).catch(() => document.documentElement.classList.toggle('full'));
  } else if (e.key === 'Escape') document.documentElement.classList.remove('full');
  else if (inRing && !$('dialog[open]') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) turnTo((cur + (e.key === 'ArrowRight' ? 1 : -1) + set.length) % set.length);
});

/* ---------- start ---------- */
const n = $('.load-n'); let shown = 0; const count = setInterval(() => { shown = Math.min(97, shown + 4 + Math.random() * 9 | 0); n.textContent = shown; }, 60);
const ready = () => { clearInterval(count); n.textContent = 100; setTimeout(() => body.classList.remove('loading'), 180); const h = location.hash; if (h.startsWith('#/')) { const [id, c] = h.slice(2).split('/'), p = byId(id); if (p) open(id, false, c && colours(p).find(q => q.colour.toLowerCase().replace(' ', '-') === c)?.colour); } else if (h.length > 1 && /^#[a-z]+$/.test(h) && $(h)) setTimeout(() => go($(h).getBoundingClientRect().top + scrollY, true), 60); };
requestAnimationFrame(tick);
if (film) Promise.race([film.start(), new Promise((_, no) => setTimeout(no, 15000))]).then(() => { film.ok = true; ready(); film.rest().catch(() => {}); }).catch(() => { document.documentElement.classList.add('nogl'); ready(); }); else ready();
