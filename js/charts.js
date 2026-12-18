/* 數據圖表：數字取自「身障運動數據圖表」，改成報導者風格（白底、細線、單一強調色） */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = n => n.toLocaleString('zh-TW');
const seen = el => { if (reduce) { el.classList.add('seen'); return; }
  /* 圖表比螢幕高時（手機）比例永遠到不了門檻，所以改成：圖表頂端進到畫面下方 75% 就開始 */
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); el.classList.add('seen'); } }, { threshold: 0, rootMargin: '0px 0px -25% 0px' }); io.observe(el); };
const axis = (ticks, max, unit) => `<div class="axis"><i></i><div>${ticks.map(t => `<span style="left:calc(${t / max} * (100% - 90px))">${t ? fmt(t) + unit : '0'}</span>`).join('')}</div></div>`;
const bar = (v, max, c, label) => `<div class="bar" style="--c:${c}"><i style="--w:calc(${Math.max(v / max, v ? .004 : 0)} * (100% - 90px))"></i>${label}</div>`;

const CH = {};

/* 兩套時間表（方案 B） */
CH.week = () => `<div class="chart" id="weekChart">
  <h4>兩套時間表，擠在同一週裡</h4>
  <p class="lede">工作或學業是一套時間表，訓練和比賽是另一套。兩位選手怎麼把它們塞進同一週。</p>
  <div class="seg" id="weekSeg"><button aria-pressed="true" data-p="z">莊詠智：公務員</button><button aria-pressed="false" data-p="f">范榮玉：博士生</button></div>
  <div id="weekBody"></div>
  <p class="src" id="weekSrc"></p></div>`;
const WEEK_Z = () => {
  const H0 = 6, H1 = 24, pct = h => (h - H0) / (H1 - H0) * 100;
  const blk = (a, b, cls, t) => `<span class="blk ${cls}" title="${t}" style="left:${pct(a)}%;width:${pct(b) - pct(a)}%"></span>`;
  const days = ['一', '二', '三', '四', '五', '六', '日'];
  const rows = days.map((d, i) => { const wkend = i > 4;
    const b = wkend ? blk(7, 13.5, 'c-train', '自由車，一騎六個小時') + blk(18, 20, 'c-home', '家庭')
      : blk(8.5, 17.5, 'c-work', '上班') + blk(18, 19.5, 'c-home', '晚餐、家庭') + blk(19.5, 22, 'c-train', '訓練');
    return `<span class="d">週${d}</span><div class="lane" style="--i:${i}">${b}</div>`; }).join('');
  const hrs = [6, 9, 12, 15, 18, 21, 24].map(h => `<span style="left:${pct(h)}%">${h}:00</span>`).join('');
  return `<div class="key"><span><i class="c-work"></i>上班</span><span><i class="c-home"></i>晚餐、家庭</span><span><i class="c-train"></i>訓練</span></div>
    <div class="week">${rows}<div class="hrs">${hrs}</div></div>
    <p class="note" style="margin-top:12px">轉戰自由車的那些年，訓練時間由一頓晚餐切開；假日騎車「騎就是六個小時」。</p>`; };
const WEEK_F = () => {
  const wk = [['第 1 週', 60, 40, ''], ['第 2 週', 40, 60, ''], ['第 3 週', 70, 30, '要開 meeting、讀書會'], ['第 4 週', 40, 60, '']];
  return `<div class="key"><span><i class="c-study"></i>學術</span><span><i class="c-train"></i>訓練</span></div>
    <div class="weeks">${wk.map(([n, a, b, t]) => `<div class="wk"><span>${n}${t ? `<br><small class="note">${t}</small>` : ''}</span><div class="split"><i class="c-study" style="--w:${a}%">${a}%</i><i class="c-train" style="--w:${b}%">${b}%</i></div></div>`).join('')}</div>
    <p class="note" style="margin-top:12px">選拔前一個月，比例上學術約 60%、訓練約 40%，再以週為單位輪替；遇到要開會的週，只能用 30% 的體力訓練。</p>`; };
const weekInit = () => { const box = document.getElementById('weekChart'); if (!box) return;
  const show = p => { document.getElementById('weekBody').innerHTML = p === 'z' ? WEEK_Z() : WEEK_F();
    document.getElementById('weekSrc').textContent = p === 'z'
      ? '資料來源 · 莊詠智訪談（逐字稿 44:02）。上班時段依一般公務員作息繪製，平日與假日訓練時段為示意。'
      : '資料來源 · 范榮玉訪談（0401 逐字稿 20:15）。各週比例依訪談描述繪製，為示意。';
    box.classList.remove('seen'); void box.offsetWidth; seen(box);
    box.querySelectorAll('#weekSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p)); };
  box.querySelector('#weekSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.p); });
  show('z'); };

/* 獎牌獎金 */
CH.medal = () => { const G = [['奧運', [2000, 700, 500], 'var(--oly)'], ['帕運', [600, 210, 150], 'var(--accent)'], ['聽奧', [210, 150, 90], 'var(--deaf)']];
  const M = ['金牌', '銀牌', '銅牌'], max = 2000;
  return `<div class="chart">
  <h4>同樣站上頒獎台，獎金差很多</h4>
  <p class="lede">奧運金牌 2,000 萬元，帕運 600 萬元，聽奧 210 萬元。帕運金牌是奧運的 30%，聽奧只有 10.5%。</p>
  <div class="key">${G.map(([g, , c]) => `<span><i style="background:${c}"></i>${g}</span>`).join('')}<span>單位：新臺幣萬元</span></div>
  ${M.map((m, i) => `<div class="hb"><span class="lab">${m}</span><div class="bars">${G.map(([g, v, c]) => bar(v[i], max, c, `${fmt(v[i])} 萬${g === '奧運' ? '' : `<span class="note">（${Math.round(v[i] / G[0][1][i] * 100)}%）</span>`}`)).join('')}</div></div>`).join('')}
  ${axis([0, 500, 1000, 1500, 2000], max, '')}
  <p class="note" style="margin-top:12px">奧運選手另有國光獎章與終身月領；帕運只有金牌可以月領 3.1 萬元；聽奧一律一次領完。</p>
  <p class="src">資料來源 · 《國光體育獎章及獎助學金頒發辦法》附表（2026-10-15 修正）。《績優身心障礙運動選手及其有功教練獎勵辦法》第 5 條附表（2024-08-23 修正）。括號內為同名次奧運獎金的百分比。</p></div>`; };

/* 備戰經費與預算 */
CH.prep = () => { const P = [['東京奧運', '黃金計畫，38 人，3 年', 120000, 38, 'var(--oly)'], ['東京帕運', '鑽石計畫，22 人，約 10 個月', 6000, 22, 'var(--accent)'], ['巴黎帕運', '備戰經費，27 人，2024 年', 16000, 27, 'var(--accent)']];
  const max = 120000, pmax = 3200;
  return `<div class="chart">
  <h4>奧運 12 億，帕運 6,000 萬</h4>
  <p class="lede">東京奧運黃金計畫 3 年 12 億元，同屆東京帕運鑽石計畫 6,000 萬元，是奧運的 5%。</p>
  <div class="two"><div>
    <p class="note" style="margin:0 0 8px">備戰經費總額</p>
    ${P.map(([n, s, v, , c]) => `<div class="hb"><span class="lab">${n}<small>${s}</small></span><div class="bars">${bar(v, max, c, (v / 10000).toLocaleString('zh-TW') + ' 億元')}</div></div>`).join('')}
  </div><div>
    <p class="note" style="margin:0 0 8px">平均每位選手（萬元）</p>
    ${P.map(([n, s, v, ppl, c]) => { const e = Math.round(v / ppl); return `<div class="hb"><span class="lab">${n}<small>${ppl} 人</small></span><div class="bars">${bar(e, pmax, c, fmt(e) + ' 萬')}</div></div>`; }).join('')}
  </div></div>
  <div class="two" style="align-items:end"><div>
    <p style="margin:0;font-weight:700">2025 年體育署歲出，身障細項只占</p><div class="big">2.89%</div>
    <div class="grid100" role="img" aria-label="100 格中約 3 格是身障細項">${Array.from({ length: 100 }, (_, i) => `<i class="${i < 3 ? 'on' : ''}"></i>`).join('')}</div>
    <p class="note">1 格 = 1%。身障細項 2.1 億元，歲出總額 72.95 億元。</p>
  </div><div>
    <p style="margin:0 0 8px;font-weight:700">2025 年國際賽獎勵金預算</p>
    <div class="hb"><span class="lab">一般選手</span><div class="bars">${bar(15231, 15231, 'var(--oly)', '1.52 億元')}</div></div>
    <div class="hb"><span class="lab">身障選手</span><div class="bars">${bar(5010, 15231, 'var(--accent)', '0.50 億元')}</div></div>
    <p class="note">身障選手的獎勵金約為一般選手的 1/3，兩者都含教練。</p>
  </div></div>
  <p class="src">資料來源 · 中央社 2020-10-27、2021-08-03、2024-02-29 報導。體育署出國報告。體育署 114 年度單位預算。三項計畫期間不同，每人金額只能看量級。身障細項為學校特殊體育、全國特殊體育綜合賽會、身障選手獎勵金、身障運動休閒、身心障礙者 i 運動五筆合計。</p></div>`; };

/* 零用金試算 */
const PM = [{ g: '奧運', c: 'var(--oly)', team: [0, 5000, 10000], ach: [0, 20000, 15000, 12000, 5000, 3000] },
  { g: '帕運', c: 'var(--accent)', team: [0, 0, 10500], ach: [0, 20000, 15000, 12000, 0, 0] },
  { g: '聽奧', c: 'var(--deaf)', team: [0, 0, 7500], ach: [0, 12000, 9000, 6000, 0, 0] }];
CH.calc = () => `<div class="chart calc" id="calcChart">
  <h4>選手的零用金計算器</h4>
  <div class="calc-stage"><div class="calcu" role="group" aria-label="零用金計算器">
    <div class="calcu-top"><span class="calcu-brand">零用金計算機</span><span class="calcu-solar"><i></i><i></i><i></i><i></i></span><span class="calcu-model">12 DIGITS</span></div>
    <div class="calcu-lcd" aria-live="polite"><div class="calc-tile"><span class="calc-g"></span><span class="calc-num"><b>0</b><em>元/月</em></span><span class="stack"><i></i><i></i><i></i></span><small></small></div></div>
    <div class="calcu-pad">
      <div class="calc-q"><span>賽會</span><div class="seg keys" data-q="g"><button data-v="0" aria-pressed="false">奧運</button><button data-v="1" aria-pressed="true">帕運</button><button data-v="2" aria-pressed="false">聽奧</button></div></div>
      <div class="calc-q"><span>身分</span><div class="seg keys" data-q="id"><button data-v="48000" aria-pressed="true">大學畢業未就業</button><button data-v="28000" aria-pressed="false">學生</button><button data-v="17000" aria-pressed="false">留職留薪</button></div></div>
      <div class="calc-q"><span>代表隊</span><div class="seg keys" data-q="team"><button data-v="0" aria-pressed="false">還在集訓</button><button data-v="1" aria-pressed="true">達到參賽資格</button><button data-v="2" aria-pressed="false">入選代表隊</button></div></div>
      <div class="calc-q"><span>過去最佳成績</span><div class="seg keys" data-q="ach"><button data-v="0" aria-pressed="true">沒有名次</button><button data-v="1" aria-pressed="false">金牌</button><button data-v="2" aria-pressed="false">銀牌</button><button data-v="3" aria-pressed="false">銅牌</button><button data-v="4" aria-pressed="false">第 4 名</button><button data-v="5" aria-pressed="false">第 5 到 8 名</button></div></div>
    </div>
    <div class="calcu-key"><span><i class="k1"></i>日常零用金</span><span><i class="k2"></i>代表隊加給</span><span><i class="k3"></i>成就加給</span></div>
  </div></div>
  <p class="calc-cap">奧運集訓選手達到參賽資格，每月就多領 5,000 元代表隊加給。帕運、聽奧選手要正式入選代表隊才領得到。奧運第 4 到 8 名每月有 3,000 至 5,000 元成就加給，帕運、聽奧只發給前 3 名。聽奧金牌選手每月的成就加給是 1 萬 2,000 元，比奧運、帕運金牌少 8,000 元。</p>
  <p class="src">資料來源 · 國訓中心〈國際綜合性運動賽會培訓及參賽期間選手費用支給要點〉（113-02 備查）。體育署〈帕拉林匹克運動會、世界運動會、達福林匹克運動會及亞洲帕拉運動會選手零用金制度支給基準表〉。成就加給以過去在同一賽會的最佳名次計。</p></div>`;
const calcInit = () => { const box = document.getElementById('calcChart'); if (!box) return; const q = { g: 1, id: 48000, team: 1, ach: 0 }, max = 80000;
  const run = () => { const r = box.querySelector('.calc-tile');
    const parts = PM.map(m => [q.id, m.team[q.team], m.ach[q.ach]]), tot = parts.map(a => a[0] + a[1] + a[2]);
    const a = parts[q.g], t = tot[q.g];
    r.querySelector('.calc-g').textContent = PM[q.g].g;
    const st = r.querySelector('.stack'); st.style.width = `${t / max * 100}%`;
    st.querySelectorAll('i').forEach((x, j) => x.style.flexGrow = a[j]);
    r.querySelector('b').innerHTML = fmt(t).replace(/,/g, '<i class="cm">,</i>');
    r.querySelector('small').textContent = [`日常 ${fmt(a[0])}`, a[1] ? `代表隊 ${fmt(a[1])}` : '', a[2] ? `成就 ${fmt(a[2])}` : ''].filter(Boolean).join(' ＋ ');
    box.dispatchEvent(new CustomEvent('calcupdate', { detail: { q: { ...q }, a, t, g: PM[q.g].g, max } }));
  };
  box.addEventListener('click', e => { const b = e.target.closest('.seg button'); if (!b) return; const g = b.parentElement;
    q[g.dataset.q] = +b.dataset.v; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
  box._run = run; run(); };

/* ===== 主稿兩張圖表：做成「桌上的紙」，和封面、字卡同一套材質 ===== */
const rndOf = str => { let h = 2166136261; for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/* 撕邊：sides 是要撕的邊（0 上 1 右 2 下 3 左），依實際尺寸算 clip-path */
const tearEl = el => { const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
  const rnd = rndOf(el.dataset.tear + w), sides = new Set(el.dataset.tear.split('').map(Number)), P = [];
  const edge = (k, x0, y0, x1, y1, nx, ny) => { const len = Math.hypot(x1 - x0, y1 - y0), isT = sides.has(k), n = isT ? Math.max(8, Math.round(len / 3)) : 2;
    const ph = rnd() * 6.3, f = 1.5 + rnd() * 2;
    for (let i = 0; i < n; i++) { const t = i / n, ramp = Math.min(1, t * 8, (1 - t) * 8);
      const d = isT ? (3.5 + 2.5 * Math.sin(t * f * 6.28 + ph) + rnd() * 2.6) * ramp : 0;
      P.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]); } };
  edge(0, 0, 0, w, 0, 0, 1); edge(1, w, 0, w, h, -1, 0); edge(2, w, h, 0, h, 0, -1); edge(3, 0, h, 0, 0, 1, 0);
  el.style.clipPath = 'polygon(' + P.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',') + ')'; };
const tearRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => tearEl(e.target))) : null;
/* 馬克筆塗色：來回斜塗的筆觸疊在一起，重疊處顏色較深，邊緣不齊 */
const markerFill = el => { const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (w < 2 || !h) { el.innerHTML = ''; return; }
  if (el._mw === w && el._mh === h) return; el._mw = w; el._mh = h;
  const c = getComputedStyle(el).getPropertyValue('--c').trim() || '#888', rnd = rndOf((el.dataset.seed || '') + w);
  const step = 3.6, sw = 7, slant = h * .28, segs = [];
  for (let x = 1; x < w - 1; x += step * (.8 + rnd() * .4)) {
    const x0 = Math.min(w - 1, x), x1 = Math.max(1, Math.min(w - 1, x + slant * (rnd() < .12 ? -1 : 1)));
    const yb = h + (rnd() - .35) * 2.4, yt = (rnd() - .65) * 2.4;
    segs.push(`<path d="M${x0.toFixed(1)} ${yb.toFixed(1)}L${x1.toFixed(1)} ${yt.toFixed(1)}" opacity="${(.26 + rnd() * .12).toFixed(2)}"/>`); }
  /* 收尾補一筆橫向來回，讓色塊比較飽 */
  const pass = y => `<path d="M2 ${y.toFixed(1)}Q${(w * .5).toFixed(1)} ${(y + (rnd() - .5) * 3).toFixed(1)} ${w - 2} ${(y + (rnd() - .5) * 2).toFixed(1)}" stroke-width="${(h * .32).toFixed(1)}" opacity=".22"/>`;
  el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="display:block;overflow:visible"><g fill="none" stroke="${c}" stroke-linecap="butt" stroke-width="${sw}" style="mix-blend-mode:multiply">${segs.join('')}${pass(h * .3)}${pass(h * .72)}</g></svg>`; };
const mkRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => markerFill(e.target))) : null;
const markerAll = root => root.querySelectorAll('.marker').forEach(el => { markerFill(el); if (mkRO && !el._mk) { el._mk = 1; mkRO.observe(el); } });
const tearAll = root => root.querySelectorAll('[data-tear]').forEach(el => { tearEl(el); if (tearRO && !el._ro) { el._ro = 1; tearRO.observe(el); } });
/* 手畫的圈 */
const circle = () => `<svg class="ring" viewBox="0 0 120 60" aria-hidden="true"><path d="M70 6 C30 2 4 14 6 32 C8 50 44 58 78 54 C108 50 118 36 112 22 C106 10 84 4 52 8" pathLength="1"/></svg>`;
const paper = (cls, tear, inner, extra = '') => `<div class="dp ${cls}" data-tear="${tear}" ${extra}><i class="dp-grain" aria-hidden="true"></i>${inner}</div>`;

const MON = [['教練加給', '奪金選手的總教練', 120000, 30000], ['金牌月領', '獎金改按月領', 125000, 31000], ['企業聘用補助', '政府補給企業', 21000, 0]], MMAX = 130000;
CH.gold = () => `<div class="chart desk-chart fig-gold">
  <h4>帕運與奧運的奪金後每月給付</h4>
  <div class="key"><span><i class="mk" style="--c:var(--oly)"></i>奧運</span><span><i class="mk" style="--c:var(--accent)"></i>帕運</span><span>元／月</span></div>
  <div class="desk">
    ${MON.map(([n, s, o, p], i) => paper(i === 1 ? 'ruled' : i === 2 ? 'kraft' : '', i % 2 ? '13' : '1', `
      <div class="mrow">
        <div class="mlab"><b>${n}</b><small>${s}</small></div>
        <div class="mbars">
          <div class="mb"><i class="marker" data-seed="o${i}" style="--c:var(--oly);--w:${o / MMAX};--d:${i * .35}s"></i><em class="hand">${fmt(o)} 元</em></div>
          <div class="mb">${p ? `<i class="marker" data-seed="p${i}" style="--c:var(--accent);--w:${p / MMAX};--d:${i * .35 + .15}s"></i><em class="hand">${fmt(p)} 元</em>` : `<em class="hand zero">0 元</em>`}</div>
          ${p ? '' : '<div class="hand pen-note">申請不到，限國光獎章選手</div>'}
        </div>
        <div class="mpct" style="--d:${i * .35 + .6}s"><small>是奧運的</small><span class="pv"><span class="hand">${Math.round(p / o * 100)}%</span>${circle()}</span></div>
      </div>`, `style="--rot:${[-.6, .5, -.3][i]}deg"`)).join('')}
    <div class="mscale"><i class="ms-line"></i>${[0, 50000, 100000].map(t => `<span data-t="${t / MMAX}">${t ? t / 1e4 + ' 萬' : '0'}</span>`).join('')}</div>
  </div>

  <h4 class="h4b">帕運與奧運的金牌獎金比較</h4>
  <div class="seg keys" id="intlSeg"><button aria-pressed="true" data-s="1">比例</button><button aria-pressed="false" data-s="2">金額（新台幣）</button></div>
  <div class="key"><span id="intlOly" hidden><i class="mk" style="--c:var(--oly)"></i>奧運金牌</span><span><i class="mk" style="--c:var(--accent)"></i>帕運金牌</span><span id="intlKey"></span></div>
  <div class="desk"><div class="race" id="intlBox"><i class="pencil-line ref" aria-hidden="true"></i></div></div>
  <p class="desk-note" id="intlNote" aria-live="polite"></p>
  <p class="src">資料來源 · 國訓中心〈國際綜合性運動賽會培訓及參賽期間教練與專業人員費用支給要點〉（114-01-03 修正）。《國光體育獎章及獎助學金頒發辦法》附表（2026-10-15 修正）。《績優身心障礙運動選手及其有功教練獎勵辦法》第 5 條附表（2024-08-23 修正）。《運動事業或營利事業聘用績優運動選手補助辦法》第 3、7 條。國際對照，美國 USOPC 與國際帕委會（2018），澳洲帕委會（2024），韓國江原道民日報與 Money Today（2024），日本文部科學省（2021），香港體育學院與賽馬會運動員獎勵計劃（2024），UK Sport。臺灣銀行 2026 年 11 月牌告匯率。</p></div>`;
/* 匯率 · 臺灣銀行 2026 年 11 月即期買賣中價月平均，韓元用現金 */
const FX = { USD: 32.887, JPY: .2071, KRW: .0247748, HKD: 4.1932, AUD: 22.3167, GBP: 43.587, TWD: 1 };
/* 刻度跟著實際長條的位置與長度對齊 */
const alignScale = fig => { const sc = fig.querySelector('.mscale'), mb = fig.querySelector('.mbars .mb'), mk = mb && mb.querySelector('.marker'); if (!sc || !mk) return;
  const r0 = sc.getBoundingClientRect(), r = mb.getBoundingClientRect(), w = r.width - parseFloat(getComputedStyle(mk).fontSize) * 6.5, x = r.left - r0.left;
  const ln = sc.querySelector('.ms-line'); ln.style.left = x + 'px'; ln.style.width = w + 'px';
  sc.querySelectorAll('span[data-t]').forEach(s => { s.style.left = (x + s.dataset.t * w) + 'px'; }); };
const goldInit = () => { { const f = document.querySelector('.fig-gold'); if (f) { alignScale(f); if ('ResizeObserver' in window) new ResizeObserver(() => alignScale(f)).observe(f); document.fonts && document.fonts.ready.then(() => alignScale(f)); } }
 const box = document.getElementById('intlBox'); if (!box) return; const fig = box.closest('.chart');
  const IN = [['美國', 'USD', 37500, 37500], ['澳洲', 'AUD', 20000, 20000], ['韓國', 'KRW', 63e6, 63e6], ['日本', 'JPY', 5e6, 3e6], ['台灣', 'TWD', 2e7, 6e6], ['香港', 'HKD', 6e6, 1.5e6], ['英國', 'GBP', 0, 0]]
    .map(([n, c, o, p]) => ({ n, o, ot: o * FX[c] / 1e4, pt: p * FX[c] / 1e4, r: o ? p / o : null }));
  const IMAX = 700, wf = v => v >= 100 ? fmt(Math.round(v)) : v.toFixed(1);
  const mob = () => matchMedia('(max-width:640px)').matches, RH = () => mob() ? 58 : 54;
  IN.forEach((d, i) => { d.el = document.createElement('div'); d.el.className = 'rr' + (d.n === '台灣' ? ' tw' : '');
    d.el.innerHTML = `<span class="nm">${d.n}</span><div class="tr">
      <div class="bl o-row"><div class="strip o" data-tear="1" style="--rot:${(i % 3 - 1) * .4}deg"><i class="dp-grain"></i></div><em class="hand eo"></em></div>
      <div class="bl"><div class="strip p" data-tear="1" style="--rot:${((i + 1) % 3 - 1) * .5}deg"><i class="dp-grain"></i></div><em class="hand ep"></em></div></div>`;
    box.append(d.el); });
  
  const T = { 1: ['<i class="dash"></i>虛線 = 和奧運同額', ''],
    2: [`超過 ${IMAX} 萬截斷`, '台灣比例低，是因為奧運金牌給得特別高。'] };
  const seg = document.getElementById('intlSeg'); let cur = 1;
  const stage = s => { cur = s; const rh = RH(), ord = [...IN].sort((a, b) => s === 1 ? (b.r ?? -1) - (a.r ?? -1) : b.pt - a.pt);
    box.style.height = IN.length * rh + 'px';
    ord.forEach((d, i) => { d.el.style.transform = `translateY(${i * rh}px)`;
      const o = d.el.querySelector('.o'), p = d.el.querySelector('.p');
      o.style.setProperty('--w', s === 1 ? 0 : Math.min(1, d.ot / IMAX)); p.style.setProperty('--w', s === 1 ? (d.r ?? 0) : Math.min(1, d.pt / IMAX));
      o.classList.toggle('cut', s === 2 && d.ot > IMAX); p.classList.toggle('cut', s === 2 && d.pt > IMAX);
      d.el.querySelector('.eo').textContent = s === 1 ? '' : !d.o ? '不發' : `${wf(d.ot)} 萬`;
      d.el.querySelector('.ep').textContent = !d.o ? (s === 1 ? '兩邊都不發' : '') : s === 1 ? (d.r === 1 ? '100%，同額' : `${Math.round(d.r * 100)}%`) : `${wf(d.pt)} 萬`; });
    box.classList.toggle('s1', s === 1); document.getElementById('intlOly').hidden = s === 1;
    document.getElementById('intlKey').innerHTML = T[s][0]; document.getElementById('intlNote').textContent = T[s][1];
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s == s));
    setTimeout(() => tearAll(box), reduce ? 0 : 760); };
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) stage(+b.dataset.s); });
  stage(1);
  const re = () => { tearAll(fig); markerAll(fig); stage(cur); };
  markerAll(fig);
  document.fonts && document.fonts.ready.then(re); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(re, 200); }); };

/* 主稿「插入獎助金」：圖 2 賽會與獎金 */
const MS = {
  accessible: 'M400-80q-83 0-141.5-58.5T200-280q0-51 23-94t61-70q14-10 30-7t26 17q10 14 7.5 30T331-378q-23 17-37 42.5T280-280q0 50 35 85t85 35q30 0 55.5-14t42.5-37q10-14 26-16.5t30 7.5q14 10 17 26t-7 30q-27 38-70 61t-94 23Zm320 0q-17 0-28.5-11.5T680-120v-160H480q-33 0-56.5-23.5T400-360v-240q0-33 23.5-56.5T480-680q24 0 41.5 10.5T559-636q45 54 81.5 79t78.5 33q17 3 29 15t12 29q0 17-12.5 28t-28.5 8q-44-8-85.5-28T560-518v138h120q33 0 56.5 23.5T760-300v180q0 17-11.5 28.5T720-80ZM480-720q-33 0-56.5-23.5T400-800q0-33 23.5-56.5T480-880q33 0 56.5 23.5T560-800q0 33-23.5 56.5T480-720Z',
  blind: 'M460-760q-33 0-56.5-23.5T380-840q0-33 23.5-56.5T460-920q33 0 56.5 23.5T540-840q0 33-23.5 56.5T460-760Zm260 260q0 17-11.5 28.5T680-460h-39L850-95q5 8 2.5 15T842-68q-8 5-15 3t-12-10L588-471q-40-13-72.5-37.5T460-568q-10 29-15.5 66.5T441-432l79 112v220q0 17-11.5 28.5T480-60q-17 0-28.5-11.5T440-100v-160l-71-102-9 142-96 128q-10 14-26 16t-30-8q-14-10-16-26t8-30l80-107v-213q0-31 5.5-68.5T300-596l-60 34v102q0 17-11.5 28.5T200-420q-17 0-28.5-11.5T160-460v-125q0-11 5.5-20.5T180-620l196-111q8-5 17-7t19-2q24 0 44 12t30 33l31 67q20 44 61 66t102 22q17 0 28.5 11.5T720-500Z',
  hear: 'M400-800q-20 0-39 3.5T324-785q-15 7-30.5 1T271-805q-7-15-1.5-30.5T290-858q26-11 53.5-16.5T400-880q56 0 107.5 20.5T599-799q61 61 76 145.5T660-488q-6 15-20.5 21.5t-29.5.5q-15-6-22-20.5t-1-29.5q21-60 10.5-120.5T542-742q-29-29-65.5-43.5T400-800Zm0 300q-42 0-71-29.5T300-600q0-13 3-25t10-23l136 136q-11 6-23.5 9t-25.5 3ZM791-57 526-321q-14 12-28.5 24.5T472-269q-11 15-17.5 32.5T442-202q-20 58-62.5 90T280-80q-66 0-113-47t-47-113q0-17 11.5-28.5T160-280q17 0 28.5 11.5T200-240q0 33 23.5 56.5T280-160q31 0 52.5-20t39.5-66q8-21 17-41.5t23-38.5q12-16 26.5-28t31.5-23L204-643q-2 11-3 21.5t-1 21.5q0 17-11.5 28.5T160-560q-17 0-28.5-11.5T120-600q0-29 5-55.5t15-51.5l-85-85q-12-12-12-28.5T55-849q12-12 28.5-12t28.5 12l736 736q12 12 12 28t-12 28q-12 12-28.5 12T791-57Zm-31-541q0-63-20-121t-58-106q-11-14-11-30.5t12-28.5q12-12 28.5-11t27.5 14q48 60 74.5 132.5T840-598q0 62-18 121.5T772-364q-8 14-24 15.5t-29-8.5q-13-10-16-25.5t5-29.5q25-42 38.5-89.5T760-598Z',
  man: 'M400-120v-240h-40q-17 0-28.5-11.5T320-400v-200q0-33 23.5-56.5T400-680h160q33 0 56.5 23.5T640-600v200q0 17-11.5 28.5T600-360h-40v240q0 17-11.5 28.5T520-80h-80q-17 0-28.5-11.5T400-120Zm80-600q-33 0-56.5-23.5T400-800q0-33 23.5-56.5T480-880q33 0 56.5 23.5T560-800q0 33-23.5 56.5T480-720Z',
  woman: 'M400-120v-200h-61q-21 0-33-17.5t-4-37.5l100-253q10-24 31-38t47-14q26 0 47 14t31 38l100 253q8 20-4 37.5T621-320h-61v200q0 17-11.5 28.5T520-80h-80q-17 0-28.5-11.5T400-120Zm80-600q-33 0-56.5-23.5T400-800q0-33 23.5-56.5T480-880q33 0 56.5 23.5T560-800q0 33-23.5 56.5T480-720Z' };
const ico = k => `<svg viewBox="0 -960 960 960" width="38" height="38" aria-hidden="true"><path d="${MS[k]}"/></svg>`;
CH.awards = () => { const OLY = [2000, 700, 500], MED = [['金', '#d4ad3c'], ['銀', '#b9bec6'], ['銅', '#c98f62']], wan = n => (n / 1e4).toFixed(1) + ' 萬人';
  const LN = [
    { g: '奧運', en: 'Olympics', c: 'var(--oly)', pp: '', who: [['woman', '一般選手', '']], m: OLY, tags: ['有國光獎章', '金銀銅都可月領'], hist: [[2002, 1000], [2004, 1200], [2015, 2000]] },
    { g: '帕運', en: 'Paralympics', c: 'var(--accent)', pp: 'ruled', who: [['accessible', '肢體障礙', 337313], ['blind', '視覺障礙', 54586], ['man', '智能障礙', 102872]], m: [600, 210, 150], tags: ['-有國光獎章', '只有金牌可月領'], hist: [[2001, 150], [2004, 240], [2020, 400], [2024, 600]] },
    { g: '聽奧', en: 'Deaflympics', c: 'var(--deaf)', pp: 'grid', who: [['hear', '聽覺障礙', 145981]], m: [210, 150, 90], tags: ['-有國光獎章', '-月月領'], hist: [[2001, 75], [2009, 120], [2024, 210]] }];
  return `<div class="chart desk-chart fig-awards">
  <h4>奧運、帕運與聽奧的獎金比較</h4>
  <div class="key"><span>錢幣高度依金額比例</span><span>% = 同名次奧運的幾成</span></div>
  <div class="desk lanes">${LN.map((L, li) => paper(L.pp, ['13', '02', '1'][li], `
    <div class="lane" style="--lc:${L.c}">
      <div class="who4">${L.who.map(([k, t, n]) => `<figure>${ico(k)}<span>${t}</span>${n ? `<small class="hand">${wan(n)}</small>` : ''}</figure>`).join('')}</div>
      <div class="lv"><div class="stamp"><b>${L.g}</b><small>${L.en}</small></div>
        <div class="tags">${L.tags.map((t, i) => `<span class="tape${t[0] === '-' ? ' neg' : ''}" style="--rot:${[-2.5, 1.8, -1, 2.2][i]}deg"><span class="hand">${t.replace(/^-/, '')}</span></span>`).join('')}</div></div>
      <div class="lm" role="img" aria-label="${L.g}金牌 ${L.m[0]} 萬元，銀牌 ${L.m[1]} 萬元，銅牌 ${L.m[2]} 萬元">${L.m.map((v, i) =>
        `<div class="col"><span class="val hand">${fmt(v)} 萬${L.g === '奧運' ? '' : `<span class="pctn">${Math.round(v / OLY[i] * 100)}%</span>`}</span><div class="coin" style="--c:${MED[i][1]};--h:${Math.max(3, v / 2000 * 110).toFixed(1)}px;--d:${li * .3 + i * .12}s"></div><span>${MED[i][0]}</span></div>`).join('')}</div>
    </div>
    <div class="hist"><span class="hl">金牌獎金歷年</span>${L.hist.map(([y, v], i) =>
      `${i ? '<span class="to hand" aria-hidden="true">→</span>' : ''}<span class="hs"><i class="coin" style="--c:${L.c};--h:${Math.max(3, v / 2000 * 56).toFixed(1)}px;--d:${li * .3 + .4 + i * .1}s"></i><b class="hand">${fmt(v)} 萬</b><small>${y}</small></span>`).join('')}</div>`,
    `style="--rot:${[-.5, .4, -.3][li]}deg"`)).join('')}</div>
  <p class="src">資料來源 · 《國光體育獎章及獎助學金頒發辦法》附表（2026-10-15 修正）。《績優身心障礙運動選手及其有功教練獎勵辦法》第 5 條附表（2024-08-23 修正）。全國法規資料庫舊版條文與修正對照表。衛福部統計處 2026 年第三季身心障礙者人數（舊制 16 類）。身障圖示取自 Google Material Symbols（Apache 2.0）。</p></div>`; };
const awardsInit = () => { const f = document.querySelector('.fig-awards'); if (!f) return; const re = () => tearAll(f);
  re(); document.fonts && document.fonts.ready.then(re); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(re, 200); }); };

document.querySelectorAll('[data-chart]').forEach(slot => { const f = CH[slot.dataset.chart]; if (!f) return;
  slot.outerHTML = f(); });
document.querySelectorAll('.chart').forEach(seen);
weekInit(); calcInit(); goldInit(); awardsInit();
})();
