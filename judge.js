/* 診断の計算だけをまとめたファイル。画面の部品は入れません。 */
const STEPS = { ram:[8,16,32,64,128], vram:[4,6,8,12,16,24,32], ssd:[256,512,1000,2000,4000], cores:[4,6,8,12,16,24] };
const PART = { cores:"CPUのコア数", ram:"メモリ", vram:"VRAM", ssd:"SSD" };
const KEYS = ["cores","ram","vram","ssd"];
const LV = { good:"快適", ok:"概ね快適", cond:"条件次第", bad:"厳しい", none:"評価できません" };
const RANK = { none:-1, bad:0, cond:1, ok:2, good:3 };
const part = id => CPUS.find(p => p.id === id) || GPUS.find(p => p.id === id) || null;
const fmt = (k, v) => v == null ? "データなし" : k === "ssd" ? (v >= 1000 ? (v/1000) + "TB" : v + "GB") : k === "cores" ? v + "コア" : k === "vram" && v === 0 ? "専用GPUなし" : v + "GB";

/* 書き方のちがいをそろえる。「14700」と「14700K」は別のまま残る */
const norm = s => String(s||"").normalize("NFKC").toLowerCase().replace(/\(.*?\)|nvidia|geforce|amd|radeon|intel|プロセッサー?|processor|™|®|\d+gb/g,"").replace(/\bsuper\b/g,"s").replace(/[\s\-_]/g,"").replace(/^core(?=i\d|ultra)/,"");
const namesOf = p => [p.name, ...p.alias, p.type === "cpu" ? p.name.replace(/^(Ryzen|Core Ultra) \d /,"").replace(/^Core i\d-/,"") : p.name.replace(/^.*?(RTX|GTX|RX|Arc) /,"")].map(norm);
function findPart(type, text) {
  const list = type === "cpu" ? CPUS : GPUS, n = norm(text);
  if (!n) return { exact:null, near:[] };
  const exact = list.find(p => namesOf(p).includes(n)) || null;
  return { exact, near: list.filter(p => p !== exact && namesOf(p).some(a => a.includes(n) || (n.length > 3 && n.includes(a)))).slice(0, 8) };
}

/* 用途の条件。質問の答えで変わる */
function reqOf(useId, ans = {}) {
  const u = USES[useId], r = { cores:[...u.cores], ram:[...u.ram], vram:[...u.vram], ssd:[...u.ssd] };
  for (const q of QUESTIONS) {
    const o = q.opts.find(o => o[0] === ans[q.id]);
    if (o && o[2] && o[2][useId]) Object.assign(r, o[2][useId]);
  }
  /* 同時にたくさん開く人は、32GBまでの範囲でメモリを1段上げる */
  if (ans.multi === "y") r.ram = r.ram.map((v, i) => i && v < 32 ? STEPS.ram[STEPS.ram.indexOf(v) + 1] : v);
  return r;
}
/* いくつも選んだときは、パーツごとに一番高い条件をとる（足し算はしない） */
function mergeReq(uses, ans = {}) {
  const r = {}, from = {};
  for (const k of KEYS) {
    r[k] = [0,1,2].map(i => Math.max(...uses.map(u => reqOf(u, ans)[k][i])));
    from[k] = [0,1,2].map(i => uses.filter(u => reqOf(u, ans)[k][i] === r[k][i] && r[k][i] > 0));
  }
  return { req:r, from };
}
const valOf = (pc, k) => { const v = pc[k]; return v === "" || v === undefined || v === null || Number.isNaN(+v) ? null : +v; };

/* 1つの用途に、このPCがどれくらい合うか */
function judge(useId, pc, ans = {}) {
  const u = USES[useId], r = reqOf(useId, ans), low = [], under = [], miss = [];
  for (const k of KEYS) {
    const v = valOf(pc, k), [a, b] = r[k];
    if (b === 0) continue;
    if (v == null) { miss.push(k); continue; }
    if (v < a && !(k === "vram" && v === 0 && u.igpu)) low.push(k);
    else if (v < b) under.push(k);
  }
  const keyMiss = miss.filter(k => u.key.includes(k)), keyUnder = under.filter(k => u.key.includes(k));
  let lv, note = "";
  if (pc.form === "Mac" && (USES[useId].speed || keyMiss.includes("vram"))) { lv = "none"; note = "Macは、GPUとメモリを共有するしくみです。この方法では判定できません。"; }
  else if (low.length) lv = "bad";
  else if (keyMiss.length) { lv = "none"; note = keyMiss.map(k => PART[k]).join("と") + "を入れると分かります。"; }
  else if (u.speed) {
    const s = valOf(pc, "mh");
    if (s == null && pc.form !== "ノート" && FAST.includes(pc.gpuId)) { lv = keyUnder.length ? "cond" : "ok"; note = "公式おすすめのGPUより新しい世代なので、推定です（フルHD・フレーム生成あり）。"; }
    else if (s == null) { lv = "none"; note = "容量は条件を満たしていますが、ゲームの速さのデータがありません。公式ベンチマークの点数を入れると分かります。"; }
    else { lv = s >= 13000 ? "good" : s >= 10250 ? "ok" : s >= 7000 ? "cond" : "bad"; note = "モンハンワイルズの公式ベンチマーク " + s.toLocaleString() + "点での判定です。"; }
  }
  else if (keyUnder.length) lv = "cond";
  else if (under.length) lv = "ok";
  else lv = "good";
  return { lv, low, under, miss, note, req:r };
}

/* 3段階それぞれに合う製品の例。今の世代から、条件を満たす中で小さいものを選ぶ */
function examples(type, need) {
  if (type === "gpu") {
    if (!need) return [];
    const c = GPUS.filter(g => g.now).flatMap(g => g.vram.filter(v => v >= need).map(v => ({ p:g, v })));
    const m = Math.min(...c.map(x => x.v));
    return c.filter(x => x.v === m).sort((a, b) => a.p.psu - b.p.psu).slice(0, 4);
  }
  const out = [];
  for (const mk of ["AMD","Intel"]) {
    const c = CPUS.filter(x => x.now && x.maker === mk && x.cores >= need).sort((a, b) => a.cores - b.cores || a.watt - b.watt);
    if (c[0]) out.push({ p:c[0] });
  }
  return out;
}

/* 性能テストの点数。2台を比べるときは、両方に点数があるテストだけを使う */
const scoreOf = (pc, test) => pc.gpuId ? SCORES[test][pc.gpuId] ?? null : null;
const commonTest = pcs => ["vulkan","cuda"].find(t => pcs.every(p => scoreOf(p, t) != null)) || null;
/* 登録した製品を低い順に4等分した目安 */
function bandOf(test, v) {
  const s = Object.values(SCORES[test]).sort((a, b) => a - b), i = s.filter(x => x < v).length / s.length;
  return ["エントリー","ミドル","ハイミドル","ハイエンド"][Math.min(3, Math.floor(i * 4))];
}

/* 買い替えたら何が変わる？ */
function change(now, next, uses, ans = {}) {
  const better = [], same = [], fresh = [], weak = [], worse = [];
  const cost = { ram:"ブラウザや制作ソフトを、一緒に開いても余裕が生まれます。", ssd:"写真・動画・AIモデルを、消さずに残しておきやすくなります。", vram:"大きめの画像やAIモデルを、GPUの中に広げやすくなります。" };
  const up = [];
  for (const k of ["vram","ram","ssd"]) {
    const a = valOf(now, k), b = valOf(next, k);
    if (a == null || b == null) { same.push(`${PART[k]}は、片方のデータがないので比べられません。`); continue; }
    if (b > a) { better.push({ k, t:`${PART[k]}が${fmt(k,a)}から${fmt(k,b)}に増えます。${cost[k]}` }); up.push({ k, r:b / Math.max(a, k === "vram" ? 2 : 1) }); }
    else if (b < a) worse.push(`${PART[k]}は${fmt(k,a)}から${fmt(k,b)}に減ります。`);
    else same.push(`${PART[k]}は${fmt(k,a)}のままです。`);
  }
  const t = commonTest([now, next]);
  if (t) {
    const a = scoreOf(now, t), b = scoreOf(next, t), u = TESTS[t];
    if (b > a * 1.1) { better.push({ k:"score", t:`自分のPCで文章AIを動かす速さの実測は、${a}から${b}${u.unit}に上がっています。` }); }
    else if (b < a * 0.9) worse.push(`自分のPCで文章AIを動かす速さの実測は、${a}から${b}${u.unit}に下がっています。`);
    else same.push(`自分のPCで文章AIを動かす速さの実測は、ほぼ同じです（${a}と${b}${u.unit}）。`);
  }
  const bothCpu = now.cpuId && next.cpuId;
  if (bothCpu && now.cpuId === next.cpuId) same.push("CPUは同じです。");
  else same.push("CPUの速さは、使ってよい比較データがないため判定していません。コア数だけでは決められません。");
  if (["cloud","agent","aichat"].some(u => uses.includes(u))) same.push("ClaudeなどネットのAIが答える速さは、PCを替えてもほぼ変わりません。");
  let gained = 0, capOnly = true;
  const rows = uses.map(u => {
    const a = judge(u, now, ans), b = judge(u, next, ans);
    if (a.lv !== "none" && b.lv !== "none") {
      if (a.lv === "bad" && RANK[b.lv] >= 1) fresh.push(`${USES[u].name}が「厳しい」から「${LV[b.lv]}」になります。`);
      else if (RANK[b.lv] > RANK[a.lv]) better.push({ k:"use", t:`${USES[u].name}が「${LV[a.lv]}」から「${LV[b.lv]}」に上がります。` });
      if (RANK[b.lv] > RANK[a.lv]) { gained++; if ([...a.low, ...a.under].some(k => k === "vram" || k === "cores") || USES[u].speed) capOnly = false; }
      if (RANK[b.lv] < RANK[a.lv]) worse.push(`${USES[u].name}が「${LV[a.lv]}」から「${LV[b.lv]}」に下がります。`);
    }
    const lack = [...b.low, ...b.under];
    if (lack.length) weak.push(`${USES[u].name}：${lack.map(k => `${PART[k]}（${fmt(k, valOf(next, k))}／おすすめ${fmt(k, b.req[k][1])}）`).join("、")}が、おすすめに届きません。`);
    return { u, a, b };
  });
  const known = rows.filter(r => r.a.lv !== "none" && r.b.lv !== "none").length;
  let verdict;
  if (!uses.length) verdict = ["用途を選ぶと判定できます","やりたいことによって、買い替える意味は大きく変わります。"];
  else if (!known) verdict = ["材料が足りず、判定できません","CPU・GPU・メモリなどを入れると判定できます。"];
  else if (worse.length && !gained) verdict = ["買い替えはおすすめしにくいです","良くなる用途がなく、下がる部分があります。"];
  else if (gained && capOnly) verdict = ["パーツの増設で足りるかもしれません","良くなる理由が、メモリかSSDの容量だけです。今のPCに増設できるなら、そのほうが安く済む可能性があります。"];
  else if (gained) verdict = ["買い替える意味があります",`選んだ用途のうち、${gained}つで快適度が上がります。`];
  else if (rows.every(r => r.a.lv === "good" || r.a.lv === "none")) verdict = ["今は急がなくてよさそうです","判定できた用途は、今のPCでもう「快適」です。"];
  else verdict = ["快適度は変わりません","数字は変わっても、選んだ用途の判定は同じです。足りない部分が増える候補を探すのがおすすめです。"];
  up.sort((a, b) => b.r - a.r);
  return { better, same, fresh, weak, worse, rows, verdict, most: up[0] ? `${PART[up[0].k]}（${fmt(up[0].k, valOf(now, up[0].k))} → ${fmt(up[0].k, valOf(next, up[0].k))}）` : null };
}

/* 予算の中で、選んだ用途が一番快適になる1台。同じなら安いほう */
function bestFor(yen, uses, ans = {}, form = "") {
  const okForm = p => !form || (form === "デスクトップ" ? p.form === form : p.form !== "デスクトップ");
  const score = p => uses.reduce((n, u) => n + RANK[judge(u, p, ans).lv], 0);
  return SHOP.filter(p => p.price <= yen && okForm(p)).map(p => ({ p, s:score(p) })).sort((a, b) => b.s - a.s || a.p.price - b.p.price)[0]?.p || null;
}
/* データの書きまちがいを探す */
function checkData() {
  const e = [], ids = new Set();
  for (const p of [...CPUS, ...GPUS]) {
    if (ids.has(p.id)) e.push(`製品IDが重なっています：${p.id}`); ids.add(p.id);
    if (p.src && !SOURCES[p.src]) e.push(`出典が見つかりません：${p.name}`);
    for (const n of namesOf(p)) { const o = [...CPUS, ...GPUS].find(q => q !== p && q.type === p.type && namesOf(q).includes(n)); if (o) e.push(`名前が重なっています：${p.name} と ${o.name}`); }
  }
  for (const t in SCORES) for (const id in SCORES[t]) if (!ids.has(id)) e.push(`点数の製品がありません：${id}`);
  const inc = (n, a) => { for (const k in a) if (KEYS.includes(k) && !(a[k][0] <= a[k][1] && a[k][1] <= a[k][2])) e.push(`条件の順番が逆です：${n}の${PART[k]}`); };
  for (const u in USES) { inc(USES[u].name, USES[u]); (USES[u].src||[]).forEach(s => SOURCES[s] || e.push(`出典が見つかりません：${USES[u].name}`)); }
  for (const q of QUESTIONS) for (const o of q.opts) if (o[2]) for (const u in o[2]) inc(USES[u].name, { ...USES[u], ...o[2][u] });
  for (const u in USES) { if (!SHORT[u] || !PIC[u]) e.push(`絵か短い名前がありません：${USES[u].name}`); if (!USE_GROUPS.some(g => g[1].includes(u))) e.push(`分類がありません：${USES[u].name}`); }
  for (const g of USE_GROUPS) for (const u of g[1]) if (!USES[u]) e.push(`用途がありません：${u}`);
  for (const p of SHOP) if (!SOURCES[p.src] || (p.gpuId && !part(p.gpuId)) || (p.cpuId && !part(p.cpuId))) e.push(`お店のPCのデータを確かめてください：${p.name}`);
  for (const id of FAST) if (!ids.has(id)) e.push(`製品がありません：${id}`);
  const names = TERMS.map(t => t[0]); for (const t of TERMS) for (const r of t[5]) if (!names.includes(r)) e.push(`関連する用語がありません：${t[0]} → ${r}`);
  return e;
}
if (typeof module !== "undefined") module.exports = {};

/* 商品ページなどの文字から、PCのスペックを読みとる。読めないものは空のまま */
function readSpec(text) {
  const t = String(text || "").normalize("NFKC").replace(/\*+|`/g, "").replace(/\|/g, " ").replace(/(\d+)\.0\s*GB/gi, "$1 GB").replace(/[™®]|\((?:R|TM)\)/gi, "").replace(/M\.2|Gen\s*\d(?:\.\d)?(?:\s*[x×]\s*\d)?|PCI(?:e|\s*Express)\s*\d(?:\.\d)?(?:\s*[x×]\s*\d+)?/gi, " "), o = {};
  const laptop = /形\s*:\s*ノート|ノート(?:PC|パソコン|ブック)|laptop|notebook|mobile/i.test(t) && !/デスクトップ|desktop/i.test(t);
  const c = t.match(/Core\s*Ultra\s*\d\s*(?:プロセッサー?\s*)?\d{3}[A-Z]{0,2}|Core\s*i\d\s*(?:プロセッサー?\s*)?-?\s*\d{4,5}[A-Z]{0,2}|\bi[3579]-\d{4,5}[A-Z]{0,2}|Ryzen\s*(?:AI\s*)?(?:Max\+?\s*)?\d\s*(?:プロセッサー?\s*)?\d{3,4}[A-Z]{0,2}(?:3D)?/i);
  if (c) { o.cpu = c[0].replace(/プロセッサー?/g, "").replace(/\s+/g, " ").trim(); const p = findPart("cpu", o.cpu).exact; if (p) { o.cpu = p.name; o.cpuId = p.id; o.cores = p.cores; } }
  if (laptop || (!/デスクトップ|desktop|タワー/i.test(t) && /\d(?:H|HX|HS|U)$/i.test(o.cpu || ""))) o.form = "ノート"; else if (/デスクトップ|desktop|タワー/i.test(t)) o.form = "デスクトップ";
  const line = k => { const m = t.match(new RegExp("(?:^|\\n)[\\s・-]*(?:" + k + ")\\s*:\\s*([^\\n]+)", "i")), v = m && m[1].trim(); return v && !/^(?:不明|なし|わから|分から|-)/.test(v) ? v.slice(0, 60) : ""; };
  if (!o.cpu && line("CPU|プロセッサー?|チップ")) o.cpu = line("CPU|プロセッサー?|チップ");
  const nc = line("CPUコア数|コア数").match(/\d+/); if (nc && !o.cores) o.cores = +nc[0];
  if (/Apple\s*M\d|MacBook|iMac|Mac\s*mini|形\s*:\s*Mac/i.test(t) && !/RTX|Ryzen|Core\s*(?:i\d|Ultra)/i.test(t)) { o.form = "Mac"; const m = t.match(/(?:Apple\s*)?M\d(?:\s*(?:Pro|Max|Ultra))?/i); if (m) o.cpu = m[0].replace(/^M/i, "Apple M"); }
  const g = t.match(/(?:RTX|GTX)\s*\d{3,4}\s*(?:Ti\b)?\s*(?:SUPER\b)?|RX\s*\d{4}\s*(?:XTX|XT|GRE)?|Arc\s*[AB]\d{3}/i);
  if (g) {
    o.gpu = g[0].replace(/\s+/g, " ").trim(); const p = findPart("gpu", o.gpu).exact, rest = t.slice(g.index + g[0].length, g.index + g[0].length + 60);
    if (p) { o.gpu = p.name; if (o.form !== "ノート") o.gpuId = p.id; }
    const near = rest.match(/^\s*(?:Laptop GPU|搭載)?\s*[\(\[\/,]?\s*(?:GDDR\d\w?\s*)?(\d{1,2})\s*GB(?!\s*DDR)(?!\s*(?:メモリ|RAM)(?!(?:容量)?\s*:?\s*\d))/i), lab = t.match(/(?:VRAM|ビデオメモリ|グラフィックス?メモリ|専用GPUメモリ)[^\d\n]{0,12}(\d{1,2})\s*GB/i), v = lab ? +lab[1] : near ? +near[1] : null;
    if (v && (!p || !p.vram.length || p.vram.includes(v) || o.form === "ノート")) o.vram = v; else if (p && p.vram.length === 1 && o.form !== "ノート") o.vram = p.vram[0];
  } else if (o.form === "Mac") { o.gpu = "Mac内蔵"; } else if (/GPU\s*:\s*(?:専用GPU)?(?:なし|内蔵)|内蔵グラフィック|内蔵GPU|UHD\s*Graphics|Iris|Radeon\s*Graphics|Intel\s*Graphics|オンボード/i.test(t)) { o.nogpu = true; o.vram = 0; }
  const m2 = t.replace(/(?:ビデオ|グラフィックス?|専用GPU)メモリ[^\n\d]{0,10}\d*\s*(?:GB)?/g, " ");
  const r = m2.match(/(?:メモリー?|memory|\bRAM)(?:容量)?(?:(?!SSD|\/)[^\d\n]){0,20}?(?:DDR\d[A-Z]?(?:-\d+)?[^\d\n]{0,8})?(\d{1,3})\s*GB(?!\s*(?:SSD|NVMe)(?!\s*:?\s*\d))(?:\s*[x×]\s*(\d))?/i) || m2.match(/(\d{1,3})\s*GB(?:\s*[x×]\s*(\d))?[^\n\d]{0,10}(?:メモリ|RAM|\bDDR)/i) || m2.match(/\bDDR\d[A-Z]?(?:-\d+)?[^\d\n]{0,10}(\d{1,3})\s*GB(?:\s*[x×]\s*(\d))?/i);
  if (r) o.ram = +r[1] * (r[2] ? +r[2] : 1);
  const s = t.match(/SSD[^\d\n]{0,15}(\d+(?:\.\d+)?)\s*(TB|GB)/i) || t.match(/(\d+(?:\.\d+)?)\s*(TB|GB)[^\n\d]{0,20}SSD/i);
  if (s) { const n = s[2].toUpperCase() === "TB" ? +s[1] * 1000 : +s[1]; o.ssd = STEPS.ssd.find(x => n <= x * 1.02 && n >= x * .9) || n; }
  const u = t.match(/https?:\/\/[^\s)\]>"]+/); if (u && line("調べたページ")) o.memo = u[0].slice(0, 200);
  const y = t.match(/(?:¥|\\)\s*(\d[\d,]{4,9})/) || t.match(/(\d[\d,]{4,9})\s*円/); if (y) o.price = +y[1].replace(/,/g, "");
  const w = t.match(/電源[^\d\n]{0,15}(\d{3,4})\s*W/i) || t.match(/(\d{3,4})\s*W[^\n]{0,12}(?:電源|80\s*PLUS)/i); if (w) o.psu = +w[1];
  const win = t.match(/Windows\s*1[01](?:\s*(?:Home|Pro))?/i); if (win) o.os = win[0];
  const nm = line("製品名|品名|商品名"); if (nm) { o.name = nm; return o; }
  const first = t.split("\n").map(x => x.trim()).find(Boolean) || "";
  if (first.length <= 40 && !/[:：]|メモリ|SSD/.test(first) && t.trim() !== first) o.name = first;
  return o;
}
/* ブラウザが教えてくれるGPUの名前を読む（PCで開いたときだけ使える） */
function readGpuName(raw) {
  const s = String(raw || ""); if (!s || /similar|SwiftShader|Basic Render|llvmpipe|Mali|Adreno|Apple/i.test(s)) return null;
  const o = readSpec(s); if (o.gpu) { if (/laptop|mobile/i.test(s)) { o.form = "ノート"; delete o.gpuId; delete o.vram; } return o; }
  return /Intel|Radeon/i.test(s) ? { nogpu:true, vram:0 } : null;
}
