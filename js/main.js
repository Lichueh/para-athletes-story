(() => {
const C = window.SITE || {}, Q = window.QUOTES || [];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* 可重現的亂數：同一句話每次長得一樣 */
const seeded = str => { let h = 2166136261; for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; };

/* ---------- 手撕邊：只有一兩個邊是撕的（大小起伏＋細毛邊），其他邊是剪刀剪的直邊 ----------
   回傳兩個 polygon：fiber 是撕開處露出的白色纖維，paper 是紙面（撕邊再往內縮一點，露出毛邊） */
const torn = (w, h, rnd) => {
  const nTorn = rnd() < .45 ? 1 : 2, first = Math.floor(rnd() * 4), sides = new Set([first]);
  if (nTorn === 2) sides.add((first + (rnd() < .6 ? 2 : 1)) % 4);
  const F = [], P = [];
  const edge = (k, x0, y0, x1, y1, nx, ny) => {
    const len = Math.hypot(x1 - x0, y1 - y0), isT = sides.has(k);
    const n = isT ? Math.max(8, Math.round(len / 3)) : 2;
    const ph1 = rnd() * 6.3, ph2 = rnd() * 6.3, f1 = 1.5 + rnd() * 2, f2 = 6 + rnd() * 5;
    for (let i = 0; i < n; i++) {
      const t = i / n, ramp = Math.min(1, t * 6, (1 - t) * 6); // 角落接回直邊
      let d = 0, rim = 0;
      if (isT) {
        d = (5 + 3.5 * Math.sin(t * f1 * 6.28 + ph1) + 1.6 * Math.sin(t * f2 * 6.28 + ph2) + rnd() * 1.8) * ramp;
        rim = (1.2 + rnd() * 2.6) * ramp;
      } else d = rnd() * .5;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      F.push([x + nx * d, y + ny * d]); P.push([x + nx * (d + rim), y + ny * (d + rim)]);
    }
  };
  edge(0, 0, 0, w, 0, 0, 1); edge(1, w, 0, w, h, -1, 0); edge(2, w, h, 0, h, 0, -1); edge(3, 0, h, 0, 0, 1, 0);
  const poly = pts => 'polygon(' + pts.map(([x, y]) => `${(x / w * 100).toFixed(2)}% ${(y / h * 100).toFixed(2)}%`).join(',') + ')';
  return { fiber: poly(F), paper: poly(P) };
};

/* 每位受訪者固定一種字型 */
/* 每位受訪者一款手寫字：清松手寫體 1/2/5/7/8/9、辰宇落雁體、內海字體（皆 SIL OFL） */
const FONT = { 李凱琳: 'wenkai', 范榮玉: 'iansui', 葉恩銓: 'j8', 莊詠智: 'j5', 潘瑋杰: 'j1', 趙玉平: 'j9', 陳薇任: 'cy', 穆閩珠: 'nk' };
const PAPERS = ['', 'ruled', 'grid', 'sticky', 'kraft', 'ruled', ''];
const INKS = ['#1f2a5a', '#1f2a5a', '#222', '#24346e', '#2b2b2b'];

const makeCard = (who, text, x, y, opt = {}) => {
  const rnd = seeded(who + text), el = document.createElement('div');
  const small = matchMedia('(max-width:720px)').matches, len = [...text].length, fs = (len > 22 ? 19 : len > 12 ? 21 : 24) - (small ? 3 : 0);
  const perLine = len <= 8 ? len : Math.ceil(len / (len > 22 ? 3 : 2)) + 1; // 短句一行，長句兩到三行
  const w = opt.w || Math.round(Math.min(small ? 250 : 330, (small ? 52 : 64) + perLine * fs * 1.08) * (0.98 + rnd() * .1));
  const paper = PAPERS[Math.floor(rnd() * PAPERS.length)], pencil = rnd() < .12;
  el.className = `qcard f-${FONT[who] || 'wenkai'}${pencil ? ' pencil' : ''}`;
  el.style.cssText = `left:${x}%;top:${y}%;--w:${w}px;--r:${((rnd() - .5) * 14).toFixed(1)}deg;--fs:${fs}px;--ink-c:${INKS[Math.floor(rnd() * INKS.length)]}`;
  const chars = [...text].map(ch => `<span style="transform:translate(${((rnd() - .5) * 1.6).toFixed(1)}px,${((rnd() - .5) * 4).toFixed(1)}px) rotate(${((rnd() - .5) * 8).toFixed(1)}deg) scale(${(.92 + rnd() * .14).toFixed(2)})">${esc(ch)}</span>`).join('');
  el.style.setProperty('--la', `${Math.round(rnd() * 360)}deg`);
  el.innerHTML = `<div class="fiber"></div><div class="paper ${paper}"></div><div class="grain"></div><div class="txt">${chars}<span class="who">— ${esc(who)}</span></div>`;
  el.setAttribute('role', 'note'); el.setAttribute('aria-label', `${who}：${text}`);
  el._rnd = rnd;
  return el;
};
/* 放進畫面後才量得到高度，再剪手撕邊 */
const tear = el => { const r = el._rnd, w = el.offsetWidth, h = el.offsetHeight; if (!w) return;
  const box = el.parentElement, W = box.clientWidth; // 不讓卡片超出畫面左右
  if (W && !el.classList.contains('m')) { const x = parseFloat(el.style.left) / 100 * W, half = w / 2 + 8, cx = Math.min(W - half, Math.max(half, x)); if (cx !== x) el.style.left = (cx / W * 100).toFixed(2) + '%'; }
  const t = torn(w, h, r);
  el.querySelector('.fiber').style.clipPath = t.fiber;
  el.querySelector('.paper').style.clipPath = el.querySelector('.grain').style.clipPath = t.paper; };

/* 一組卡片散落在方格紙上，進入畫面時落下 */
const layout = (n, rnd, mobile) => { // 錯開的格點，再加一點亂
  const cols = mobile ? 2 : n > 12 ? 5 : n > 5 ? 4 : n, rows = Math.ceil(n / cols), out = [];
  for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols);
    const x = (c + .5) / cols * 100 + (rnd() - .5) * (60 / cols) + (r % 2 ? 4 : -4), y = (r + .5) / rows * 100 + (rnd() - .5) * (40 / rows);
    out.push([Math.min(88, Math.max(12, x)), Math.min(90, Math.max(10, y))]); }
  return out; };
/* 量完卡片大小後把互相蓋住的卡片推開，字不被遮住；放不下就把整塊拉高 */
const spread = (box, els) => {
  const W = box.clientWidth, band = box.closest('.cardband'), H0 = band.offsetHeight, g = 14;
  if (!W) return;
  const it = els.map(el => ({ el, w: el.offsetWidth * 1.03, h: el.offsetHeight * 1.08,
    x: (el._x0 ??= parseFloat(el.style.left)) / 100 * W, y: (el._y0 ??= parseFloat(el.style.top)) / 100 * H0 }));
  for (let k = 0; k < 120; k++) { let moved = false;
    for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) {
      const a = it[i], b = it[j], ox = (a.w + b.w) / 2 + g - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + g - Math.abs(a.y - b.y);
      if (ox <= 0 || oy <= 0) continue; moved = true;
      const canX = W > a.w + b.w + 3 * g;
      if (canX && ox < oy) { const d = (a.x < b.x ? -1 : 1) * ox / 2; a.x += d; b.x -= d; }
      else { const d = (a.y < b.y ? -1 : 1) * oy / 2; a.y += d; b.y -= d; } }
    it.forEach(o => { o.x = Math.min(W - o.w / 2 - 6, Math.max(o.w / 2 + 6, o.x)); o.y = Math.max(o.h / 2 + 24, o.y); });
    if (!moved) break; }
  const H = Math.max(H0, ...it.map(o => o.y + o.h / 2 + 30));
  band.style.height = H + 'px';
  it.forEach(o => { o.el.style.left = (o.x / W * 100).toFixed(2) + '%'; o.el.style.top = (o.y / H * 100).toFixed(2) + '%'; });
};
const fillBand = box => {
  let spec = box.dataset.cards;
  if (spec === '__PILE__') { const r = seeded('pile'), all = Q.flatMap(p => p.quotes.map(q => [p.name, q[0]]));
    spec = all.filter(() => r() < .17).slice(0, matchMedia('(max-width:720px)').matches ? 18 : 30); }
  else spec = JSON.parse(spec);
  const mobile = matchMedia('(max-width:720px)').matches, pos = layout(spec.length, seeded(box.dataset.cards.slice(0, 40)), mobile);
  const els = spec.map(([who, text], i) => makeCard(who, text, ...pos[i]));
  els.forEach(el => { if (!reduce) el.classList.add('pre'); box.append(el); });
  requestAnimationFrame(() => { els.forEach(tear); spread(box, els); });
  const relay = () => { els.forEach(tear); spread(box, els); };
  document.fonts && document.fonts.ready.then(relay);
  /* 手寫字型是用到才下載，等這一塊用到的字型都到了再排一次，免得換字後卡片互相蓋住 */
  document.fonts && Promise.all([...new Set(els.map(e => getComputedStyle(e.querySelector('.txt')).fontFamily.split(',')[0]))]
    .map(f => document.fonts.load(`24px ${f}`, '字'))).then(relay, relay);
  if (reduce) return;
  const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect();
    els.forEach((el, i) => setTimeout(() => el.classList.remove('pre'), 90 * i)); }, { threshold: 0, rootMargin: '0px 0px -20% 0px' });
  io.observe(box);
};
/* 字卡插在內文段落之間：放在說出這句話的段落後面，捲到時才落下 */
const scatter = box => {
  const band = box.closest('.cardband'), spec = JSON.parse(box.dataset.cards);
  const paras = [...document.querySelectorAll('.prose p')];
  const after = paras.filter(p => band.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING);
  const bandIdx = paras.indexOf(after[0]);
  const used = new Map(); let fb = 0, side = 0;
  spec.forEach(([who, text]) => {
    const key = text.replace(/[。？！，]+$/, '');
    // 找最像原話的段落：比對最長的共同片段（口述引言和內文常差一兩個字）
    const lcs = t => { for (let L = key.length; L >= 4; L--) for (let i = 0; i + L <= key.length; i++) if (t.includes(key.slice(i, i + L))) return L; return 0; };
    const scored = paras.map((p, i) => ({ p, s: lcs(p.textContent) / key.length, d: Math.abs(i - bandIdx) }))
      .filter(o => o.s >= .45).sort((a, b) => (b.s - a.s) || (a.d - b.d));
    const p = scored.length ? scored[0].p : after[Math.min(after.length - 1, fb++ * 2)];
    if (!p) return;
    const n = used.get(p) || 0; used.set(p, n + 1);
    const el = makeCard(who, text, 0, 0);
    el.classList.add('m');
    el.style.setProperty('--dx', `${Math.round((el._rnd() - .5) * 60)}px`);
    el.style.left = el.style.top = '';
    el._jit = Math.round(el._rnd() * 30);
    el.style.setProperty('--w', `${Math.min(parseFloat(el.style.getPropertyValue('--w')), 300)}px`);
    let a = p.nextElementSibling;
    if (!a || !a.classList.contains('icards')) { a = document.createElement('div'); a.className = 'icards'; p.after(a); }
    if (!reduce) el.classList.add('pre');
    a.append(el);
    requestAnimationFrame(() => tear(el));
    if (!reduce) { const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect();
      setTimeout(() => el.classList.remove('pre'), 120 * n); }, { threshold: .3 }); io.observe(el); }
  });
  band.remove();
};
document.querySelectorAll('.cards[data-cards]').forEach(fillBand);   // 字卡集中成一塊（scatter 是插在段落間的做法，目前不用）

let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => document.querySelectorAll('.qcard').forEach(tear), 200); });

/* ---------- 封面：Blender 動畫；還沒有檔案時用靜態紙卡 ---------- */
const cm = document.getElementById('coverMedia'), cv = C.cover || {};
const isMobile = matchMedia('(max-aspect-ratio: 3/4)').matches;
const mp4 = isMobile ? (cv.mobile || cv.desktop) : (cv.desktop || cv.mobile), webm = isMobile ? (cv.mobileWebm || cv.desktopWebm) : (cv.desktopWebm || cv.mobileWebm);
if (mp4 && !reduce) {
  cm.innerHTML = `<video autoplay muted playsinline ${cv.poster ? `poster="${esc(cv.poster)}"` : ''}>${webm ? `<source src="${esc(webm)}" type="video/webm">` : ''}<source src="${esc(mp4)}" type="video/mp4"></video>`;
} else if (cv.poster) {
  cm.innerHTML = `<img src="${esc(cv.poster)}" alt="">`;
} else { // 暫代封面
  cm.innerHTML = '<div class="grid"></div>';
  const r = seeded('cover'), all = Q.flatMap(p => p.quotes.map(q => [p.name, q[0]])).filter(([, t]) => [...t].length < 16);
  /* 字卡一張張落下，堆滿整個畫面（會互相疊住，像一疊紙條）；往下捲時字卡淡出、標題浮現 */
  /* 依視窗大小決定字卡放大倍率和張數，寬螢幕也鋪滿 */
  const VW = innerWidth, VH = innerHeight, cs = isMobile ? 1 : Math.max(1, Math.min(2.4, Math.sqrt(VW * VH / (1280 * 760)) * 1.05));
  cm.style.setProperty('--cs', cs.toFixed(3));
  const N = Math.min(all.length, isMobile ? 24 : Math.max(30, Math.min(46, Math.round(VW * VH / (250 * 105 * cs * cs) * 1.1))));
  const pool = all.slice().sort(() => r() - .5).slice(0, N);
  const cols = isMobile ? 3 : Math.max(5, Math.round(VW / (230 * cs))), rows = Math.ceil(N / cols), cells = [];
  for (let i = 0; i < N; i++) cells.push([(i % cols + .15 + r() * .7) / cols * 100, (Math.floor(i / cols) + .1 + r() * .8) / rows * 100]);
  cells.sort(() => r() - .5);
  const els = pool.map(([w, t], i) => { const [x, y] = cells[i]; const el = makeCard(w, t, x, y);
    el.style.zIndex = 1 + i; if (!reduce) el.classList.add('pre'); else el.classList.add('landed'); cm.append(el); return el; });
  requestAnimationFrame(() => els.forEach(tear));
  document.fonts && document.fonts.ready.then(() => els.forEach(tear));
  /* 節奏：前幾張慢慢落，越來越快，最後像一把撒下來 */
  if (!reduce) { let t = 350; els.forEach((el, i) => { const gap = Math.max(38, 560 * Math.pow(.8, i));
    el.style.transitionDuration = `${Math.max(.38, .85 - i * .02).toFixed(2)}s, .25s`; const d = Math.max(.38, .85 - i * .02) * 1000; setTimeout(() => el.classList.remove('pre'), t); setTimeout(() => el.classList.add('landed'), t + d); t += gap; }); }
}
/* 捲動：標題浮現 */
{ const cover = document.getElementById('cover'), tx = cover.querySelector('.cover-text'), vl = cover.querySelector('.cover-veil'), cue = cover.querySelector('.scroll-cue');
  let raf = 0, last = -1, H = 1; const mH = () => { H = Math.max(1, cover.offsetHeight - innerHeight); last = -1; }; mH(); addEventListener('resize', () => { mH(); if (!raf) raf = requestAnimationFrame(upd); });
  /* 只改這三個元素的 opacity/transform，不動到底下幾十張字卡，捲動時才不會卡 */
  const upd = () => { raf = 0; const p = Math.min(1, Math.max(0, -cover.getBoundingClientRect().top / H));
    if (Math.abs(p - last) < .002) return; last = p; const tt = Math.min(1, Math.max(0, (p - .12) / .3));
    tx.style.opacity = tt; tx.style.transform = `translateY(${((1 - tt) * 24).toFixed(1)}px)`; vl.style.opacity = (tt * .62).toFixed(3); cue.style.opacity = Math.max(0, 1 - p * 8).toFixed(3); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd(); }

/* ---------- 影片 ---------- */
document.querySelectorAll('[data-video]').forEach(fig => {
  const v = (C.videos || {})[fig.dataset.video]; if (!v) return;
  const frag = v.start != null ? `#t=${v.start}${v.end != null ? ',' + v.end : ''}` : '';
  fig.innerHTML = `<div class="frame">${v.src ? `<video controls preload="metadata" playsinline src="${esc(v.src + frag)}"></video>` : `<div class="ph">影片待放入</div>`}</div>
    <figcaption><q>${esc(v.quote)}</q>${esc(v.who)}${C.draft && v.todo ? `<span class="todo">待辦：${esc(v.todo)}</span>` : ''}</figcaption>`;
  const vid = fig.querySelector('video');
  if (vid) {
    vid.addEventListener('error', () => { fig.querySelector('.frame').insertAdjacentHTML('beforeend', `<div class="ph">找不到影片檔：${esc(v.src)}<br>請到 js/config.js 修改路徑</div>`); });
    if (v.end != null) vid.addEventListener('timeupdate', () => { if (vid.currentTime >= v.end) vid.pause(); });
  }
});

})();
