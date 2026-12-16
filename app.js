/* 画面の動き */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const KEY = "pcmonosashi.v1", EMPTY = { uses:[], ans:{}, pcs:[], budget:"", hist:[], pair:[null,null], chk:[] };
let canSave = true, S = { ...EMPTY };
const clean = d => {
  const o = { ...EMPTY, ...(d && typeof d === "object" ? d : {}) };
  const now = a => [...new Set(a.flatMap(u => u === "daily" ? ["net","office"] : u === "lightgame" ? ["anygame"] : [u]))].filter(u => USES[u]);
  o.uses = now(Array.isArray(o.uses) ? o.uses : []);
  o.ans = o.ans && typeof o.ans === "object" ? o.ans : {};
  o.pcs = (Array.isArray(o.pcs) ? o.pcs : []).filter(p => p && p.id).map(p => ({ ...p, id:String(p.id) }));
  o.hist = (Array.isArray(o.hist) ? o.hist : []).filter(h => h && Array.isArray(h.uses)).map(h => ({ ...h, uses:now(h.uses) })).filter(h => h.uses.length);
  o.chk = (Array.isArray(o.chk) ? o.chk : []).filter(Number.isInteger);
  o.pair = Array.isArray(o.pair) ? o.pair : [null,null];
  return o;
};
try { S = clean(JSON.parse(localStorage.getItem(KEY) || "{}")); localStorage.setItem(KEY + ".t", "1"); } catch { canSave = false; S = clean({}); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { canSave = false; } };
let tt; const toast = m => { $("#toast").textContent = m; clearTimeout(tt); tt = setTimeout(() => $("#toast").textContent = "", 3200); };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const lv = l => `<span class="lv ${l}">${LV[l]}</span>`;
const srcLink = id => { const s = SOURCES[id]; return s ? `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a>（${s.kind}・${s.date}確認）` : "出典なし"; };
const ext = (p) => { const q = encodeURIComponent(p.name); return `<a href="${p.type === "cpu" ? "https://www.cpubenchmark.net/cpu_lookup.php?cpu=" + encodeURIComponent((p.maker + " " + p.name)) : "https://www.videocardbenchmark.net/gpu.php?gpu=" + q}" target="_blank" rel="noopener">PassMarkの点数</a>　<a href="https://kakaku.com/search_results/${q}/" target="_blank" rel="noopener">価格.comの値段</a>`; };
const mark = i => `<svg class="mk" viewBox="0 0 20 20" aria-hidden="true">${['<circle class="m0" cx="10" cy="10" r="8"/>','<path class="m1" d="M10 1l9 9l-9 9l-9 -9z"/>','<rect class="m2" x="2.5" y="2.5" width="15" height="15"/>','<path class="m3" d="M10 1.5l9 16.5h-18z"/>'][i]}</svg>`;
const term = n => `<button type="button" class="btn txt" data-term="${esc(n)}">${esc(n)}とは</button>`;

/* ---------- ものさし ---------- */
/* 容量は段階ごとに同じ間隔。間の数字はその間に置く */
const pos = (k, v) => { const s = STEPS[k]; if (v <= s[0]) return 0; for (let i = 1; i < s.length; i++) if (v <= s[i]) return (i - 1 + (v - s[i-1]) / (s[i] - s[i-1])) / (s.length - 1) * 100; return 100; };
const mks = (ms, f) => ms.map((m, i) => ({ ...m, i })).filter(m => m.v != null).map((m, n, all) => { const p = f(m.v), d = all.slice(0, n).filter(o => Math.abs(f(o.v) - p) < 4).length; return `<span class="m" style="left:${p}%;margin-bottom:${d*17}px">${mark(m.i)}</span>`; }).join("");
const judgeWord = (v, r) => v == null ? "データなし" : v < r[0] ? "足りません" : v < r[1] ? "少し足りません" : v >= r[2] && r[2] > r[1] ? "余裕があります" : "足りています";
function ruler(k, ms, req) {
  const p = req && req[1] ? pos(k, req[1]) : null;
  return `<div class="ruler"><div class="bar">${p != null ? `<div class="ok" style="left:${p}%"></div><div class="rec ${p < 20 ? "l" : p > 80 ? "r" : ""}" style="left:${p}%"><span>おすすめ ${fmt(k, req[1])}</span></div>` : ""}${mks(ms, v => pos(k, v))}</div>
  <div class="rl" aria-hidden="true">${STEPS[k].map((s, i, a) => `<i style="left:${i/(a.length-1)*100}%"></i><b style="left:${i/(a.length-1)*100}%">${k === "cores" ? s : fmt(k, s)}</b>`).join("")}</div>
  <ul class="leg">${ms.map((m, i) => `<li>${mark(i)}<span>${esc(m.n)}：<b>${fmt(k, m.v)}</b>${req && req[1] ? "　" + judgeWord(m.v, req) : ""}</span></li>`).join("")}</ul></div>`;
}
function scoreRuler(t, ms) {
  const all = Object.values(SCORES[t]), srt = [...all].sort((a, b) => a - b), n = srt.length;
  const f = v => { const i = srt.filter(x => x < v).length; return i / (n - 1) * 100; };
  return `<div class="ruler"><div class="bar" style="margin-top:6px">${mks(ms, f)}</div><div class="bands"><span>エントリー</span><span>ミドル</span><span>ハイミドル</span><span>ハイエンド</span></div>
  <ul class="leg">${ms.map((m, i) => `<li>${mark(i)}<span>${esc(m.n)}：<b>${m.v == null ? "データなし" : m.v + " " + TESTS[t].unit}</b></span></li>`).join("")}</ul></div>
  <p class="small">登録した${n}製品を、遅い順に並べて4つに分けた目安です。実測。${srcLink(TESTS[t].src)}</p>
  <details class="more"><summary>測った条件を見る</summary><div class="small">${TESTS[t].cond}<br>${TESTS[t].note}</div></details>`;
}

/* ロゴ：文字は PCELE。2つのEの上の光が、É の形になる */
const LOGO = `<svg class="logo" viewBox="0 0 178 56" role="img" aria-label="PCELE"><g class="l"><path d="M2 54V16h15a11.5 11.5 0 0 1 0 23H2"/><path d="M71 21.5A19 19 0 1 0 71 48.5"/><path d="M111 21.5A19 19 0 1 0 111 48.5M79 35h25"/><path d="M123 16v37h20"/><path d="M175 21.5A19 19 0 1 0 175 48.5M143 35h25" transform="translate(1 0)"/></g><g class="a"><path d="M94 9l11-7M159 9l11-7"/></g></svg>`;
/* ガラスの3つの柱：最低限・おすすめ・余裕あり */
const GLASS = `<svg class="glass" viewBox="0 0 560 430" role="img" aria-label="高さのちがう3つのガラスの柱"><clipPath id="gc"><rect x="14" y="250" width="164" height="200" rx="26"/><rect x="198" y="140" width="164" height="310" rx="26"/><rect x="382" y="14" width="164" height="436" rx="26"/></clipPath><image href="glass.webp" width="560" height="510" y="-20" preserveAspectRatio="xMidYMid slice" clip-path="url(#gc)"/><g class="e"><rect x="15" y="251" width="162" height="200" rx="25"/><rect x="199" y="141" width="162" height="310" rx="25"/><rect x="383" y="15" width="162" height="436" rx="25"/></g></svg>`;
const pic = (k, c = "") => `<svg class="pic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PIC[k]}"/></svg>`;
const MARK = { good:"◎", ok:"◯", cond:"△", bad:"×", none:"？" };
const tiles = (a) => `<ul class="tiles">${a.map(([u, l, w]) => `<li class="tile ${l}">${pic(u)}<span>${SHORT[u]}</span><b><i aria-hidden="true">${MARK[l]}</i> ${w || LV[l]}</b></li>`).join("")}</ul>`;
const PN = { vram:"GPUの作業台", ram:"メモリ", ssd:"データ置き場", cores:"CPU" }, PS = { vram:"VRAM", ram:"RAM", ssd:"SSD", cores:"頭脳" };
/* マス目のメーター。満ちたマスの数で大きさが分かる */
const blocks = (k, v, need) => `<div class="blk" role="img" aria-label="${PART[k]} ${fmt(k, v)}">${STEPS[k].map(x => `<i class="${v != null && x <= v ? "on" : ""} ${need && x === need ? "need" : ""}"></i>`).join("")}</div>`;
const meter = (k, v, need, tail = "") => `<div class="meter">${pic(k)}<div><span class="sub">${PN[k]} <small>${PS[k]}</small></span><strong class="en">${v == null ? "？" : fmt(k, v).replace("専用GPUなし", "なし")}</strong>${blocks(k, v, need)}${tail}</div></div>`;
/* ---------- ホーム ---------- */
const VS = STEPS.vram;
/* つまみで動かすパーツと、そこに出す用途 */
const SL = { vram:{ n:"VRAM", at:2, u:["mine","biggame","photo","video","imgai","blender"] }, ram:{ n:"メモリ", at:1, u:["youtube","office","mine","video","imgai","blender"] }, ssd:{ n:"SSD", at:1, u:["net","photoorg","video","imgai","biggame","train"] }, cores:{ n:"CPU", at:1, u:["net","office","photo","video","blender","stream"] } };
let sk = "vram"; const sv = Object.fromEntries(Object.keys(SL).map(k => [k, SL[k].at]));
const num = (k, v) => k === "cores" ? v + "コア" : fmt(k, v);
const heroList = (k, v) => tiles(SL[k].u.map(u => { const q = USES[u][k]; return v >= q[1] ? [u, "good", "足りる"] : v >= q[0] ? [u, "cond", "少し不足"] : [u, "bad", "足りない"]; }));
const slider = () => { const st = STEPS[sk], v = st[sv[sk]]; return `<div class="seg" role="group" aria-label="動かすパーツ">${Object.keys(SL).map(k => `<button data-sk="${k}" aria-pressed="${k === sk}">${pic(k)}${SL[k].n}</button>`).join("")}</div>
  <label for="hv">${SL[sk].n}がこれだけあると？</label><div class="big en" id="hn">${num(sk, v)}</div>
  <input type="range" id="hv" min="0" max="${st.length-1}" value="${sv[sk]}" aria-valuetext="${num(sk, v)}">
  <div class="rl" aria-hidden="true">${st.map((x, i) => `<i style="left:${i/(st.length-1)*100}%"></i><b style="left:${i/(st.length-1)*100}%">${sk === "ssd" ? fmt(sk, x) : x}</b>`).join("")}</div><div id="hl">${heroList(sk, v)}</div>${sk === "cores" ? `<p class="small">コア数は目安です。速さは世代でも変わります。</p>` : ""}`; };

let di = 0;
/* 横にスライドするカード：1枚に1つの用途と、必要な数字 */
const DECK = USE_GROUPS.flatMap(g => g[1]), dv = {};
const VAR = { llm:["llm",["小さめ","中くらい","大きめ"]], imgai:["img",["定番","新しくて大きい"]], video:["video",["フルHD","4K"]] };
function card(u) {
  const va = VAR[u], q = va && QUESTIONS.find(x => x.id === va[0]), cur = va && (dv[u] || q.opts[0][0]), n = reqOf(u, va ? { [va[0]]:cur } : {}), top = k => USES[u].key.includes(k);
  return `<div class="ch">${pic(u)}<div><h3>${SHORT[u]}</h3><em class="bd">${USES[u].kind === G ? "目安" : "公式＋目安"}</em></div></div>${va ? `<div class="seg" role="group" aria-label="大きさ">${q.opts.slice(0, va[1].length).map((o, i) => `<button data-dv="${u}" data-v="${o[0]}" aria-pressed="${o[0] === cur}">${va[1][i]}</button>`).join("")}</div>` : ""}
  <div class="need">${["vram","ram","ssd","cores"].map(k => { const [a, b] = n[k]; return `<div class="nd">${pic(k)}<span>${SL[k].n}${top(k) && b ? `<em>大事</em>` : ""}</span><strong class="en">${b ? num(k, b) : "なくてOK"}</strong>${b ? `<div class="blk" aria-hidden="true">${STEPS[k].map(x => `<i class="${x <= a ? "on" : x <= b ? "mid" : ""}"></i>`).join("")}</div><small>最低 ${a ? num(k, a) : "なし"}</small>` : ""}</div>`; }).join("")}</div>
  ${USES[u].speed ? `<p class="small">GPUの速さも大事です</p>` : ""}<button class="btn add" data-add="${u}" aria-pressed="${S.uses.includes(u)}">${S.uses.includes(u) ? "選びました" : "これをやりたい"}</button>`;
}
const icons = gi => USE_GROUPS[gi][1].map(u => `<button data-to="${DECK.indexOf(u)}" aria-pressed="${DECK[di] === u}">${pic(u)}<span>${SHORT[u]}</span></button>`).join("");
const deck = () => `<div class="gj" id="dots">${USE_GROUPS.map((g, i) => `<button data-to="${DECK.indexOf(g[1][0])}" aria-pressed="${!i}">${g[0]}</button>`).join("")}</div><div class="ics" id="ics">${icons(0)}</div>
  <div class="deck" id="deck" tabindex="0" role="group" aria-label="用途ごとの必要な数字。横にスライドできます">${DECK.map(u => `<article class="card" id="c-${u}">${card(u)}</article>`).join("")}</div>
  <div class="row dn"><button class="btn" data-mv="-1" aria-label="前へ">◀</button><span id="dc" class="en">1 / ${DECK.length}</span><button class="btn" data-mv="1" aria-label="次へ">▶</button><a class="btn main" id="dgo" href="#check" data-first2 ${S.uses.length ? "" : "hidden"}>選んだ${S.uses.length}つで診断</a></div>
  <p class="small lg"><i class="on"></i>最低限　<i class="mid"></i>おすすめ</p>`;
/* 買う前のチェック */
const CHK = [["画面","デスクトップは、モニターが別売りのことが多い"],["キーボード・マウス","付いているか"],["Wi-Fi","デスクトップは、付いていないものもある"],["Office","WordやExcelが入っているか。別に買うと高い"],["保証","何年か。持ちこみか、引き取りか"],["つなぐ口","モニターの数や、SDカードに足りるか"],["返品","まちがえたときに返せるか"]];
const TM = `<p>製品名・ゲーム名・会社名・サービス名は、各社の商標または登録商標です。PCELEは各社とは関係がありません。</p>`;
const FOOT = `<div class="small foot">${TM}<p><a href="#about">このサイトについて</a>${SITE.contact ? `　<a href="${SITE.contact}" target="_blank" rel="noopener">まちがいを知らせる</a>` : ""}</p></div>`;
const checks = () => `<ul class="chk">${CHK.map(([n, t], i) => `<li><label><input type="checkbox" data-chk="${i}" ${S.chk.includes(i) ? "checked" : ""}><span><b>${n}</b><small>${t}</small></span></label></li>`).join("")}</ul>`;
/* 予算スライド */
const BV = [10,12,15,20,25,30,35,40,45,50,60,75,150,180,210];
let bi = 3, bForm = "";
const yen = n => (n / 10000).toFixed(1).replace(".0", "") + "万円";
const budUses = () => S.uses.length ? S.uses : ["youtube","office","illust","video","mine","imgai"];
const formOk = p => !bForm || (bForm === "デスクトップ" ? p.form === bForm : p.form !== "デスクトップ");
const gpuName = p => p.form === "Mac" ? "Mac内蔵のGPU" : p.nogpu ? "専用GPUなし" : p.gpu.replace("GeForce ","") + (p.form === "ノート" ? "（ノート用）" : "") + "・VRAM " + p.vram + "GB";
const SMAX = Math.max(...Object.values(SCORES.cuda));
const speed = p => p.form === "デスクトップ" && p.gpuId ? SCORES.cuda[p.gpuId] : null;
const shopCard = (p, tag, why, extra = "") => `<div class="shop"><p class="tagl">${tag}</p><div><h3>${p.name}</h3><strong class="en">${p.price.toLocaleString()}円</strong></div><p>${gpuName(p)}／メモリ ${p.ram}GB／SSD ${p.ssd === 512 ? "約500GB" : fmt("ssd", p.ssd)}</p>
  ${speed(p) ? `<div class="spd"><span>AIを動かす速さ <small>一番速いPCは${SMAX.toFixed(0)}</small></span><b class="en">${speed(p).toFixed(0)}</b><i><u style="width:${speed(p) / SMAX * 100}%"></u></i></div>` : ""}<p class="sub">${why}</p>${extra}
  <div class="row"><button class="btn" data-keep="${SHOP.indexOf(p)}">マイPCに登録</button><a class="btn txt" href="${SOURCES[p.src].url}" target="_blank" rel="noopener">値段の出典</a></div><p class="small">${p.date}の値段</p></div>`;
function budBody() {
  const us = budUses(), max = BV[bi] * 10000, fit = bestFor(max, us, S.ans, bForm), all = SHOP.filter(formOk);
  if (!fit) return `<p class="np">この予算の新品PCは、まだデータがありません。一番安いのは${yen(Math.min(...all.map(x => x.price)))}です。</p>`;
  const top = all.filter(x => x.price <= max && (x.form === "デスクトップ") === (fit.form === "デスクトップ")).sort((a, b) => b.price - a.price)[0], L = (u, p) => judge(u, p, S.ans).lv, R = (u, p) => RANK[L(u, p)];
  let o = shopCard(fit, "おすすめ", `この予算で買えるPCの中で、${S.uses.length ? "選んだこと" : "下の6つ"}が一番できるPCです。同じくらいできるなら、安いほうを出しています。`, tiles(us.map(u => [u, L(u, fit)])));
  if (top !== fit) {
    const ids = [...new Set([...us, ...Object.keys(USES)])], up = ids.filter(u => R(u, top) > R(u, fit)), down = us.filter(u => R(u, top) < R(u, fit)), a = speed(fit), b = speed(top);
    const names = x => x.slice(0, 4).map(u => SHORT[u]).join("・") + (x.length > 4 ? "など" : "");
    o += `<h3 class="more2">もっと高いPCにすると？</h3>` + shopCard(top, "予算の中で一番高いPC", `<b>おすすめより${yen(top.price - fit.price)}高いです。</b>${a && b && b / a >= 1.1 ? `AIを動かす速さは約${(b / a).toFixed(1)}倍。` : ""}${up.length ? `${names(up)}が、もっとやりやすくなります。` : "できることは、ほとんど変わりません。"}${down.length ? `${names(down)}は、おすすめのほうが向いています。` : ""}`);
  }
  else if (max - fit.price >= 30000) o += `<p class="np"><b>${yen(max - fit.price)}あまります。</b><br>このPCより高くて予算に入るPCは、まだデータがありません。あまったお金は、モニターや保証に使えます。</p>`;
  return o + `<p class="small">調べて登録したPC ${all.length}台の中から出しています。今の値段と在庫は、お店で確かめてください。モニターは別売りのことが多いです。</p>`;
}
const seg = (k, v, a) => `<div class="seg" role="group">${a.map(([x, n]) => `<button data-${k}="${x}" aria-pressed="${x === v}">${n}</button>`).join("")}</div>`;
const budget = () => `<div class="heroR bud"><h2><label for="bg">予算はいくら？</label></h2><div class="big en" id="bn">${BV[bi]}万円</div><input type="range" id="bg" min="0" max="${BV.length - 1}" value="${bi}" aria-valuetext="${BV[bi]}万円"><div class="rl" aria-hidden="true">${BV.map((x, i) => [0,3,5,9,11,12,14].includes(i) ? `<i style="left:${i/(BV.length-1)*100}%"></i><b style="left:${i/(BV.length-1)*100}%">${x}</b>` : "").join("")}</div>
  <div id="bs">${budSeg()}</div><div id="bb" class="stackv">${budBody()}</div></div>`;
const budSeg = () => seg("bf", bForm || "all", [["all","どちらでも"],["デスクトップ","デスクトップ"],["ノート","ノートPC"]]);
const toCard = i => { const el = $("#deck"); di = Math.max(0, Math.min(DECK.length - 1, i)); const c = el.children[di]; el.scrollTo({ left:c.offsetLeft - el.offsetLeft - (el.clientWidth - c.clientWidth) / 2, behavior:matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); };
function wireDeck() {
  const el = $("#deck"); if (!el) return; let f = 0;
  el.addEventListener("scroll", () => { if (f) return; f = requestAnimationFrame(() => { f = 0; const m = el.scrollLeft + el.clientWidth / 2, a = [...el.children].map(c => Math.abs(c.offsetLeft - el.offsetLeft + c.clientWidth / 2 - m)); let n = a.indexOf(Math.min(...a)); if (el.scrollLeft < 4) n = 0; else if (el.scrollLeft > el.scrollWidth - el.clientWidth - 4) n = a.length - 1;
    di = n; $("#dc").textContent = `${n+1} / ${DECK.length}`; const gi = USE_GROUPS.findIndex(g => g[1].includes(DECK[n])); $$("#dots button").forEach((b, i) => b.setAttribute("aria-pressed", i === gi)); const I = $("#ics"), mid = (o, b) => { o.scrollLeft = b.offsetLeft - o.offsetLeft - o.clientWidth / 2 + b.clientWidth / 2; }; mid($("#dots"), $("#dots").children[gi]); if (I.dataset.g !== String(gi)) { I.dataset.g = gi; I.innerHTML = icons(gi); } [...I.children].forEach(b => { const on = +b.dataset.to === n; b.setAttribute("aria-pressed", on); if (on) mid(I, b); }); }); }, { passive:true });
}
const views = {};
views.home = () => {
  const last = S.hist[0];
  const st = [["cloud","check","選ぶ"],["ram","parts","知る"],["coin","makers","メーカー"],["office","terms","学ぶ"]];
  return `<section class="hero"><div class="w in"><div class="stackv">${LOGO}<h1>「やってみたい」を、<br>最適な一台に。</h1><p class="en tag" lang="en">Your Ideas, Your PC.</p>
  <div class="row"><a class="btn main" href="#check" data-first>はじめる</a><a class="btn" href="#compare">PCをくらべる</a></div>
  ${last ? `<p><a href="#check" data-hist="0">前回の続き</a></p>` : ""}</div>${GLASS}</div></section>
  <section class="sec dk"><div class="w"><h2>何をするのに、どれくらい？</h2></div>${deck()}</section>
  <section class="try sec"><div class="w"><div class="heroR" id="sl">${slider()}</div></div></section>
  <section class="sec bdg"><div class="w">${budget()}</div></section>
  <section class="sec"><div class="w regi stackv">${trio}<h2>PCを登録して、くらべる</h2><p>何台でも登録できます。今のPCと気になるPCを、一度に4台まで並べられます。</p><div class="row"><a class="btn main" href="#mypc" ${S.pcs.length ? "" : "data-new"}>${S.pcs.length ? `マイPC（${S.pcs.length}台）` : "PCを登録する"}</a><a class="btn" href="#compare">くらべる</a></div></div></section>
  <section class="w sec"><div class="go">${st.map(([i, h, n]) => `<a href="#${h}">${pic(i)}<strong>${n}</strong><span class="small">${{ 選ぶ:"やりたいこと", 知る:"パーツの性能", メーカー:"会社のちがい", 学ぶ:"ことばの意味" }[n]}</span></a>`).join("")}</div>${FOOT}</section>`;
};

/* ---------- 診断 ---------- */
let step = 1;
const qs = () => QUESTIONS.filter(q => !q.when || q.when.some(u => S.uses.includes(u)));
views.check = () => `<div class="w sec stackv">${step === 1 ? `<h1>PCで何をしたい？</h1><p class="sub">いくつでも選べます</p>
  <button class="btn any" data-any>まだ決まっていない（ふだん使いで見る）</button>
  ${USE_GROUPS.map(([g, ids], gi) => `<details class="grp" ${gi < 3 || ids.some(u => S.uses.includes(u)) ? "open" : ""}><summary>${g}<span class="cnt">${ids.length}</span></summary><div class="tiles pickt">${ids.map(u => `<label class="chip"><input type="checkbox" data-use="${u}" ${S.uses.includes(u) ? "checked" : ""}><span>${pic(u)}${SHORT[u]}</span></label>`).join("")}</div></details>`).join("")}
  <div class="row stick"><button class="btn main" data-step="2" ${S.uses.length ? "" : "disabled"}>次へ</button><span class="sub" id="cnt">${S.uses.length ? S.uses.length + "つ選択中" : "1つ以上選んでください"}</span></div>`
  : step === 2 ? `<h1>もう少しだけ</h1><p class="sub">分からないときは、一番よくある使い方で計算します</p>
  ${qs().map(q => `<div class="grp"><h3>${q.q}</h3><div class="chips">${q.opts.map(o => `<label class="chip"><input type="radio" name="q-${q.id}" data-q="${q.id}" value="${o[0]}" ${(S.ans[q.id] || "u") === o[0] ? "checked" : ""}><span>${o[1]}</span></label>`).join("")}</div></div>`).join("")}
  <div class="row"><button class="btn main" data-step="3">結果を見る</button><button class="btn" data-step="1">用途を選び直す</button></div>` : result()}</div>`;

let sel = 1;
function pickTier(i, m) {
  const r = m.req, g = examples("gpu", r.vram[i]), c = examples("cpu", r.cores[i]);
  return `<div class="pillars" role="group" aria-label="3つの構成">${["最低限","おすすめ","余裕あり"].map((n, k) => `<button data-sel="${k}" aria-pressed="${k === i}"><i></i><span>${n}</span></button>`).join("")}</div>
  <div class="meters">${["vram","cores","ram","ssd"].map(k => meter(k, r[k][i], null, `<small class="ex">${k === "vram" ? (g.length ? "例：" + g.slice(0,2).map(x => x.p.name.replace(/GeForce |Radeon /,"")).join("／") : "専用GPUはいりません") : k === "cores" ? "例：" + c.map(x => x.p.name.replace("Core ","")).join("／") : ""}</small>`)).join("")}</div>`;
}
function tier(i, m) {
  const r = m.req, g = examples("gpu", r.vram[i]), c = examples("cpu", r.cores[i]);
  const psu = g.length ? Math.max(...g.map(x => x.p.psu)) : null, hot = c.some(x => x.p.watt >= 105);
  const bec = k => { const us = m.from[k][i]; return us.length ? `${us.slice(0,2).map(u => USES[u].name.replace(/（.*/,"")).join("、")}に合わせました。` : ""; };
  return `<div class="tier ${i === 1 ? "rec" : ""}"><h2>${["最低限","おすすめ","余裕あり"][i]}</h2><p class="sub">${["やりたいことが動く、現実的な構成です。","快適さと値段のバランスがよい構成です。","これからやることが増えても対応しやすい構成です。"][i]}</p><dl>
  <div><dt>GPU</dt><dd>${r.vram[i] ? `<b>VRAM ${r.vram[i]}GB以上</b><small>例：${g.map(x => `${x.p.name.replace("GeForce ","").replace("Radeon ","")} ${x.v}GB`).join("、") || "データなし"}</small><small>${bec("vram")}</small>` : `<b>専用GPUはなくてもよい</b><small>選んだ用途では、CPUの中のGPUで足ります。</small>`}</dd></div>
  <div><dt>CPU</dt><dd><b>${r.cores[i]}コア以上</b><small>例：${c.map(x => x.p.name).join("、")}</small></dd></div>
  <div><dt>メモリ</dt><dd><b>${r.ram[i]}GB</b><small>${bec("ram")}${i && S.ans.multi === "y" ? "同時に開くソフトが多い分も入れています。" : ""}</small></dd></div>
  <div><dt>SSD</dt><dd><b>${fmt("ssd", r.ssd[i])}</b></dd></div>
  <div><dt>電源</dt><dd>${psu ? `<b>${psu}W以上</b><small>上のGPUの例に、メーカーがすすめている容量です。</small>` : `<b>付属の電源で十分</b><small>完成品のPCを買う場合です。</small>`}</dd></div>
  <div><dt>冷却</dt><dd>${hot || (psu || 0) >= 750 ? "しっかりした空冷か水冷" : "標準的なもの"}<small>アプリの目安です。</small></dd></div></dl></div>`;
}
function result() {
  const m = mergeReq(S.uses, S.ans), keys = KEYS.filter(k => k !== "cores" && S.uses.some(u => USES[u].key.includes(k) && reqOf(u, S.ans)[k][1] > 0));
  const rest = KEYS.filter(k => !keys.includes(k)), mine = S.pcs.find(p => p.kind === "今") || S.pcs[0], long = S.ans.years === "l" || S.ans.years === "m";
  const restTxt = { cores:"CPUの上位モデル。コア数を満たしていれば、1つ下でも困りにくいです。", vram:"GPU。選んだ用途では、主役ではありません。", ram:"メモリ。", ssd:"SSDの容量。後から足せるPCなら、少なめで始められます。" };
  const imp = k => k === "cores" ? 1 : m.req[k][1] === 0 ? 0 : S.uses.some(u => USES[u].key.includes(k) && reqOf(u, S.ans)[k][1] > 0) ? 3 : k === "ssd" ? 1 : 2;
  return `<h1>あなたに合うPC</h1><div class="mine">${S.uses.map(u => `<span>${pic(u)}${SHORT[u]}</span>`).join("")}</div>
  <div id="tp">${pickTier(sel, m)}</div>${S.ans.years === "l" ? `<p class="sub">長く使うなら、おすすめ〜余裕ありが安心です。</p>` : ""}${S.ans.carry === "y" ? `<p class="sub">持ち歩くなら、ノートPCを選びます。GPUは、同じ名前でもノート用は性能がちがいます。</p>` : ""}
  <section class="sec">${budget()}</section>
  <section class="sec stackv"><h2>お金のかけどころ</h2><ul class="coins">${KEYS.map(k => [k, imp(k)]).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li>${pic(k)}<span>${PN[k]}</span><span class="cs" role="img" aria-label="大事さ ${n}／3">${[0,1,2].map(x => pic("coin", x < n ? "on" : "")).join("")}</span><small>${["なくてもよい","抑えてOK","ほどほど","けちらない"][n]}</small></li>`).join("")}</ul></section>
  ${mine ? `<section class="sec stackv"><h2>「${esc(mine.name)}」だと？</h2>${["vram","ram","ssd"].filter(k => m.req[k][1]).map(k => `<div><h3>${PN[k]}</h3>${ruler(k, [{ n:mine.name, v:valOf(mine, k) }], m.req[k])}</div>`).join("")}</section>` : ""}
  <section class="sec stackv"><h2>やりたいことが増えたら？</h2>${future(m)}</section>
  <section class="sec stackv"><h2>買う前のチェック</h2>${checks()}<a class="btn" href="#makers">メーカーのちがいを見る</a></section>
  <section class="sec"><details><summary>3つの構成をくわしく見る</summary><div><div class="tiers">${[0,1,2].map(i => tier(i, m)).join("")}</div></div></details>
  <details><summary>値段の参考</summary><div class="stackv"><p>合計金額は、データがないので出していません。</p><ul>${PRICES.map(p => `<li>${p.text}：<b>${p.yen}</b>（${p.date}時点）</li>`).join("")}</ul><p class="small">${srcLink("price")}　${oldPrice()}</p></div></details>
  <details><summary>理由と根拠</summary><div>${useDetails(S.uses)}</div></details></section>
  <div class="row"><a class="btn main" href="#mypc" data-new>気になるPCを貼って調べる</a><button class="btn" data-step="1">選び直す</button></div>`;
}
/* やりたいことが増えたとき、「おすすめ」の構成のままでどこまでできるか */
function future(m) {
  const pc = { cores:m.req.cores[1], ram:m.req.ram[1], vram:m.req.vram[1], ssd:m.req.ssd[1] };
  const a = Object.keys(USES).filter(u => !S.uses.includes(u) && !USES[u].speed).map(u => { const j = judge(u, pc, S.ans), l = [...j.low, ...j.under].filter(k => USES[u].key.includes(k) || j.low.includes(k))[0]; return [u, j.lv, ["good","ok"].includes(j.lv) || !l ? "" : `${PART[l]} ${fmt(l, j.req[l][1])}`]; }).sort((x, y) => RANK[y[1]] - RANK[x[1]]);
  return `<p class="sub">「おすすめ」を買った場合。△と×は、足すとよいもの。</p>${tiles(a)}`;
}
const oldPrice = () => (Date.now() - new Date(PRICES[0].date).getTime()) / 864e5 > 30 ? "30日以上前の値段です。今の値段を確かめてください。" : "値段は変わりやすいので、買う前に確かめてください。";
const useDetails = us => us.map(u => { const r = reqOf(u, S.ans); return `<details><summary>${USES[u].name}</summary><div class="stackv"><p>${USES[u].why}</p><div class="scroll"><table><tr><th></th><th>最低限</th><th>おすすめ</th><th>余裕あり</th></tr>${KEYS.filter(k => r[k][1]).map(k => `<tr><th>${k === "cores" ? "CPU" : PART[k]}</th>${r[k].map(v => `<td>${v ? fmt(k, v) : "なくてもよい"}</td>`).join("")}</tr>`).join("")}</table></div><p class="small">根拠：${USES[u].kind}。「余裕あり」はアプリの目安です。${(USES[u].src||[]).map(s => "<br>" + srcLink(s)).join("")}</p></div></details>`; }).join("");

/* ---------- マイPC ---------- */
let edit = null, got = false;
const numOpt = (k, v, extra = "") => { const s = k === "ram" ? [4,8,12,16,24,32,48,64,96,128] : k === "ssd" ? [128,256,512,1000,2000,4000,8000] : VS; const l = v !== "" && v != null && +v && !s.includes(+v) ? [...s, +v].sort((a, b) => a - b) : s; return `<option value="">分からない</option>${extra}` + l.map(x => `<option value="${x}" ${+v === x && v !== "" ? "selected" : ""}>${fmt(k, x)}</option>`).join(""); };
/* PCの入れ方：名前からAIに聞く／お店のページを貼る／自分のPCを調べる */
let way = "ai", aiName = "";
const askAI = n => `次のパソコンのスペックを、ネットで調べて教えてください。

製品名：${n}

・メーカーの公式ページか、お店の販売ページで確かめてください。
・分からない項目は「不明」と書いてください。推測で書かないでください。
・いくつも構成がある場合は、一番標準の構成にして、最後にそのことを書いてください。
・下の形のまま、文字だけで答えてください。

製品名：
形：（デスクトップ・ノート・Macのどれか）
CPU：
CPUコア数：
GPU：（専用GPUがなければ「なし」）
VRAM：
メモリ：
SSD：
電源：
価格：
調べたページ：（URL）`;
const pasteBox = (n, ph) => `<label class="f" for="ps">${n}</label><textarea id="ps" rows="5" placeholder="${ph}"></textarea><button type="button" class="btn main wide" data-read>性能を見る</button>`;
const wayBody = () => way === "ai" ? `<ol class="st3"><li><label class="f" for="an">PCの名前を入れる</label><input type="text" id="an" maxlength="100" value="${esc(aiName)}" placeholder="例：HP OMEN 16L"></li>
  <li><b>AIへの質問文をコピーして、AIに貼る</b><div class="row"><button type="button" class="btn" data-ask>質問文をコピー</button></div><div class="ais"><a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a><a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a></div></li>
  <li>${pasteBox("AIの答えを、まるごとここに貼る", "製品名：…&#10;CPU：…&#10;メモリ：…")}</li></ol><p class="small">AIの答えは、まちがうことがあります。買う前に、お店のページでも確かめてください。</p>`
  : way === "shop" ? pasteBox("お店のページの文字を、まるごと貼る", "例：Ryzen 7 9700X ／ RTX 5060 Ti 16GB ／ メモリ 32GB ／ SSD 1TB")
  : `<ol class="st3"><li><b>そのPCで「設定」を開く</b><span class="small">Windowsの場合です</span></li><li><b>「システム」→「バージョン情報」</b><span class="small">「デバイスの仕様」の「コピー」を押す</span></li><li>${pasteBox("ここに貼る", "プロセッサ …&#10;実装 RAM …")}</li></ol><p class="small">GPUが「？」になったら、そのPCでこのページを開いて、下のボタンを押してください。</p><button type="button" class="btn" data-auto>${pic("find")} このPCのGPUを読む</button>`;
const ways = () => `<div class="way" role="group" aria-label="入れ方">${[["ai","aichat","名前で調べる"],["shop","paste","お店のページ"],["mine","llm","自分のPC"]].map(([w, i, n]) => `<button type="button" data-way="${w}" aria-pressed="${w === way}">${pic(i)}${n}</button>`).join("")}</div><div class="paste" id="wb">${wayBody()}<p id="pe" role="alert"></p></div>`;
function form() {
  const p = edit, g = part(p.gpuId), vs = g && g.vram.length ? g.vram : null;
  return `<h1>${S.pcs.some(x => x.id === p.id) ? "PCを編集する" : "PCを調べる"}</h1>
${S.pcs.some(x => x.id === p.id) || got ? "" : ways()}
  ${got ? `<div class="meters">${["vram","cores","ram","ssd"].map(k => meter(k, valOf(p, k), null, `<small class="ex">${k === "vram" ? esc(p.gpu) : k === "cores" ? esc(p.cpu) : ""}</small>`)).join("")}</div><p class="sub">${["vram","cores","ram","ssd"].some(k => valOf(p, k) == null) ? "「？」は読みとれませんでした。下で足せます。" : "読みとれました。"}</p>
  <h3>${S.uses.length ? "やりたいこと" : "できること"}</h3>${tiles((S.uses.length ? S.uses : ["youtube","office","illust","photo","video","mine"]).map(u => [u, judge(u, p, S.ans).lv]))}<div class="row"><button class="btn main" form="pcf">保存する</button></div>` : ""}
  <details class="hand" ${S.pcs.some(x => x.id === p.id) || (got && ["vram","cores","ram","ssd"].some(k => valOf(p, k) == null)) ? "open" : ""}><summary>${got ? "確かめる・直す" : "自分で入れる"}</summary><div>
  <p class="only">入れるのは <b>GPU・メモリ・SSD・CPU</b> の4つだけ。分からない所は空でOKです。</p>
  <form id="pcf" class="form"><div class="full"><label class="f">どんなPC？</label><div class="chips" style="margin-top:8px">${["今","候補","前に検討","その他"].map(k => `<label class="chip"><input type="radio" name="kind" value="${k}" ${p.kind === k ? "checked" : ""}><span>${{ "今":"今使っているPC", "候補":"買おうか考えているPC" }[k] || k}</span></label>`).join("")}</div></div>
  <label class="f full">呼び名・製品名<small>あとで見分けるための名前です</small><input type="text" name="name" maxlength="60" value="${esc(p.name)}" placeholder="例：リビングのPC"></label>
  <div><label class="f" for="cpu">CPU<small>PC全体の処理を担当する頭脳</small></label><input type="text" id="cpu" name="cpu" autocomplete="off" value="${esc(p.cpu)}" placeholder="例：Ryzen 7 9700X"><div id="cpuH"></div></div>
  <div><label class="f" for="gpu">GPU<small>画像やAIの処理を担当</small></label><input type="text" id="gpu" name="gpu" autocomplete="off" value="${esc(p.gpu)}" placeholder="例：RTX 5060 Ti" ${p.nogpu ? "disabled" : ""}><div class="chips" style="margin-top:8px"><label class="chip"><input type="checkbox" name="nogpu" ${p.nogpu ? "checked" : ""}><span>専用GPUはない</span></label></div><div id="gpuH"></div></div>
  <label class="f">VRAM<small>GPU専用のメモリ。GPUの名前だけでは決まらない製品があります</small><select name="vram" ${p.nogpu ? "disabled" : ""}>${numOpt("vram", p.vram)}</select></label>
  <label class="f">メモリ<small>同時に作業できる量</small><select name="ram">${numOpt("ram", p.ram)}</select></label>
  <label class="f">SSD<small>データをしまう場所</small><select name="ssd">${numOpt("ssd", p.ssd)}</select></label>
  <details class="full more"><summary>もっと入れる（入れなくてもOK）</summary><div class="form">
  <label class="f">CPUのコア数<small>一覧にある製品なら自動で入ります</small><input type="number" name="cores" min="1" max="256" inputmode="numeric" value="${esc(p.cores)}"></label>
  <label class="f">値段（円）<input type="number" name="price" min="0" inputmode="numeric" value="${esc(p.price)}"></label>
  <label class="f">値段を見た日<input type="text" name="pdate" maxlength="20" value="${esc(p.pdate || today())}"></label>
  <label class="f">電源（W）<input type="number" name="psu" min="0" inputmode="numeric" value="${esc(p.psu)}"></label>
  <label class="f">デスクトップ？ノート？<select name="form">${["","デスクトップ","ノート","Mac"].map(x => `<option value="${x}" ${p.form === x ? "selected" : ""}>${x || "分からない"}</option>`).join("")}</select></label>
  <label class="f">OS<input type="text" name="os" maxlength="40" value="${esc(p.os)}" placeholder="例：Windows 11"></label>
  <label class="f">モンハンワイルズ公式ベンチマークの点数<small>持っていれば。重いゲームの判定に使います</small><input type="number" name="mh" min="0" inputmode="numeric" value="${esc(p.mh)}"></label>
  <label class="f full">メモ<input type="text" name="memo" maxlength="200" value="${esc(p.memo)}"></label></div></details>
  <div class="full row"><button class="btn main">保存する</button><button type="button" class="btn" data-cancel>やめる</button></div></form></div></details>`;
}
function hints(type) {
  const t = edit[type], r = findPart(type, t), box = $("#" + type + "H"); if (!box) return;
  if (type === "gpu" && edit.nogpu) { box.innerHTML = ""; return; }
  const cur = part(edit[type + "Id"]);
  box.innerHTML = cur ? `<p class="hit">一覧の「${esc(cur.name)}」として登録します</p>${type === "gpu" && cur.vram.length !== 1 ? `<p class="small">${cur.vram.length ? "容量がちがう製品があります。VRAMを選んでください。" : "VRAMの公式の数字をまだ確認していません。下で選んでください。"}</p>` : ""}${edit.form === "ノート" ? `<p class="small">ノートPC用は、同じ名前でも性能がちがいます。実測の点数は使いません。</p>` : ""}`
    : t ? (r.near.length ? `<p class="small" style="margin-top:8px">この中にありますか？</p><div class="near">${r.near.map(p => `<button type="button" data-pick="${p.id}">${esc(p.name)}</button>`).join("")}</div>` : "") + `<p class="small">一覧にない場合も、このまま登録できます。</p>` : "";
}
function setPart(type, p) {
  edit[type + "Id"] = p ? p.id : null; const f = $("#pcf");
  if (p && type === "cpu") { edit.cores = p.cores; f.cores.value = p.cores; }
  if (p && type === "gpu" ) { if (p.vram.length === 1) { edit.vram = p.vram[0]; f.vram.innerHTML = numOpt("vram", edit.vram); } else if (p.vram.length && !p.vram.includes(+edit.vram)) { edit.vram = ""; f.vram.value = ""; } }
  hints(type);
}
const newPc = () => ({ id:"pc" + Date.now() + Math.random().toString(36).slice(2,6), kind:S.pcs.some(p => p.kind === "今") ? "候補" : "今", name:"", cpu:"", gpu:"", cpuId:null, gpuId:null, nogpu:false, cores:"", vram:"", ram:"", ssd:"", price:"", psu:"", form:"", os:"", mh:"", memo:"" });
const spec = p => [p.cpu, p.nogpu ? "専用GPUなし" : p.gpu, p.ram && "メモリ" + p.ram + "GB", p.ssd && "SSD " + fmt("ssd", +p.ssd)].filter(Boolean).map(esc).join("、") || "スペック未入力";
function bits(p) { /* 組み合わせで気をつけること */
  const o = [], g = part(p.gpuId), v = valOf(p, "vram"), r = valOf(p, "ram"), c = part(p.cpuId);
  if (g && g.psu && valOf(p, "psu") && +p.psu < g.psu) o.push(`電源${p.psu}Wは、${g.name}にメーカーがすすめる${g.psu}Wより小さいです。買う前に、お店かメーカーに確認してください。`);
  if (v && r && r < v) o.push(`メモリ（${r}GB）がVRAM（${v}GB）より少ないです。AIや3Dでは、メモリが先に足りなくなることがあります。`);
  if (v >= 12 && r && r <= 16) o.push(`GPUは十分ですが、メモリが${r}GBです。開発や制作のソフトを一緒に開くなら、32GBへの増設を考えてもよさそうです。`);
  if (c && g && g.now && +c.date.slice(0,4) <= 2020) o.push(`GPUに対して、CPU（${c.name}、${c.date.slice(0,4)}年発売）が古めです。ゲームなどでは、GPUの力を出しきれない可能性があります。`);
  return o;
}
const trio = `<div class="trio" aria-hidden="true">${[0,1,2].map(i => `<span>${pic("llm")}${mark(i)}</span>`).join("")}<b>＋</b></div>`;
views.mypc = () => `<div class="w sec stackv">${edit ? form() : `<div class="row" style="justify-content:space-between"><h1>マイPC</h1><button class="btn main" data-new>追加</button></div>
  ${S.pcs.length ? "" : `${trio}<p>PCは何台でも登録できます。今のPCも、お店で見つけたPCも入れて、くらべてみましょう。</p>`}
  ${S.pcs.length === 1 ? `<p class="np">あと1台入れると、2台をくらべられます。何台でも登録できます。</p>` : S.pcs.length > 1 ? `<a class="btn wide" href="#compare">登録した${S.pcs.length}台をくらべる</a>` : ""}
  ${S.pcs.map(p => { const all = Object.keys(USES), us = S.uses.length ? S.uses : ["youtube","office","illust","photo","video","mine"], js = us.map(u => [u, judge(u, p, S.ans)]); const b = bits(p), t = p.form !== "ノート" && commonTest([p]);
    return `<section class="sec stackv"><div><h2>${esc(p.name)}</h2><p class="sub">${{ "今":"今使っているPC", "候補":"候補のPC" }[p.kind] || esc(p.kind)}</p></div>
    <div class="meters">${["vram","cores","ram","ssd"].map(k => meter(k, valOf(p, k), null, `<small class="ex">${k === "vram" ? esc(p.gpu) : k === "cores" ? esc(p.cpu) : ""}</small>`)).join("")}</div>
    <h3>${S.uses.length ? "やりたいこと" : "できること"}</h3>${tiles(js.map(([u, j]) => [u, j.lv]))}
    ${b.length || js.some(([, j]) => j.note || j.low.length || j.under.length) ? `<details><summary>気をつけること</summary><div><ul>${b.map(x => `<li>${x}</li>`).join("")}${js.filter(([, j]) => j.note || j.low.length || j.under.length).map(([u, j]) => `<li>${SHORT[u]}：${j.note} ${[...j.low, ...j.under].map(k => `${PART[k]}は${fmt(k, j.req[k][1])}がおすすめ。`).join("")}</li>`).join("")}</ul></div></details>` : ""}
    ${t ? `<details><summary>GPUの速さ（文章AI）</summary><div>${scoreRuler(t, [{ n:p.name, v:scoreOf(p, t) }])}</div></details>` : ""}
    <details><summary>ほかの用途も見る</summary><div>${tiles(all.filter(u => !us.includes(u)).map(u => [u, judge(u, p, S.ans).lv]))}</div></details>
    <div class="row"><button class="btn" data-edit="${esc(p.id)}">編集</button><button class="btn txt" data-copy="${esc(p.id)}">複製</button><button class="btn txt" data-del="${esc(p.id)}">削除</button></div></section>`; }).join("")}
  <section class="sec stackv"><h2>データを残す</h2><p>${canSave ? "この端末の中だけに保存しています。消えることがあるので、ときどきバックアップを。" : "このブラウザでは保存できません。閉じる前に、バックアップをコピーしてください。"}</p>
  <div class="row"><button class="btn" data-bk="copy">バックアップをコピー</button>${window.PREVIEW ? "" : `<button class="btn" data-bk="file">ファイルに保存</button>`}<button class="btn" data-bk="load">バックアップから戻す</button></div></section>`}</div>`;

/* ---------- くらべる ---------- */
let others = [];
views.compare = () => {
  if (S.pcs.length < 2) { const a = S.pcs[0], slot = (p, n, w, i) => p ? `<div class="slot on">${pic(i)}<b>${esc(p.name)}</b><span class="small">入っています</span></div>` : `<button class="slot" data-new="${w}">${pic(i)}<b>${n}</b><span class="small">＋ 入れる</span></button>`, cand = a && a.kind !== "今";
    return `<div class="w sec stackv"><h1>買い替えたら何が変わる？</h1><div class="slots">${slot(cand ? null : a, "今のPC", "mine", "llm")}<span aria-hidden="true">▶</span>${slot(cand ? a : null, "気になるPC", "ai", "find")}</div><p>PCは何台でも登録できて、一度に4台まで並べられます。</p><p class="sub">スペックが分からなくても大丈夫。PCの名前が分かれば調べられます。</p></div>`; }
  let [a, b] = S.pair.map(id => S.pcs.find(p => p.id === id));
  a = a || S.pcs.find(p => p.kind === "今" && p !== b) || S.pcs.find(p => p !== b); b = b && b !== a ? b : S.pcs.find(p => p.kind === "候補" && p !== a) || S.pcs.find(p => p !== a);
  S.pair = [a.id, b.id]; others = others.filter(id => id !== a.id && id !== b.id && S.pcs.some(p => p.id === id)).slice(0, 2);
  const list = [a, b, ...others.map(id => S.pcs.find(p => p.id === id))], us = S.uses, m = us.length ? mergeReq(us, S.ans) : null, c = change2(a, b, us);
  const t = list.some(p => p.form === "ノート") ? null : commonTest([a, b]), sel = (w, v) => `<select data-pair="${w}">${S.pcs.map(p => `<option value="${esc(p.id)}" ${p.id === v.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>`;
  const ul = (x, none) => x.length ? `<ul>${x.map(y => `<li>${esc(y.t || y)}</li>`).join("")}</ul>` : `<p class="sub">${none}</p>`;
  const price = valOf(b, "price"), bud = +S.budget || null;
  return `<div class="w sec stackv"><h1>買い替えたら何が変わる？</h1><div class="two" style="gap:16px"><label class="f">${mark(0)} 今のPC${sel(0, a)}</label><label class="f">${mark(1)} 候補のPC${sel(1, b)}</label></div>
  ${S.pcs.length > 2 ? `<div><p class="f">ほかのPCも並べる<small>あと2台まで。下の「ものさし」と「スペック表」に出ます</small></p><div class="chips">${S.pcs.filter(p => p !== a && p !== b).map(p => `<label class="chip"><input type="checkbox" data-other="${esc(p.id)}" ${others.includes(p.id) ? "checked" : ""}><span>${esc(p.name)}</span></label>`).join("")}</div></div>` : `<p class="small">PCは何台でも登録できて、一度に4台まで並べられます。<a href="#mypc" data-new>PCを追加する</a></p>`}
  <div class="verdict stackv"><h2>${c.verdict[0]}</h2><p>${c.verdict[1]}</p></div>
  ${us.length ? `<h3>やりたいこと</h3><ul class="tiles">${c.rows.map(r => `<li class="tile ${r.b.lv}">${pic(r.u)}<span>${SHORT[r.u]}</span><b><em class="${r.a.lv}">${MARK[r.a.lv]}</em> <span class="ar" aria-label="から">▶</span> <i>${MARK[r.b.lv]}</i></b><small>${LV[r.b.lv]}</small></li>`).join("")}</ul>` : ""}<p class="small"><a href="#check" data-step1>やりたいことを選ぶ</a>　◎快適　◯概ね快適　△条件次第　×厳しい　？評価できません</p>
  <div class="folds">${[["良くなること", c.better], ["新しくできること", c.fresh], ["変わらないこと", c.same], ["まだ弱いこと", [...c.worse, ...c.weak, ...bits(b)]]].map(([n, x]) => `<details><summary>${n}<span class="cnt">${x.length}</span></summary><div>${ul(x, n === "まだ弱いこと" && !us.length ? "やりたいことを選ぶと分かります。" : "ありません。")}</div></details>`).join("")}</div>
  <section class="sec stackv"><h2>ものさし</h2>${["vram","ram","ssd"].map(k => `<div><h3>${PN[k]} <small class="sub">${PS[k]}</small></h3>${ruler(k, list.map(p => ({ n:p.name, v:valOf(p, k) })), m && m.req[k])}</div>`).join("")}
  <div><h3>GPUの速さ <small class="sub">文章AI</small></h3>${t ? scoreRuler(t, list.map(p => ({ n:p.name, v:scoreOf(p, t) }))) : `<p class="sub">データなし</p>`}</div></section>
  <section class="sec"><details><summary>スペック表</summary><div class="stackv"><div class="scroll"><table><tr><th></th>${list.map((p, i) => `<th>${mark(i)} ${esc(p.name)}</th>`).join("")}</tr>
  ${[["CPU", p => esc(p.cpu) || "データなし"],["コア数", p => fmt("cores", valOf(p, "cores"))],["GPU", p => p.nogpu ? "専用GPUなし" : esc(p.gpu) || "データなし"],["VRAM", p => fmt("vram", valOf(p, "vram"))],["メモリ", p => fmt("ram", valOf(p, "ram"))],["SSD", p => fmt("ssd", valOf(p, "ssd"))],["GPUの電力", p => { const g = part(p.gpuId); return g && g.watt && p.form !== "ノート" ? g.watt + "W" : "データなし"; }],["値段", p => p.price ? (+p.price).toLocaleString() + "円<br><small>" + esc(p.pdate) + "</small>" : "データなし"],...us.map(u => [USES[u].name.replace(/（.*/,""), p => lv(judge(u, p, S.ans).lv)])].map(([n, f]) => `<tr><th>${n}</th>${list.map(p => `<td>${f(p)}</td>`).join("")}</tr>`).join("")}</table></div></div></details>
  <details><summary>予算に合っている？</summary><div class="stackv"><label class="f" style="max-width:320px">予算（円）<input type="number" id="bud" min="0" step="10000" inputmode="numeric" value="${esc(S.budget)}" placeholder="例：300000"></label>
  <p>${!price ? "候補のPCに値段を入れると、予算と比べられます。" : !bud ? `候補は${price.toLocaleString()}円です。予算を入れると比べられます。` : price <= bud ? `予算内です。${(bud - price).toLocaleString()}円の余りがあります。${c.weak.length ? "余りは、上の「まだ弱いこと」を補うのに使えます。" : ""}` : `予算を${(price - bud).toLocaleString()}円こえています。診断結果の「予算を抑えてよいところ」を下げられないか見てみてください。`}</p></div></details></section></div>`;
};
/* ノートPCが入るときは、デスクトップ用の実測を使わない */
const change2 = (a, b, us) => a.form === "ノート" || b.form === "ノート" ? change({ ...a, gpuId:null }, { ...b, gpuId:null }, us, S.ans) : change(a, b, us, S.ans);

/* ---------- 学ぶ ---------- */
let pt = "gpu", test = "vulkan", pick = null, word = "", mkr = "";
const tabs = cur => `<div class="tabs" role="group" aria-label="学ぶの中身">${[["terms","用語"],["parts","パーツを調べる"],["makers","メーカー"],["data","データの出典"]].map(([h, n]) => `<button data-go="${h}" aria-pressed="${h === cur}">${n}</button>`).join("")}</div>`;
const termBody = t => `<div class="stackv"><p>${t[2].endsWith("。") ? "たとえると、" + t[2] : t[2]}</p><p><b>少しくわしく</b><br>${t[3]}</p><p><b>PC選びでは</b><br>${t[4]}</p><div class="row">${t[5].map(term).join("")}</div></div>`;
views.terms = () => `<div class="w sec stackv"><h1>学ぶ</h1>${tabs("terms")}<div>${TERMS.map(t => `<details><summary>${t[0]}<span class="sub" style="font-weight:400;display:block">${t[1]}</span></summary><div>${termBody(t)}</div></details>`).join("")}</div></div>`;
views.parts = () => {
  const list = (pt === "cpu" ? CPUS : GPUS).filter(p => (!mkr || p.maker === mkr) && (!word || namesOf(p).some(n => n.includes(norm(word))))), p = part(pick);
  const mks2 = pt === "cpu" ? ["AMD","Intel"] : ["NVIDIA","AMD","Intel"], max = Math.max(...Object.values(SCORES[test]));
  const body = pt === "gpu" ? (() => { const on = list.filter(x => SCORES[test][x.id] != null).sort((a, b) => SCORES[test][b.id] - SCORES[test][a.id]), off = list.filter(x => SCORES[test][x.id] == null);
    return `<label class="f">どのテストで並べる？<select id="tst">${Object.entries(TESTS).map(([k, t]) => `<option value="${k}" ${k === test ? "selected" : ""}>${t.name}</option>`).join("")}</select></label><p class="small">数字は1秒に作れるトークン（言葉のかけら）の数です。ゲームや画像生成の速さではありません。${TESTS[test].note} ${srcLink(TESTS[test].src)}</p>
    <div>${on.map(x => `<button class="sb ${x.id === pick ? "on" : ""}" data-part="${x.id}"><span>${x.name}</span><span>${SCORES[test][x.id]}</span><i style="width:${SCORES[test][x.id] / max * 100}%"></i></button>`).join("")}</div>${off.length ? `<h3>このテストの点数がない製品</h3><div class="near">${off.map(x => `<button data-part="${x.id}">${x.name}</button>`).join("")}</div>` : ""}`; })()
    : `<p class="small">CPUの速さの点数は、アプリに入れてよいデータがまだ見つかっていません。仕様だけを新しい順に並べています。コア数やGHzだけでは、速さの順番は決まりません。</p><div>${[...list].sort((a, b) => b.date.localeCompare(a.date)).map(x => `<button class="sb ${x.id === pick ? "on" : ""}" data-part="${x.id}"><span>${x.name}<br><span class="small">${x.date.replace("-","年")}月発売</span></span><span class="small">${x.cores}コア<br>最大${x.ghz}GHz</span></button>`).join("")}</div>`;
  return `<div class="w sec stackv"><h1>学ぶ</h1>${tabs("parts")}<div class="chips">${[["gpu","GPU"],["cpu","CPU"]].map(([v, n]) => `<label class="chip"><input type="radio" name="pt" data-pt="${v}" ${pt === v ? "checked" : ""}><span>${n}</span></label>`).join("")}${mks2.map(m => `<label class="chip"><input type="checkbox" data-mk="${m}" ${mkr === m ? "checked" : ""}><span>${m}だけ</span></label>`).join("")}</div>
  <label class="f">製品名でさがす<input type="text" id="pw" value="${esc(word)}" placeholder="例：i7-14700K、5060 Ti" autocomplete="off"></label><div id="pl" class="stackv">${list.length ? body : "<p>見つかりませんでした。数字だけ（例：5070）でもさがせます。</p>"}</div></div>`;
};
function partDlg(p) {
  const n = { cpu:[["メーカー",p.maker],["コア・スレッド",`${p.cores}コア・${p.threads}スレッド`],["最大の速さ",p.ghz+"GHz"],["基準の電力",p.watt+"W"],["ソケット",p.socket||"データなし"],["発売",p.date]], gpu:[["メーカー",p.maker],["VRAM",p.vram?.length ? p.vram.map(v => v+"GB").join("／") : "未確認"],["消費電力",p.watt ? p.watt+"W" : "データなし"],["すすめられる電源",p.psu ? p.psu+"W以上" : "データなし"],...Object.keys(TESTS).map(t => [t === "vulkan" ? "AIの速さ（全メーカー共通）" : "AIの速さ（NVIDIAだけ）", SCORES[t][p.id] != null ? `${SCORES[t][p.id]} ${TESTS[t].unit}<small>${bandOf(t, SCORES[t][p.id])}（登録製品の中での目安）</small>` : "データなし"])] }[p.type];
  show(`<h2>${p.name}</h2><p class="small">デスクトップ用</p><dl>${n.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl><p class="small" style="margin-top:12px">仕様の出典：${srcLink(p.src)}</p><p style="margin-top:12px">ほかのサイトで見る：<br>${ext(p)}</p>`);
}
let mf = "all";
const MF = { all:["全部", () => true], y3:["3年保証がある", m => m.y3], t24:["電話が24時間", m => m.t24], st:["行ける店がある", m => m.st] };
const nd = x => x || `<span class="nodat">データなし</span>`;
const mkBody = () => { const a = MAKERS.filter(MF[mf][1]), G = { b:"注文を受けて組み立てる会社（BTO）", m:"大手のメーカー" };
  return `<div class="chips">${Object.keys(MF).map(k => `<button class="chipb" data-mf="${k}" aria-pressed="${k === mf}">${MF[k][0]}</button>`).join("")}</div>
  ${["b","m"].map(g => [g, a.filter(m => m.g === g)]).filter(x => x[1].length).map(([g, l]) => `<div><h2>${G[g]}</h2>${l.map(m => `<details><summary class="mkrow"><span><b>${m.name}</b><em>${m.p}</em><small>${m.who}に</small></span></summary><div class="stackv"><p>${m.d}</p>${m.brand ? `<p class="sub">シリーズ名：${m.brand}</p>` : ""}<div class="row"><a class="btn" href="${m.url}" target="_blank" rel="noopener">公式サイトを見る</a></div><p class="small">調べたページ：${[m.src, m.src2].filter(Boolean).map(x => `<a href="${x[0]}" target="_blank" rel="noopener">${x[1]}</a>`).join("、")}（${MAKERS_DATE}確認）</p></div></details>`).join("")}</div>`).join("")}
  <h2>保証と相談先の一覧</h2><p class="small">${a.length}社　表は横に動かせます</p><div class="scroll" tabindex="0" role="region" aria-label="メーカーの比較表"><table class="mkt"><thead><tr><th>メーカー</th><th>最初から付く保証</th><th>お金を足すと</th><th>電話で相談</th><th>行ける店</th></tr></thead><tbody>${a.map(m => `<tr><th scope="row">${m.name}</th><td class="${m.w === "3年" ? "hi" : ""}"><b>${m.w}</b>${m.wn ? `<small>${m.wn}</small>` : ""}</td><td>${nd(m.ext)}</td><td class="${m.t24 ? "hi" : ""}">${m.tel ? `<b>${m.tel}</b>` : nd("")}${m.teln ? `<small>${m.teln}</small>` : ""}</td><td>${nd(m.shop)}</td></tr>`).join("")}</tbody></table></div>`; };
views.makers = () => `<div class="w sec stackv"><h1>学ぶ</h1>${tabs("makers")}<p>同じ性能でも、得意なことや保証は会社でちがいます。</p><div id="mk" class="stackv">${mkBody()}</div><p class="small">並び順は、良い悪いの順ではありません。広告でもありません。「〜な人に」は、会社の特徴から考えた目安です。保証には条件があり、機種でも変わるので、買う前に公式サイトで確かめてください。</p></div>`;
views.about = () => `<div class="w sec stackv"><h1>このサイトについて</h1><p>PCELEは、やりたいことからPCを選ぶための、個人が作っている無料のサイトです。</p>
  <h2>診断の結果</h2><p>買うときの目安です。かならずその通りに動くと約束するものではありません。値段や性能は、買う前に公式サイトやお店で確かめてください。</p>
  <h2>入れた内容の行き先</h2><p>選んだことや登録したPCは、今使っているブラウザの中だけに保存します。作っている人には届きません。文字の表示に、Google Fontsを使っています。</p>
  <h2>広告とリンク</h2><p>広告やアフィリエイトは入れていません。外のサイトの内容については、それぞれのサイトで確かめてください。</p>
  <h2>製品名</h2>${TM}
  ${SITE.contact ? `<h2>まちがいを見つけたら</h2><p>値段や性能がちがっていたら教えてください。確かめて直します。</p><div class="row"><a class="btn" href="${SITE.contact}" target="_blank" rel="noopener">まちがいを知らせる</a></div>` : ""}<p class="small">データの更新日：${SITE.updated}</p></div>`;
views.data = () => { const e = checkData(); return `<div class="w sec stackv"><h1>学ぶ</h1>${tabs("data")}<p>このアプリは、分からないことを推測で埋めません。確かめられていない部分は「データなし」と表示します。</p>
  <h2>快適度の決め方</h2><ol><li>1つでも最低限に届かない：厳しい</li><li>大事なパーツの情報がない：評価できません</li><li>大事なパーツが、おすすめに届かない：条件次第</li><li>ほかのパーツだけが、おすすめに届かない：概ね快適</li><li>全部おすすめ以上：快適</li></ol><p>いくつも用途を選んだときは、パーツごとに一番高い条件を使います。総合点や「ボトルネック率」は出しません。</p>
  <h2>出典</h2><ul class="list">${Object.keys(SOURCES).map(k => `<li>${srcLink(k)}</li>`).join("")}</ul>
  ${FOOT}<h2>入っているデータ</h2><p>CPU ${CPUS.length}製品、GPU ${GPUS.length}製品、AIの速さの実測 ${Object.values(SCORES).reduce((n, s) => n + Object.keys(s).length, 0)}件、用途 ${Object.keys(USES).length}種類、用語 ${TERMS.length}個。</p><p>${e.length ? "データに直したい所があります：<br>" + e.map(esc).join("<br>") : "データの点検：問題は見つかりませんでした。"}</p></div>`; };

/* ---------- 共通 ---------- */
const show = h => { const d = $("#dlg"); d.innerHTML = h + `<p style="margin-top:18px"><button class="btn" data-close>閉じる</button></p>`; if (!d.open) d.showModal(); d.scrollTop = 0; };
const ICON = { home:"M4 11l8-7 8 7v9h-5v-6h-6v6H4z", check:"M5 12l4 4L19 6", mypc:"M3 5h18v11H3zM9 20h6M12 16v4", compare:"M4 7h13l-3-3M20 17H7l3 3", terms:"M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13" };
let cur = "";
function render(top) {
  const h = location.hash.slice(1), v = views[h] ? h : "home", tab = ["parts","data","makers","about"].includes(v) ? "terms" : v;
  $("#nav").innerHTML = `<a class="brand" href="#home" aria-label="PCELE ホーム">${LOGO}</a>` + [["home","ホーム"],["check","診断"],["mypc","マイPC"],["compare","くらべる"],["terms","学ぶ"]].map(([i, n]) => `<a href="#${i}" ${i === tab ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[i]}"/></svg>${n}</a>`).join("");
  $("#app").innerHTML = views[v](); if (edit && v === "mypc") { hints("cpu"); hints("gpu"); }
  if (v === "home") { di = 0; wireDeck(); }
  if (top || cur !== v) scrollTo(0, 0); cur = v;
}
const go = h => { if (location.hash === "#" + h) render(true); else location.hash = h; };
function confirmBox(msg, yes, fn) { show(`<h3>${msg}</h3><p style="margin-top:16px"><button class="btn main" id="yes">${yes}</button></p>`); $("#yes").onclick = () => { $("#dlg").close(); fn(); }; }
document.addEventListener("click", e => {
  const t = e.target.closest("button,a"); if (!t) { if (e.target.id === "dlg") e.target.close(); return; } const d = t.dataset;
  if ("close" in d) $("#dlg").close();
  else if (d.hist) { const h = S.hist[+d.hist]; S.uses = [...h.uses]; S.ans = { ...h.ans }; step = 3; save(); }
  else if ("step1" in d || "first" in d) step = 1;
  else if (d.step) { step = +d.step; if (step === 3) { const ids = qs().map(q => q.id); for (const k in S.ans) if (!ids.includes(k)) delete S.ans[k]; S.hist = [{ date:today(), uses:[...S.uses], ans:{ ...S.ans } }, ...S.hist.filter(h => h.uses.join() !== S.uses.join())].slice(0, 10); } save(); render(true); }
  else if ("new" in d) { e.preventDefault(); edit = newPc(); got = false; aiName = ""; way = d.new || "ai"; go("mypc"); }
  else if (d.way) { way = d.way; const o = document.createElement("div"); o.innerHTML = ways(); $(".way").replaceWith(o.children[0]); $("#wb").replaceWith(o.children[0]); $(`[data-way="${way}"]`).focus(); }
  else if ("ask" in d) { aiName = $("#an").value.trim(); if (!aiName) { $("#pe").textContent = "先に、PCの名前を入れてください。"; $("#an").focus(); } else { $("#pe").textContent = ""; const q = askAI(aiName), box = () => { show(`<h3>この文を全部コピーして、AIに貼ってください</h3><textarea rows="9" readonly></textarea>`); const x = $("#dlg textarea"); x.value = q; x.select(); }; try { navigator.clipboard.writeText(q).then(() => toast("コピーしました。AIに貼って送ってください"), box); } catch { box(); } } }
  else if (d.sk) { sk = d.sk; $("#sl").innerHTML = slider(); $(`[data-sk="${sk}"]`).focus(); }
  else if (d.bf) { bForm = d.bf === "all" ? "" : d.bf; $("#bs").innerHTML = budSeg(); $("#bb").innerHTML = budBody(); $(`[data-bf="${d.bf}"]`).focus(); }
  else if (d.mf) { mf = d.mf; $("#mk").innerHTML = mkBody(); $(`[data-mf="${mf}"]`).focus(); }
  else if (d.keep) { const p = SHOP[+d.keep]; if (S.pcs.some(x => x.name === p.name)) toast("もう登録しています"); else { const { src, date, ...o } = p; S.pcs.push({ ...newPc(), ...o, kind:"候補", gpuId:p.form === "デスクトップ" ? p.gpuId || null : null, cpuId:p.cpuId || null, pdate:date }); save(); toast(S.pcs.length < 2 ? "登録しました。もう1台入れると、くらべられます" : "登録しました。「くらべる」で並べられます"); } }
  else if ("any" in d) { S.uses = ["youtube","sns","net","office"]; step = 2; save(); render(true); }
  else if (d.to) toCard(+d.to);
  else if (d.mv) toCard(di + +d.mv);
  else if (d.dv) { dv[d.dv] = d.v; $("#c-" + d.dv).innerHTML = card(d.dv); $(`[data-dv="${d.dv}"][data-v="${d.v}"]`).focus(); }
  else if (d.add) { const u = d.add, on = !S.uses.includes(u); S.uses = on ? [...S.uses, u] : S.uses.filter(x => x !== u); if (on && VAR[u]) S.ans[VAR[u][0]] = dv[u] || QUESTIONS.find(x => x.id === VAR[u][0]).opts[0][0]; save(); t.textContent = on ? "選びました" : "これをやりたい"; t.setAttribute("aria-pressed", on); const g = $("#dgo"); g.hidden = !S.uses.length; if ($("#bb")) $("#bb").innerHTML = budBody(); g.textContent = "選んだ" + S.uses.length + "つで診断"; }
  else if ("first2" in d) step = 2;
  else if (d.sel) { sel = +d.sel; $("#tp").innerHTML = pickTier(sel, mergeReq(S.uses, S.ans)); $(`[data-sel="${sel}"]`).focus(); }
  else if ("read" in d || "auto" in d) {
    let o = null, msg = "";
    if ("auto" in d) { try { const g = document.createElement("canvas").getContext("webgl"), x = g.getExtension("WEBGL_debug_renderer_info"); o = readGpuName(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch {} msg = /Android|iPhone|iPad/i.test(navigator.userAgent) ? "スマホでは読めません。調べたいPCで、このページを開いてください。" : "GPUの名前を読めませんでした。文字を貼るか、自分で入れてください。"; if (o) o.kind = "今"; }
    else { const v = $("#ps").value.trim(); o = readSpec(v); o.kind = way === "mine" ? "今" : "候補"; if (way === "ai" && !o.name && aiName) o.name = aiName; if (!["cpu","gpu","ram","ssd","nogpu"].some(k => o[k])) { o = null; msg = v ? `スペックが見つかりません。PCの名前だけなら、「名前で調べる」でAIに聞けます。` : "文字を貼ってから押してください。"; } }
    if (!o) $("#pe").innerHTML = msg; else { Object.assign(edit, o); if (o.price) edit.pdate = today(); got = true; render(true); }
  }
  else if (d.edit) { got = false; edit = { ...newPc(), ...S.pcs.find(p => p.id === d.edit) }; render(true); }
  else if (d.copy) { const p = S.pcs.find(p => p.id === d.copy); edit = { ...newPc(), ...p, id:newPc().id, name:p.name + "のコピー", kind:"候補" }; got = true; render(true); }
  else if (d.del) confirmBox(`「${esc(S.pcs.find(p => p.id === d.del).name)}」を削除しますか？元には戻せません。`, "削除する", () => { S.pcs = S.pcs.filter(p => p.id !== d.del); save(); render(); toast("削除しました"); });
  else if ("cancel" in d) { edit = null; render(true); }
  else if (d.pick) { const p = part(d.pick); edit[p.type] = p.name; $("#" + p.type).value = p.name; setPart(p.type, p); }
  else if (d.go) go(d.go);
  else if (d.part) { pick = d.part; $$(".sb").forEach(b => b.classList.toggle("on", b.dataset.part === pick)); partDlg(part(pick)); }
  else if (d.term) { const x = TERMS.find(x => x[0] === d.term); show(`<h2>${x[0]}</h2><p style="margin:8px 0 16px">${x[1]}</p>${termBody(x)}`); }
  else if (d.bk) backup(d.bk);
});
const pack = () => JSON.stringify({ app:"pcmonosashi", v:1, data:S });
function backup(k) {
  if (k === "file") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([pack()], { type:"application/json" })); a.download = `pcele-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast("ファイルに保存しました"); }
  else if (k === "copy") { const box = () => { show(`<h3>この文字を全部コピーして、メモ帳などに残してください</h3><textarea rows="6" readonly></textarea>`); const x = $("#dlg textarea"); x.value = pack(); x.select(); }; try { navigator.clipboard.writeText(pack()).then(() => toast("コピーしました。メモ帳などに貼って残してください"), box); } catch { box(); } }
  else { show(`<h3>バックアップから戻す</h3><p class="sub">今の登録内容は、バックアップの内容に置きかわります。</p><textarea id="bt" rows="5" aria-label="バックアップの文字" placeholder="コピーした文字を貼りつけ"></textarea><label class="f" style="margin-top:14px">またはファイルを選ぶ<input type="file" id="bf" accept=".json,application/json"></label><p id="be" role="alert" style="color:var(--bad)"></p><p style="margin-top:14px"><button class="btn main" id="bgo">この内容に戻す</button></p>`);
    $("#bf").onchange = async ev => { const f = ev.target.files[0]; if (f) $("#bt").value = await f.text(); };
    $("#bgo").onclick = () => { try { const o = JSON.parse($("#bt").value); if (o.app !== "pcmonosashi") throw 0; S = clean(o.data); save(); $("#dlg").close(); edit = null; render(true); toast("戻しました"); } catch { $("#be").textContent = "読みこめませんでした。このアプリのバックアップを、最初から最後まで貼ってください。"; } }; }
}
document.addEventListener("input", e => {
  const t = e.target, d = t.dataset;
  if (t.id === "hv") { sv[sk] = +t.value; const v = STEPS[sk][+t.value]; $("#hn").textContent = num(sk, v); $("#hl").innerHTML = heroList(sk, v); t.setAttribute("aria-valuetext", num(sk, v)); }
  else if (t.id === "bg") { bi = +t.value; const v = BV[bi] + "万円"; $("#bn").textContent = v; t.setAttribute("aria-valuetext", v); $("#bb").innerHTML = budBody(); S.budget = String(BV[bi] * 10000); save(); }
  else if (t.id === "cpu" || t.id === "gpu") { edit[t.id] = t.value; const f = findPart(t.id, t.value).exact; if (f || edit[t.id + "Id"]) setPart(t.id, f); else hints(t.id); }
  else if (t.id === "an") aiName = t.value;
  else if (t.id === "pw") { word = t.value; const x = document.createElement("div"); x.innerHTML = views.parts(); $("#pl").replaceWith($("#pl", x)); }
});
document.addEventListener("change", e => {
  const t = e.target, d = t.dataset;
  if (d.chk) { const i = +d.chk; S.chk = t.checked ? [...S.chk, i] : S.chk.filter(x => x !== i); save(); }
  else if (d.use) { S.uses = t.checked ? [...S.uses, d.use] : S.uses.filter(u => u !== d.use); save(); $("[data-step='2']").disabled = !S.uses.length; $("#cnt").textContent = S.uses.length ? S.uses.length + "つ選択中" : "1つ以上選んでください"; }
  else if (d.q) { S.ans[d.q] = t.value; save(); }
  else if (d.pair) { const i = +d.pair; if (S.pair[1-i] === t.value) S.pair[1-i] = S.pair[i]; S.pair[i] = t.value; save(); render(); }
  else if (d.other) { others = t.checked ? [...others, d.other].slice(-2) : others.filter(x => x !== d.other); const y = scrollY; render(); scrollTo(0, y); }
  else if (t.id === "bud") { S.budget = t.value; save(); const y = scrollY; render(); scrollTo(0, y); }
  else if (t.id === "tst") { test = t.value; render(); }
  else if (d.pt) { pt = d.pt; mkr = ""; pick = null; render(); }
  else if (d.mk) { mkr = t.checked ? d.mk : ""; render(); }
  else if (t.name === "nogpu" && edit) { edit.nogpu = t.checked; const f = $("#pcf"); f.gpu.disabled = f.vram.disabled = t.checked; hints("gpu"); }
  else if (t.name === "form" && edit) { edit.form = t.value; hints("cpu"); hints("gpu"); }
  else if (t.name === "vram" && edit) edit.vram = t.value;
});
document.addEventListener("submit", e => {
  e.preventDefault(); if (e.target.id !== "pcf") return; const f = e.target;
  for (const k of ["cpu","gpu","cores","vram","ram","ssd","price","pdate","psu","form","os","mh","memo"]) edit[k] = f.elements[k].value.trim();
  edit.kind = f.elements.kind.value || "その他"; edit.nogpu = f.elements.nogpu.checked; edit.name = f.elements.name.value.trim() || (edit.kind === "今" ? "今のPC" : "PC " + (S.pcs.length + 1));
  if (edit.nogpu) { edit.vram = 0; edit.gpu = ""; edit.gpuId = null; }
  const i = S.pcs.findIndex(p => p.id === edit.id); if (i < 0) S.pcs.push(edit); else S.pcs[i] = edit;
  edit = null; save(); render(true); toast(canSave ? "保存しました" : "このブラウザでは保存できません。バックアップをコピーしてください");
});
addEventListener("hashchange", () => { if (location.hash !== "#mypc") edit = null; render(); });
render();
}
