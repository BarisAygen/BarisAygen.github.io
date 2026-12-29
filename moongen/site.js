// The studio's name stands here once; <title> and the meta tags in index.html are the other place.
const STUDIO = 'Moongen Studios';
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
$$('[data-studio]').forEach((e) => (e.textContent = STUDIO));

// --- language: the visitor's own, or the one they picked
const store = { get: () => { try { return localStorage.lang; } catch { return null; } }, set: (v) => { try { localStorage.lang = v; } catch {} } };
const LANGS = [...$('#lang').options].map((o) => o.value), DRAWN = { ml: ['en', 'tr', 'ja', 'de'] };
const known = (l) => LANGS.find((x) => x.slice(0, 2) === String(l).slice(0, 2).toLowerCase());
let lang = known(store.get()) || (navigator.languages || [navigator.language]).map(known).find(Boolean) || 'en';
const say = (en, tr) => (lang === 'tr' ? tr : (WORDS[lang] || {})[en] || en);
function speak() {
  document.documentElement.lang = lang;
  $$('[data-en]').forEach((e) => (e.textContent = say(e.dataset.en, e.dataset.tr)));
  // the pictures with writing on them exist in every language their game's store page has
  $$('[data-img]').forEach((e) => { const l = (DRAWN[e.dataset.img.slice(0, 2)] || LANGS).includes(lang) ? lang : 'en', src = `img/${l === 'en' ? '' : l + '/'}${e.dataset.img}.webp?v=20`; if (e.getAttribute('src') !== src) e.src = src; });
  $$('[data-alt-en]').forEach((e) => (e.alt = say(e.getAttribute('data-alt-en'), e.getAttribute('data-alt-tr'))));
  $('#lang').value = lang;
}
$('#lang').onchange = (e) => { store.set((lang = e.target.value)); speak(); tail(); };

// --- the moon that turns into a red panda, point by point, as in the games' intro
const N = 256, ruler = document.createElementNS(NS, 'path');
ruler.setAttribute('d', $('#pandahead path').getAttribute('d'));
const len = ruler.getTotalLength();
const headPts = Array.from({ length: N }, (_, i) => ruler.getPointAtLength((len * i) / N));
// The outline runs up the right side from the chin; the circle is walked the same way.
const moonPts = headPts.map((_, i) => { const a = Math.PI / 2 - (2 * Math.PI * i) / N; return { x: Math.cos(a), y: Math.sin(a) }; });
const mix = (a, b, k) => a + (b - a) * k;
function shape(k) {
  $('#shape').setAttribute('d', 'M' + headPts.map((f, i) => `${mix(moonPts[i].x, f.x, k).toFixed(3)} ${mix(moonPts[i].y, f.y, k).toFixed(3)}`).join('L') + 'Z');
  $('#shape').setAttribute('fill', `rgb(${mix(253, 244, k)} ${mix(248, 122, k)} ${mix(236, 60, k)})`);
  $('#craters').setAttribute('opacity', Math.max(0, 1 - k * 2));
  $('#face').setAttribute('opacity', Math.max(0, k * 3 - 2));
}
let now = 0, run = 0;
function morph(to, wait = 0) {
  const id = ++run, from = now, t0 = performance.now() + wait, ms = 950;
  if (calm) return shape((now = to));
  const step = (t) => {
    if (id !== run) return;
    const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    shape((now = mix(from, to, e)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
shape(0);
morph(1, 700);
const panda = $('#panda');
panda.onclick = () => { morph(now > 0.5 ? 0 : 1); if (now > 0.5) setTimeout(() => morph(1), 1700); };
// It sleeps until somebody comes near, then it watches them.
let nap;
let near = true, due = false;
new IntersectionObserver(([e]) => (near = e.isIntersecting)).observe(panda);
addEventListener('pointermove', (e) => {
  if (!near || due) return;
  due = true;
  requestAnimationFrame(() => {
    due = false;
    const b = panda.getBoundingClientRect(), x = (e.clientX - b.x - b.width / 2) / b.width, y = (e.clientY - b.y - b.height / 2) / b.height, d = Math.hypot(x, y);
    panda.classList.toggle('up', d < 1.1);
    $('#pupils').setAttribute('transform', `translate(${(x / (d + 0.4)) * 0.06} ${(y / (d + 0.4)) * 0.06})`);
    clearTimeout(nap);
    nap = setTimeout(() => panda.classList.remove('up'), 2600);
  });
}, { passive: true });
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 46; i++) {
  const a = rnd() * 6.283, r = 1.15 + rnd() * 0.75, c = document.createElementNS(NS, 'circle');
  for (const [k, v] of [['cx', Math.cos(a) * r], ['cy', Math.sin(a) * r * 0.85], ['r', 0.004 + rnd() * 0.009]]) c.setAttribute(k, v.toFixed(3));
  $('#stars').append(c);
}

// --- fur between the colours
const TUFT = 'M0 100V62Q6 50 9 8Q15 44 24 52Q30 42 32 20Q39 56 50 60Q58 46 60 0Q67 46 77 54Q83 44 86 24Q91 56 100 62V100Z';
const tuft = (cls, bg) => `<svg class="tuft ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="var(${bg})" d="${TUFT}"/></svg>`;
for (const [game, bg] of [['.cs', '--plum'], ['.mv', '--cream'], ['.ml', '--fur']]) $(game).insertAdjacentHTML('afterbegin', tuft('', bg));
$('footer').insertAdjacentHTML('afterbegin', tuft('', '--night'));

// --- the tail: ringed, starts behind the red panda, winds behind every picture, ends in its dark tip.
// Drawn once, in pieces about a screen high: one drawing as tall as the page makes phones stutter
const T = $('#tail'), TALL = 900;
let L = 0;
function tail() {
  const m = $('main').getBoundingClientRect(), W = m.width, f = panda.getBoundingClientRect(), small = W <= 800;
  const w = Math.max(38, Math.min(120, W * 0.075)), top = (e) => e.getBoundingClientRect().top - m.top;
  const fx = f.left - m.left, fy = f.top - m.top, ft = $('footer'), fo = top(ft), h0 = ft.offsetHeight;
  let pts;
  // It shows between the pictures and slips behind them, from one edge of the page to the other.
  const l = small ? -w * 0.1 : W * 0.03, r = W - l;
  pts = small
    ? [[fx + f.width * 0.5, fy + f.height * 0.5], [fx + f.width * 0.94, fy + f.height * 0.78], [r, fy + f.height * 1.06]]
    : [[fx + f.width * 0.5, fy + f.height * 0.5], [fx + f.width * 0.2, fy + f.height * 0.86], [fx + f.width * 0.55, fy + f.height * 1.04]];
  let at = 1;
  $$('.game').forEach((s) => {
    const a = s.querySelector('.art'), p = s.querySelector('.shots'), y = top(a), q = top(p), h = p.offsetHeight, here = at ? r : l, there = at ? l : r;
    pts.push([here, y + a.offsetHeight * (small ? 0.1 : 0.3)], [here, y + a.offsetHeight + (small ? 40 : 10)], [here, q + 20], [there, q + h * 0.9]);
    at ^= 1;
  });
  pts.push(...(small ? [[at ? r : l, fo], [W * 0.5, fo + h0 * 0.12], [W * 0.84, fo + h0 * 0.27], [W * 0.6, fo + h0 * 0.36], [W * 0.36, fo + h0 * 0.3]] : [[W * 0.5, fo + h0 * 0.06], [W * 0.9, fo + h0 * 0.26], [W * 0.74, fo + h0 * 0.62], [W * 0.58, fo + h0 * 0.48]]));
  let d = `M${pts[0]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]], k = 1 / 5;
    d += `C${b[0] + (c[0] - a[0]) * k} ${b[1] + (c[1] - a[1]) * k} ${c[0] - (e[0] - b[0]) * k} ${c[1] - (e[1] - b[1]) * k} ${c[0]} ${c[1]}`;
  }
  ruler.setAttribute('d', d);
  L = ruler.getTotalLength();
  // Rings all the way to the dark tip. Nothing here changes while the page scrolls.
  const t = w * 1.9, step = w * 1.05, on = w * 0.42, dash = [0, w];
  for (let done = w; done + step < L - t; done += step) dash.push(on, step - on);
  dash[dash.length - 1] += L;
  T.innerHTML = '';
  for (let y = 0; y < m.height; y += TALL) {
    const h = Math.min(TALL, m.height - y);
    T.insertAdjacentHTML('beforeend', `<svg style="top:${y}px;height:${h}px" viewBox="0 ${y} ${W} ${h}"><g stroke-width="${w}"><path class="coat" d="${d}"/><path class="rings" d="${d}" stroke-dasharray="${dash.join(' ')}"/><path class="tip" d="${d}" stroke-dasharray="0 ${L - t} ${t} 9"/></g></svg>`);
  }
}
let wide = 0;
new ResizeObserver(() => { const k = $('main').offsetWidth + 'x' + $('main').offsetHeight; if (k !== wide) { wide = k; tail(); } }).observe($('main'));

// --- pictures up close
const look = $('#look');
$$('.shot').forEach((b) => (b.onclick = () => { const i = b.querySelector('img'), o = look.querySelector('img'); o.src = i.src; o.alt = i.alt; look.showModal(); }));
look.onclick = () => look.close();

speak();
tail();
