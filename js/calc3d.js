/* 零用金計算器的 3D 版（Three.js）
   - 捲到計算器附近才載入 three.min.js
   - 按 3D 按鍵 = 按下原本藏起來的 HTML 按鈕，金額邏輯沿用 charts.js
   - 不支援 WebGL 時保留原本的 CSS 版 */
(() => {
const box = document.getElementById('calcChart');
if (!box) return;
const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
if (!hasGL) return;

const load = () => new Promise((ok, no) => { if (window.THREE) return ok();
  const s = document.createElement('script'); s.src = 'js/vendor/three.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect();
  load().then(() => Promise.all([document.fonts.load('80px DSEG7'), document.fonts.load('700 40px "Noto Sans TC"'), document.fonts.load('40px "Noto Sans TC"')]).catch(() => {}))
    .then(build).catch(() => {}); }, { rootMargin: '600px 0px' });
io.observe(box);

function build() {
  const T = window.THREE; if (!T) return;
  let raf = 0;
  const css = getComputedStyle(document.documentElement);
  const col = n => (css.getPropertyValue(n).trim() || '#c0392b');
  const ACC = col('--accent'), OLY = col('--oly'), DEAF = col('--deaf');

  /* ---------- 版面：HTML 版藏起來（留給螢幕閱讀器和鍵盤），放上 3D 畫布 ---------- */
  const stage = box.querySelector('.calc-stage'), calcu = box.querySelector('.calcu');
  const wrap = document.createElement('div'); wrap.className = 'calc3d';
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); wrap.append(cv);
  const legend = calcu.querySelector('.calcu-key').cloneNode(true); legend.classList.add('calc3d-key');
  stage.after(wrap); wrap.after(legend);
  box.classList.add('is-3d');

  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();

  /* 簡單的室內反射環境，讓銀色機身有光澤 */
  const pm = new T.PMREMGenerator(R); {
    const env = new T.Scene(); const g = new T.BoxGeometry(1, 1, 1);
    const room = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x7d7f84, side: T.BackSide })); room.scale.set(30, 16, 30); room.position.y = 6; env.add(room);
    const lamp = (x, y, z, sx, sz, c) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); m.scale.set(sx, .2, sz); env.add(m); };
    lamp(-4, 13.5, -3, 10, 4, 0xffffff); lamp(6, 13.5, 4, 4, 8, 0xe8ecf2); lamp(0, 2, -14, 20, 1, 0x555555);
    scene.environment = pm.fromScene(env, .04).texture; }

  const cam = new T.PerspectiveCamera(28, 1, .1, 200);
  scene.add(new T.HemisphereLight(0xffffff, 0x8a8a8a, .55));
  const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(-6, 16, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); sun.shadow.radius = 6;
  scene.add(sun);
  const ground = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .16 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* ---------- 機身 ---------- */
  const W = 10, D = 15.4, H = .62;
  const rr = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const slab = (w, d, h, r, bevel) => { const g = new T.ExtrudeGeometry(rr(w, d, r), { depth: h, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 10 });
    g.rotateX(-Math.PI / 2); return g; };   // 厚度往 +y
  const calc = new T.Group(); scene.add(calc);
  const silver = new T.MeshStandardMaterial({ color: 0xdfe2e6, metalness: .55, roughness: .3 });
  const body = new T.Mesh(slab(W, D, H, .7, .14), silver); body.castShadow = true; calc.add(body);
  const top = H + .14;   // 機身上表面高度

  /* 深色上蓋：太陽能板＋液晶 */
  const dark = new T.MeshStandardMaterial({ color: 0x2a2b2e, metalness: .2, roughness: .55 });
  const lid = new T.Mesh(slab(W - .7, 4.5, .06, .45, .03), dark); lid.position.set(0, top, -D / 2 + .35 + 2.25); calc.add(lid);
  const lidTop = top + .09;
  const solar = new T.Group(); for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.BoxGeometry(.62, .02, .5), new T.MeshStandardMaterial({ color: 0x3b2a22, metalness: .4, roughness: .3 }));
    c.position.set(1.95 + i * .66, lidTop + .01, -D / 2 + 1.05); solar.add(c); } calc.add(solar);

  const lcdC = document.createElement('canvas'); lcdC.width = 1024; lcdC.height = 300;
  const lcdT = new T.CanvasTexture(lcdC); lcdT.colorSpace = T.SRGBColorSpace; lcdT.anisotropy = 8;
  const lcdW = W - 1.6, lcdH = lcdW * 300 / 1024;
  const bezel = new T.Mesh(new T.BoxGeometry(lcdW + .3, .03, lcdH + .3), new T.MeshStandardMaterial({ color: 0x151515, roughness: .6 }));
  bezel.position.set(0, lidTop + .005, -D / 2 + 1.6 + lcdH / 2 + .15); calc.add(bezel);
  const lcd = new T.Mesh(new T.PlaneGeometry(lcdW, lcdH), new T.MeshStandardMaterial({ map: lcdT, roughness: .25, metalness: 0 }));
  lcd.rotation.x = -Math.PI / 2; lcd.position.set(0, lidTop + .025, bezel.position.z); calc.add(lcd);

  /* ---------- 按鍵：照 HTML 按鈕排成 3 欄 ---------- */
  const groups = [...calcu.querySelectorAll('.calc-q')].map(q => ({ label: q.querySelector('span').textContent, btns: [...q.querySelectorAll('button')] }));
  const keys = [], labels = [];
  const kw = 2.78, kh = .9, gapX = .27, gapY = .18, lab = .85;
  let z = -D / 2 + 5.25;
  const keyGeo = slab(kw, kh, .22, .16, .06);
  const txtTex = (text, w, h, opt) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    let fs = opt.size; x.font = `${opt.weight || 700} ${fs}px "Noto Sans TC",sans-serif`;
    while (x.measureText(text).width > w * .86 && fs > 10) { fs -= 2; x.font = `${opt.weight || 700} ${fs}px "Noto Sans TC",sans-serif`; }
    x.fillStyle = opt.color; x.textAlign = opt.align || 'center'; x.textBaseline = 'middle';
    x.fillText(text, opt.align === 'left' ? 8 : w / 2, h / 2 + fs * .04);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  groups.forEach(gr => {
    const LW = kw * 3 + gapX * 2, LH = LW * 64 / 1024;
    const lt = txtTex(gr.label, 1024, 64, { size: 44, color: '#3a3b3f', align: 'left', weight: 700 });
    const lm = new T.Mesh(new T.PlaneGeometry(LW, LH), new T.MeshBasicMaterial({ map: lt, transparent: true }));
    lm.rotation.x = -Math.PI / 2; lm.position.set(0, top + .005, z + .3); calc.add(lm); labels.push(lm);   // 字放在離鏡頭遠的一側，不被前面的按鍵擋住
    z += lab;
    gr.btns.forEach((b, i) => {
      const r = Math.floor(i / 3), c = i % 3;
      const k = new T.Group(); k.position.set((c - 1) * (kw + gapX), top, z + r * (kh + gapY) + kh / 2);
      const mat = new T.MeshStandardMaterial({ color: 0x8d9096, metalness: .15, roughness: .5 });
      const cap = new T.Mesh(keyGeo, mat); cap.castShadow = true; k.add(cap);
      const face = new T.Mesh(new T.PlaneGeometry(kw - .2, kh - .14), new T.MeshBasicMaterial({ map: txtTex(b.textContent.trim(), 512, 160, { size: 72, color: '#ffffff' }), transparent: true }));
      face.rotation.x = -Math.PI / 2; face.position.y = .22 + .065; k.add(face);
      k.userData = { b, mat, y: 0, ty: 0, hover: 0 }; cap.userData.key = k; face.userData.key = k;
      calc.add(k); keys.push(k);
    });
    z += Math.ceil(gr.btns.length / 3) * (kh + gapY) + .12;
  });

  /* ---------- 液晶畫面 ---------- */
  const COLS = [ACC, OLY, DEAF];
  const fmt = n => n.toLocaleString('en-US');
  const drawLCD = d => { const x = lcdC.getContext('2d'), w = lcdC.width, h = lcdC.height;
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c9d2b0'); g.addColorStop(1, '#b7c19c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(0, 0, w, 10);
    const ink = '#1f2419';
    x.fillStyle = ink; x.font = '700 40px "Noto Sans TC",sans-serif'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText(d.g, 36, 66);
    // 數字：DSEG7，逗號另外畫
    const s = fmt(d.t), right = w - 150, base = 196; let px = right;
    x.font = 'italic 700 132px DSEG7,monospace'; x.textAlign = 'right';
    const dw = x.measureText('8').width;
    // 淡淡的未亮段
    x.fillStyle = 'rgba(31,36,25,.05)'; let gx = right; for (let i = 0; i < 6; i++) { x.fillText('8', gx, base); gx -= dw + (i === 2 ? 22 : 0); }
    x.fillStyle = ink;
    [...s].reverse().forEach(ch => { if (ch === ',') { x.font = '700 70px "Noto Sans TC",sans-serif'; x.fillText(',', px + 6, base); px -= 22; x.font = 'italic 700 132px DSEG7,monospace'; }
      else { x.fillText(ch, px, base); px -= dw; } });
    x.font = '700 34px "Noto Sans TC",sans-serif'; x.textAlign = 'left'; x.fillText('元/月', right + 18, base);
    // 堆疊條
    const bx = 36, by = 228, bw = (w - 72) * d.t / d.max, bh = 22; let cx = bx;
    d.a.forEach((v, j) => { if (!v) return; const ww = bw * v / d.t; x.fillStyle = j === 0 ? '#a7ae96' : j === 1 ? '#7a8070' : '#22261d'; x.fillRect(cx, by, ww - 3, bh); cx += ww; });
    x.font = '400 28px "Noto Sans TC",sans-serif'; x.fillStyle = ink;
    x.fillText([`日常 ${fmt(d.a[0])}`, d.a[1] ? `代表隊 ${fmt(d.a[1])}` : '', d.a[2] ? `成就 ${fmt(d.a[2])}` : ''].filter(Boolean).join(' ＋ '), 36, 284);
    lcdT.needsUpdate = true; };

  const sync = () => keys.forEach(k => { const on = k.userData.b.getAttribute('aria-pressed') === 'true';
    k.userData.ty = on ? -.1 : 0; k.userData.mat.color.set(on ? ACC : 0x8d9096); });
  box.addEventListener('calcupdate', e => { drawLCD(e.detail); sync(); kick(); });
  box._run && box._run();

  /* ---------- 互動 ---------- */
  const ray = new T.Raycaster(), ptr = new T.Vector2(); let hov = null, tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const pick = e => { const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(keys, true)[0]; return h ? h.object.userData.key : null; };
  cv.addEventListener('pointermove', e => { const k = pick(e); if (k !== hov) { hov = k; cv.style.cursor = k ? 'pointer' : ''; }
    const r = cv.getBoundingClientRect(); tilt.ty = ((e.clientX - r.left) / r.width - .5) * .08; tilt.tx = ((e.clientY - r.top) / r.height - .5) * .05; kick(); });
  cv.addEventListener('pointerleave', () => { hov = null; tilt.tx = tilt.ty = 0; kick(); });
  cv.addEventListener('click', e => { const k = pick(e); if (!k) return; k.userData.y = -.16; k.userData.b.click(); kick(); });

  /* ---------- 尺寸與鏡頭 ---------- */
  const fit = () => { const w = wrap.clientWidth, h = Math.round(Math.min(w * .98, 700)); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    R.setSize(w, h, false); cam.aspect = w / h;
    const dist = (D * .56) / Math.tan(T.MathUtils.degToRad(cam.fov / 2)) / Math.min(1, cam.aspect * 1.25);
    const el = T.MathUtils.degToRad(72); cam.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist + .6); cam.lookAt(0, 0, .6);
    cam.updateProjectionMatrix(); kick(); };
  addEventListener('resize', fit);

  /* 只在有變化時重畫 */
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() { raf = 0; let busy = false;
    keys.forEach(k => { const u = k.userData, hy = k === hov && u.ty === 0 ? .03 : 0, target = u.ty - hy * 0;
      u.y += (target - u.y) * .25; if (Math.abs(target - u.y) > .001) busy = true; k.position.y = top + u.y; });
    tilt.x += (tilt.tx - tilt.x) * .12; tilt.y += (tilt.ty - tilt.y) * .12;
    if (Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) > .0005) busy = true;
    calc.rotation.set(tilt.x, tilt.y, 0);
    R.render(scene, cam); if (busy) kick(); }
  fit();
}
})();
