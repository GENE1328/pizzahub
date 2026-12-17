/* home: frame animation + smooth scroll (index.html only) */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (v, a, b) => clamp((v - a) / (b - a));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eo3 = t => 1 - Math.pow(1 - t, 3);
const ss = t => t * t * (3 - 2 * t);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- assets: edit this block if your frame folders or names differ ----------
// Frames are numbered from 1 inside each folder: frame-001.jpg, frame-002.jpg ...
const FRAMES = {
  A: { dir: 'assets/frames/A/', count: 105 },   // intro: toppings drop & settle
  B: { dir: 'assets/frames/B/', count: 65 },    // garnish falls, then pizza opens into layers
  C: { dir: 'assets/frames/C/', count: 67 }     // layers close, then honey pours
};
const B_MID_INDEX = 48;                          // B frame where garnish has settled, right before layers open
const frameName = (key, n) => FRAMES[key].dir + 'frame-' + String(n).padStart(3, '0') + '.webp';
const STILL = frameName('A', 1);
const PLATE = 'assets/images/lineup.jpg';

// ---------- layout units ----------
let W = innerWidth, H = innerHeight, U = 1, MOB = false, DPR = 1;
const cv = $('cv'), ctx = cv.getContext('2d'), plate = $('plate');
function layout() {
  W = innerWidth; H = $('stage').clientHeight || innerHeight;
  MOB = W <= 820;
  U = MOB ? 1 : Math.min(W / 1440, H / 810);
  document.documentElement.style.setProperty('--u', U + 'px');
  DPR = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  $('story').style.height = (H + H * (MOB ? 5.2 : 6)) + 'px';
}
// frame (16:9 JPG) placement for a given state; returns {x,y,w} in CSS px
function frameRect(k2) {                 // k2: 0 = section-1 framing, 1 = section-2 framing
  if (MOB) {
    const fw = lerp(W * 1.45, W * 1.24, k2), fh = fw * 9 / 16;
    const cx = lerp(W * .50, W * .34, k2), cy = lerp(H * .49, H * .52, k2);
    return { x: cx - fw * .5, y: cy - lerp(.536, .567, k2) * fh, w: fw };
  }
  const fw = lerp(960, 1140, k2) * U;
  const cx = W / 2 + lerp(0, -45, k2) * U;
  const top = H / 2 + lerp(-225, -285, k2) * U;
  return { x: cx - .5 * fw, y: top, w: fw };
}
function plateRect() {
  if (MOB) {
    const pw = W * 1.02, ph = pw * 9 / 16, top = s3t.offsetTop + s3t.offsetHeight + 36, bot = H - 68;
    return { x: (W - pw) / 2, y: Math.max(top, top + (bot - top - ph) * .5), w: pw };
  }
  const pw = 1360 * U; return { x: W / 2 - pw / 2, y: H / 2 - 340 * U, w: pw };
}

// ---------- JPG frame loader (load A first, then B and C in background; never draw blank) ----------
const clips = {
  A: { n: FRAMES.A.count, ready: [], loading: [], loaded: 0, done: false },
  B: { n: FRAMES.B.count, ready: [], loading: [], loaded: 0, done: false },
  C: { n: FRAMES.C.count, ready: [], loading: [], loaded: 0, done: false }
};
const lastGood = {};
let stillImg = null, exact = false;

function loadOne(key, idx) {
  const c = clips[key];
  if (idx < 0 || idx >= c.n) return Promise.resolve(null);
  if (c.ready[idx]) return Promise.resolve(c.ready[idx]);
  if (c.loading[idx]) return c.loading[idx];
  const img = new Image();
  img.decoding = 'async';
  img.src = frameName(key, idx + 1);
  img.onerror = () => {
    if (img.src.toLowerCase().endsWith('.webp')) img.src = img.src.replace(/\.webp$/i, '.jpg');
  };
  const p = new Promise(res => {
    const finish = ok => {
      if (ok && img.naturalWidth > 0) { c.ready[idx] = img; c.loaded++; }
      res(c.ready[idx] || null);
    };
    if (img.decode) img.decode().then(() => finish(true)).catch(() => {
      if (img.complete && img.naturalWidth > 0) finish(true);
      else { img.onload = () => finish(true); img.onerror = () => finish(false); }
    });
    else { img.onload = () => finish(true); img.onerror = () => finish(false); }
  });
  c.loading[idx] = p;
  return p;
}

async function loadSeq(key, concurrency = 6) {
  const c = clips[key];
  let next = 0;
  const worker = async () => {
    while (next < c.n) {
      const i = next++;
      await loadOne(key, i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, c.n) }, worker));
  c.done = true;
}

function nearestReady(key, idx) {
  const c = clips[key];
  if (c.ready[idx]) return c.ready[idx];
  for (let d = 1; d < c.n; d++) {
    if (idx - d >= 0 && c.ready[idx - d]) return c.ready[idx - d];
    if (idx + d < c.n && c.ready[idx + d]) return c.ready[idx + d];
  }
  return null;
}

function frameAt(key, p) {                       // -> [A, B, mix]
  const c = clips[key]; if (!c.n) return [stillImg, null, 0];
  const f = clamp(p * (c.n - 1), 0, c.n - 1);
  const i = Math.floor(f), j = Math.min(c.n - 1, i + 1);
  const a = c.ready[i], b = c.ready[j];
  if (!a) loadOne(key, i);
  if (!b && j !== i) loadOne(key, j);
  const fallback = a || nearestReady(key, i) || lastGood[key] || (key !== 'A' ? nearestReady('A', clips.A.n - 1) : null) || stillImg;
  if (a) lastGood[key] = a;
  exact = !!a && (!!b || j === i);
  if (a && b) return [a, b, f - i];
  return [fallback, null, 0];
}
function lastFrame(key) {
  const c = clips[key];
  return nearestReady(key, c.n - 1) || lastGood[key] || stillImg;
}

// ---------- drawing ----------
const BG = [23, 23, 22];
function feather(x, y, w, h, fL, fR, fT, fB) {  // blend all 4 frame edges smoothly into page background
  const bg = a => `rgba(${BG[0]},${BG[1]},${BG[2]},${a})`;
  const gs = [
    [x, y, x, y + fT, 0, Math.max(0, y), W, fT + Math.max(0, -y) + 2],
    [x, y + h, x, y + h - fB, 0, y + h - fB, W, H - (y + h - fB)],
    [x, y, x + fL, y, 0, 0, Math.max(0, x) + fL, H],
    [x + w, y, x + w - fR, y, x + w - fR, 0, W - (x + w - fR), H]
  ];
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of gs) {
    if (rw <= 0 || rh <= 0) continue;
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, bg(1)); g.addColorStop(.45, bg(.42)); g.addColorStop(1, bg(0));
    ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh);
  }
  ctx.fillStyle = bg(1);
  if (y > 0) ctx.fillRect(0, 0, W, y + 1);
  if (y + h < H) ctx.fillRect(0, y + h - 1, W, H - y - h + 2);
  if (x > 0) ctx.fillRect(0, 0, x + 1, H);
  if (x + w < W) ctx.fillRect(x + w - 1, 0, W - x - w + 2, H);
}
function drawFrame(A, B, m, r, mask, X = null, xa = 0) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, W, H);
  const h = r.w * 9 / 16;
  if (!mask) { ctx.fillStyle = `rgb(${BG})`; ctx.fillRect(0, 0, W, H); }
  const src = A || stillImg;
  if (src) {
    ctx.drawImage(src, r.x, r.y, r.w, h);
    if (A && B && m > .02) { ctx.globalAlpha = m; ctx.drawImage(B, r.x, r.y, r.w, h); ctx.globalAlpha = 1; }
    if (X && xa > .01) { ctx.globalAlpha = xa; ctx.drawImage(X, r.x, r.y, r.w, h); ctx.globalAlpha = 1; }
  }
  if (mask > 0) {                                 // landing: soft wide ellipse for round, flat pizza on line-up
    ctx.globalCompositeOperation = 'destination-in';
    const cx = r.x + .4974 * r.w, cy = r.y + .6565 * h, rx = .296 * r.w, ry = .305 * h;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * lerp(3, 1, mask));
    g.addColorStop(0, '#000'); g.addColorStop(.78, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(-W * 3, -H * 6, W * 6, H * 12); ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
  } else {
    feather(r.x, r.y, r.w, h, Math.max(110, r.w * .23), Math.max(80, r.w * .18), Math.max(48, h * .11), Math.max(54, h * .10));
  }
}

// ---------- story timeline (scroll progress s, 0..1) ----------
const T = { b1: [0, .30], b2: [.30, .40], hold: [.40, .55], c: [.55, .75], land: [.75, .90] };
const B_MID = Math.min(B_MID_INDEX, clips.B.n - 1) / Math.max(1, clips.B.n - 1);              // frame 154: garnish settled, right before layers open
function clipState(s) {
  if (s <= 0) return null;
  if (s < T.b2[1]) {
    const p = s < T.b1[1] ? lerp(0, B_MID, seg(s, ...T.b1)) : lerp(B_MID, 1, eo3(seg(s, ...T.b2)));
    const xf = s < .04 ? 1 - ss(s / .04) : 0;
    return { key: 'B', p, prev: xf > 0 ? 'A' : null, xf };
  }
  if (s < T.c[0]) return { key: 'B', p: 1, prev: null, xf: 0 };
  const p = seg(s, T.c[0], T.c[1]);
  const xf = s < .59 ? 1 - ss((s - T.c[0]) / .04) : 0;
  return { key: 'C', p, prev: xf > 0 ? 'B' : null, xf };
}

// ---------- intro (plays A once on load over ~4s; scrolling early skips to end) ----------
let introStart = -1, introT = 0, introDone = false;
const INTRO_LEN = 4.0;

// ---------- smooth scroll ----------
const lenis = (typeof Lenis !== 'undefined') ? new Lenis({ duration: 1.35, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: !RM, autoRaf: false }) : { get scroll() { return window.scrollY; }, raf() {}, scrollTo(t, o) { window.scrollTo({ top: typeof t === 'number' ? t : (document.querySelector(t) || document.body).offsetTop, behavior: 'smooth' }); } };

// ---------- UI refs ----------
const s1a = $('s1a'), s1b = $('s1b'), s2t = $('s2t'), s3t = $('s3t');
const labs = [...document.querySelectorAll('.lab')], tags = [...document.querySelectorAll('.tag')];
const arrs = [$('al'), $('ar')], dash = [...$('dash').children];
function setO(el, o, y = 0) { el.style.opacity = o.toFixed(3); if (y !== null) el.style.translate = `0 ${y.toFixed(1)}px`; el.style.visibility = o > .002 ? 'visible' : 'hidden'; }

let lastRK = '';
function frame(now) {
  requestAnimationFrame(frame);
  const R = window.__REC;
  if (!R) lenis.raf(now);
  const sc = R && R.scroll != null ? R.scroll : lenis.scroll;
  const s = clamp(sc / (H * (MOB ? 5.2 : 6)));

  if (R && R.intro != null && introStart >= 0) { introT = R.intro; introDone = introT >= INTRO_LEN || s > 0; }
  else if (introStart >= 0 && !introDone) {
    introT = R && R.intro != null ? R.intro : (now - introStart) / 1000;
    if (RM || introT >= INTRO_LEN || s > 0) introDone = true;
  }
  // idle: nothing changed since the last drawn frame -> skip redraw (saves battery/CPU)
  const rk = sc.toFixed(2) + '|' + (introDone ? 1 : introT.toFixed(3)) + '|' + (clips.A.loaded + clips.B.loaded + clips.C.loaded) + '|' + W + 'x' + H + '|' + document.fonts.status + '|' + (stillImg ? 1 : 0);
  if (!R && rk === lastRK) return;
  lastRK = rk;
  let A = null, B = null, m = 0, mask = 0;
  const st = clipState(s);
  if (!st) {
    const p = introStart >= 0 ? (introDone ? 1 : clamp(introT / INTRO_LEN, 0, 1)) : 0;
    [A, B, m] = frameAt('A', p);
  } else {
    [A, B, m] = frameAt(st.key, st.p);
  }
  const X = st && st.prev ? lastFrame(st.prev) : null;
  const xa = st ? st.xf : 0;

  // product placement: section-1 framing -> section-2 framing -> shrinks onto 3rd pizza (Pepperoni) in line-up
  const k2 = eio(seg(s, .02, .14));
  let r = frameRect(k2);
  const land = eio(seg(s, T.land[0], T.land[0] + .13));
  const pr = plateRect(), ph = pr.w * 9 / 16;
  if (land > 0) {
    const fh = r.w * 9 / 16, hx = r.x + .4974 * r.w, hy = r.y + .6565 * fh;
    const k = (.190 * pr.w) / (.5844 * r.w), tx = pr.x + .424 * pr.w, ty = pr.y + .5195 * ph;
    const kk = lerp(1, k, land), nx = lerp(hx, tx, land), ny = lerp(hy, ty, land);
    r = { x: nx - .4974 * r.w * kk, y: ny - .6565 * fh * kk, w: r.w * kk };
    mask = clamp(land * 2.5);
  }
  const plO = ss(seg(s, .765, .845));
  plate.style.left = pr.x + 'px'; plate.style.top = pr.y + 'px'; plate.style.width = pr.w + 'px'; plate.style.height = ph + 'px';
  plate.style.opacity = plO.toFixed(3);
  drawFrame(A, B, m, r, mask, X, xa);

  // section 1 UI: drifts up + dissolves
  const o1 = 1 - ss(seg(s, .02, .085));
  setO(s1a, o1, -seg(s, 0, .1) * 60 * (MOB ? .6 : U)); setO(s1b, o1, -seg(s, 0, .1) * 60 * (MOB ? .6 : U));
  // section 2 title: in, dissolves cleanly before reaching the top nav
  const i2 = ss(seg(s, .06, .12)), out2 = seg(s, .55, .63);
  setO(s2t, i2 * (1 - ss(out2)), (1 - eo3(seg(s, .06, .13))) * 26 * U - eio(out2) * H * .06);
  // labels + leader lines pointing at real pizza layers
  const rf = frameRect(1), fh = rf.w * 9 / 16;
  labs.forEach((el, i) => {
    const li = ss(seg(s, .36 + i * .012, .40 + i * .012)), lo = 1 - ss(seg(s, .555, .585));
    const x0 = rf.x + (+el.dataset.x) * rf.w + (MOB ? 4 : 8 * U);
    const x1 = MOB ? W * .68 : rf.x + .80 * rf.w;
    const y = rf.y + (+el.dataset.y) * fh;
    el.firstChild.style.width = Math.max(10, x1 - x0) * lerp(.2, 1, eo3(li)) + 'px';
    el.style.transform = `translate3d(${x0.toFixed(1)}px,${(y - el.offsetHeight / 2).toFixed(1)}px,0)`;
    el.style.opacity = (li * lo).toFixed(3);
  });
  const ao = ss(seg(s, .10, .14)) * (1 - ss(seg(s, .58, .66)));
  arrs.forEach(a => { a.style.opacity = ao.toFixed(3); a.style.transform = 'translateY(-50%)'; });
  const di = s < .08 ? 0 : 1;
  dash.forEach((d, i) => d.classList.toggle('on', i === di));
  $('dash').style.opacity = (1 - ss(seg(s, .68, .76))).toFixed(3);
  // section 3 copy + 6 pizza tags
  const i3 = seg(s, .80, .88);
  setO(s3t, ss(i3), (1 - eo3(i3)) * 30 * U);
  tags.forEach((el, i) => {
    const ti = ss(seg(s, .83 + i * .01, .89 + i * .01));
    const x = pr.x + (+el.dataset.x) * pr.w;
    const lyFrac = MOB ? (i % 2 === 1 ? .14 : .31) : (+el.dataset.ly);
    const ly = pr.y + lyFrac * ph;
    const yt = pr.y + (+el.dataset.yt) * ph;
    const tick = MOB ? Math.max(10, yt - ly - 16) : 24 * U;
    el.lastChild.style.height = tick + 'px';
    const lh = el.firstChild.nodeType === 3 ? el.offsetHeight - tick - 8 * (MOB ? 1 : U) : 0;
    el.style.transform = `translate3d(${(x - el.offsetWidth / 2).toFixed(1)}px,${(ly - lh / 2 + (1 - eo3(ti)) * 10).toFixed(1)}px,0)`;
    el.style.opacity = ti.toFixed(3);
  });
}

addEventListener('resize', () => { layout(); });
layout();
requestAnimationFrame(frame);
document.querySelectorAll('a[href="/"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
$('ar').addEventListener('click', () => lenis.scrollTo(H * (MOB ? 5.2 : 6) * T.hold[0] + 2, { duration: 1.2 }));
$('al').addEventListener('click', () => lenis.scrollTo(H * (MOB ? 5.2 : 6) * T.b2[0], { duration: 1.2 }));

// ---------- boot ----------
window.__exact = () => exact;
window.__state = () => ({ s: clamp(lenis.scroll / (H * (MOB ? 5.2 : 6))), introDone, A: clips.A.loaded, B: clips.B.loaded, C: clips.C.loaded, done: [clips.A.done, clips.B.done, clips.C.done] });
window.__lenis = lenis;
(async () => {
  plate.src = PLATE;
  stillImg = await loadOne('A', 0);
  if (!stillImg) {                       // frames not added yet: show the pepperoni picture instead of a blank page
    stillImg = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'assets/images/pepperoni.jpg'; });
  }
  await document.fonts.ready;
  const rv = [...document.querySelectorAll('.reveal')];
  if (!RM) rv.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 150 + i * 80, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' }));
  setTimeout(() => rv.forEach(el => el.style.opacity = 1), 2600);
  const fail = new Promise(r => setTimeout(r, 8000));
  await Promise.race([loadSeq('A', 6), fail]);
  introStart = performance.now();
  if (!clips.A.loaded) introDone = true;
  await loadSeq('B', 6);
  loadSeq('C', 6);
})();
})();
