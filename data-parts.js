/* パーツのデータ。新しい製品は、同じ形で1行足すだけで画面に出ます。
   分からない項目は null のままにします（推測で埋めない）。
   id は後から変えないでください（登録済みのPCが製品を見失います）。 */
const SOURCES = {
  amdcpu: { name: "Wikipedia：AMD Ryzenの一覧", url: "https://en.wikipedia.org/wiki/List_of_AMD_Ryzen_processors", kind: "公式以外", date: "2026-12-16" },
  intel14: { name: "Intel：第14世代の早見表", url: "https://cdrdv2-public.intel.com/787258/Intel%20Core%20Desktop%20Processors%2014th%20gen%20Quick%20Reference%20Guide.pdf", kind: "公式", date: "2026-12-16" },
  intelu: { name: "Colfax：Core Ultraの仕様表", url: "https://www.colfax-intl.com/workstations/intel-core-ultra-series2-specs-comparison", kind: "公式以外", date: "2026-12-16" },
  nvidia: { name: "NVIDIA：GeForceの比較表", url: "https://www.nvidia.com/en-us/geforce/graphics-cards/compare/", kind: "公式", date: "2026-12-16" },
  amdgpu: { name: "AMD：Radeon RX 9000の早見表", url: "https://www.amd.com/content/dam/amd/en/documents/corporate/events/radeon-9000-series-qrg-competitive.pdf", kind: "公式", date: "2026-12-16" },
  cuda: { name: "llama.cpp：CUDAの測定結果", url: "https://github.com/ggml-org/llama.cpp/discussions/15013", kind: "利用者の実測", date: "2026-12-16" },
  vulkan: { name: "llama.cpp：Vulkanの測定結果", url: "https://github.com/ggml-org/llama.cpp/discussions/10879", kind: "利用者の実測", date: "2026-12-16" },
  steam: { name: "Steam：モンスターハンターワイルズの動作条件", url: "https://help.steampowered.com/ja/wizard/HelpWithGameTechnicalIssue/?appid=2246340", kind: "公式", date: "2026-12-16" },
  mhbench: { name: "AKIBA PC Hotline!：ワイルズ ベンチマークの点数の目安", url: "https://akiba-pc.watch.impress.co.jp/docs/news/news/1660516.html", kind: "公式の目安を伝える記事", date: "2026-12-16" },
  mine: { name:"Minecraft：Java版の必要スペック", url:"https://www.minecraft.net/ja-jp/article/minecraft-java-edition-system-requirements", kind:"公式", date:"2026-12-16" },
  valo: { name:"VALORANT：PCの必要スペック", url:"https://support.riotgames.com/ja-jp/valorant/support-tools/minimum-recommended-pc-specs", kind:"公式", date:"2026-12-16" },
  apex: { name:"Apex Legends：PC動作環境", url:"https://www.ea.com/ja-jp/games/apex-legends/about/pc-system-requirements", kind:"公式", date:"2026-12-16" },
  genshin: { name:"原神：公式スペックの紹介記事", url:"https://gaming-st.com/pc-games/genshin-recommended-specs/", kind:"公式以外", date:"2026-12-16" },
  shopA: { name:"ゲーミングPC徹底解剖：おすすめ一覧", url:"https://gamingpcs.jp/choice/ranking/osusume/", kind:"公式以外", date:"2026-12-16" },
  shopB: { name:"ゲーミングPC徹底解剖：セール一覧", url:"https://gamingpcs.jp/choice/sale/saleinfo/", kind:"公式以外", date:"2026-12-16" },
  shopC: { name:"おっさんゲーマー：12月第1週の5台", url:"https://ossan-gamer.net/ryzen-gaming-pc-2026-12-week1/", kind:"公式以外", date:"2026-12-16" },
  shopD: { name:"ガジェナビ：おすすめ5選", url:"https://gadge-navi.com/gaming-pc-desktop-osusume/", kind:"公式以外", date:"2026-12-16" },
  shopE: { name:"the比較：おすすめノートPC", url:"https://thehikaku.net/pc/osusume/note.html", kind:"公式以外", date:"2026-12-16" },
  shopF: { name:"corespec：RTX 5090の価格調べ", url:"https://corespec-pc.com/column_gpu_price_trend.html", kind:"公式以外", date:"2026-12-16" },
  shopG: { name:"BTOゲーミングPC：ノートの価格比較", url:"https://btogamingpc.com/blackfriday-gamingnote/", kind:"公式以外", date:"2026-12-16" },
  shopH: { name:"まくりんぐ：クリエイター向けノート", url:"https://makuring.jp/pc/best-laptop-video-editing/", kind:"公式以外", date:"2026-12-16" },
  shopI: { name:"ガジェット沼：ノートPC 12選", url:"https://note.com/mocchan/n/nf4c0100bdc4c", kind:"公式以外", date:"2026-12-16" },
  shopJ: { name:"good-gamers：RTX 5080のPC一覧", url:"https://good-gamers.jp/desktops/rtx-5080-16gb/", kind:"公式以外", date:"2026-12-16" },
  shopK: { name:"utopia-pc：RTX 5090のPC検索", url:"https://utopia-pc.com/bto-pc-search/rtx-5090/", kind:"公式以外", date:"2026-12-16" },
  blender: { name: "Blender：必要スペック", url: "https://www.blender.org/download/requirements/", kind: "公式", date: "2026-12-16" },
  premiere: { name: "Adobe：Premiereの必要スペック", url: "https://helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html", kind: "公式", date: "2026-12-16" },
  photoshop: { name: "Adobe：Photoshop（24.x）の必要スペック", url: "https://helpx.adobe.com/photoshop/system-requirements/2023.html", kind: "公式", date: "2026-12-16" },
  fusion: { name: "CGDirector：Fusionの公式条件の紹介", url: "https://www.cgdirector.com/FUSION-360-SYSTEM-REQUIREMENTS-PC-RECOMMENDATIONS/", kind: "公式以外", date: "2026-12-16" },
  ollama: { name: "Ollama：説明書にあるメモリの目安", url: "https://github.com/ollama/ollama", kind: "公式の説明書を引用したページで確認", date: "2026-12-16" },
  comfy: { name: "CLORE.AI：画像生成モデルごとのVRAM", url: "https://docs.clore.ai/guides/image-generation/comfyui", kind: "公式以外", date: "2026-12-16" },
  price: { name: "ゆーとぴあ：PCの価格比較", url: "https://note.com/utopia_pc/n/n56628094d917", kind: "公式以外", date: "2026-11-28" }
};

/* CPU：[id, 名前, メーカー, コア, スレッド, 最大GHz, 基準の電力W, ソケット, 発売, 出典, 今の世代か, 別名] */
const CPUS = [
  ["r5-3600","Ryzen 5 3600","AMD",6,12,4.2,65,"AM4","2019-07","amdcpu",0],
  ["r5-5500","Ryzen 5 5500","AMD",6,12,4.2,65,"AM4","2022-04","amdcpu",0],
  ["r5-5600","Ryzen 5 5600","AMD",6,12,4.4,65,"AM4","2022-04","amdcpu",0],
  ["r5-5600x","Ryzen 5 5600X","AMD",6,12,4.6,65,"AM4","2020-11","amdcpu",0],
  ["r7-5700x","Ryzen 7 5700X","AMD",8,16,4.6,65,"AM4","2022-04","amdcpu",0],
  ["r7-5800x","Ryzen 7 5800X","AMD",8,16,4.7,105,"AM4","2020-11","amdcpu",0],
  ["r7-5700x3d","Ryzen 7 5700X3D","AMD",8,16,4.1,105,"AM4","2024-01","amdcpu",0],
  ["r7-5800x3d","Ryzen 7 5800X3D","AMD",8,16,4.5,105,"AM4","2022-04","amdcpu",0],
  ["r9-5900x","Ryzen 9 5900X","AMD",12,24,4.8,105,"AM4","2020-11","amdcpu",0],
  ["r9-5950x","Ryzen 9 5950X","AMD",16,32,4.9,105,"AM4","2020-11","amdcpu",0],
  ["r5-7500f","Ryzen 5 7500F","AMD",6,12,5.0,65,"AM5","2023-07","amdcpu",0],
  ["r5-7600","Ryzen 5 7600","AMD",6,12,5.1,65,"AM5","2023-01","amdcpu",0],
  ["r5-7600x","Ryzen 5 7600X","AMD",6,12,5.3,105,"AM5","2022-09","amdcpu",0],
  ["r7-7700","Ryzen 7 7700","AMD",8,16,5.3,65,"AM5","2023-01","amdcpu",0],
  ["r7-7700x","Ryzen 7 7700X","AMD",8,16,5.4,105,"AM5","2022-09","amdcpu",0],
  ["r7-7800x3d","Ryzen 7 7800X3D","AMD",8,16,5.0,120,"AM5","2023-04","amdcpu",0],
  ["r9-7900x","Ryzen 9 7900X","AMD",12,24,5.6,170,"AM5","2022-09","amdcpu",0],
  ["r9-7950x","Ryzen 9 7950X","AMD",16,32,5.7,170,"AM5","2022-09","amdcpu",0],
  ["r5-8600g","Ryzen 5 8600G","AMD",6,12,5.0,65,"AM5","2024-01","amdcpu",0],
  ["r7-8700g","Ryzen 7 8700G","AMD",8,16,5.1,65,"AM5","2024-01","amdcpu",0],
  ["r5-9600x","Ryzen 5 9600X","AMD",6,12,5.4,65,"AM5","2024-08","amdcpu",1],
  ["r7-9700x","Ryzen 7 9700X","AMD",8,16,5.5,65,"AM5","2024-08","amdcpu",1],
  ["r7-9800x3d","Ryzen 7 9800X3D","AMD",8,16,5.2,120,"AM5","2024-11","amdcpu",1],
  ["r7-9850x3d","Ryzen 7 9850X3D","AMD",8,16,5.6,120,"AM5","2026-01","amdcpu",1],
  ["r9-9900x","Ryzen 9 9900X","AMD",12,24,5.6,120,"AM5","2024-08","amdcpu",1],
  ["r9-9950x","Ryzen 9 9950X","AMD",16,32,5.7,170,"AM5","2024-08","amdcpu",1],
  ["r9-9950x3d","Ryzen 9 9950X3D","AMD",16,32,5.7,170,"AM5","2025-03","amdcpu",1],
  ["i5-14600k","Core i5-14600K","Intel",14,20,5.3,125,"LGA1700","2023-10","intel14",1],
  ["i7-14700k","Core i7-14700K","Intel",20,28,5.6,125,"LGA1700","2023-10","intel14",1],
  ["i9-14900k","Core i9-14900K","Intel",24,32,6.0,125,"LGA1700","2023-10","intel14",1],
  ["u5-245k","Core Ultra 5 245K","Intel",14,14,5.2,125,null,"2024-10","intelu",1],
  ["u7-265k","Core Ultra 7 265K","Intel",20,20,5.5,125,null,"2024-10","intelu",1],
  ["u9-285k","Core Ultra 9 285K","Intel",24,24,5.7,125,null,"2024-10","intelu",1]
].map(a => ({ id:a[0], type:"cpu", name:a[1], maker:a[2], cores:a[3], threads:a[4], ghz:a[5], watt:a[6], socket:a[7], date:a[8], src:a[9], now:!!a[10], alias:a[11]||[] }));

/* GPU：[id, 名前, メーカー, VRAM(複数ある製品は全部), 消費電力W, すすめられている電源W, 出典, 今の世代か, 別名]
   VRAMが [] の製品は、公式の数字をまだ確認していないもの。登録するときに本人が入れます。 */
const GPUS = [
  ["rtx5090","GeForce RTX 5090","NVIDIA",[32],575,1000,"nvidia",1],
  ["rtx5080","GeForce RTX 5080","NVIDIA",[16],360,850,"nvidia",1],
  ["rtx5070ti","GeForce RTX 5070 Ti","NVIDIA",[16],300,750,"nvidia",1],
  ["rtx5070","GeForce RTX 5070","NVIDIA",[12],250,650,"nvidia",1],
  ["rtx5060ti","GeForce RTX 5060 Ti","NVIDIA",[8,16],180,600,"nvidia",1],
  ["rtx5060","GeForce RTX 5060","NVIDIA",[8],145,550,"nvidia",1],
  ["rtx5050","GeForce RTX 5050","NVIDIA",[8],130,550,"nvidia",1],
  ["rtx4090","GeForce RTX 4090","NVIDIA",[24],null,null,"nvidia",0],
  ["rtx4080s","GeForce RTX 4080 SUPER","NVIDIA",[16],null,null,"nvidia",0],
  ["rtx4080","GeForce RTX 4080","NVIDIA",[16],null,null,"nvidia",0],
  ["rtx4070tis","GeForce RTX 4070 Ti SUPER","NVIDIA",[16],null,null,"nvidia",0],
  ["rtx4070ti","GeForce RTX 4070 Ti","NVIDIA",[12],null,null,"nvidia",0],
  ["rtx4070s","GeForce RTX 4070 SUPER","NVIDIA",[12],null,null,"nvidia",0],
  ["rtx4070","GeForce RTX 4070","NVIDIA",[12],null,null,"nvidia",0],
  ["rtx4060ti","GeForce RTX 4060 Ti","NVIDIA",[8,16],null,null,"nvidia",0],
  ["rtx4060","GeForce RTX 4060","NVIDIA",[8],null,null,"nvidia",0],
  ["rtx3090ti","GeForce RTX 3090 Ti","NVIDIA",[24],null,null,"cuda",0],
  ["rtx3090","GeForce RTX 3090","NVIDIA",[24],null,null,"cuda",0],
  ["rtx3080","GeForce RTX 3080","NVIDIA",[10,12],null,null,"cuda",0],
  ["rtx3070","GeForce RTX 3070","NVIDIA",[],null,null,"vulkan",0],
  ["rtx3060ti","GeForce RTX 3060 Ti","NVIDIA",[],null,null,"vulkan",0],
  ["rtx3060","GeForce RTX 3060","NVIDIA",[8,12],null,null,"cuda",0],
  ["rtx3050","GeForce RTX 3050","NVIDIA",[6,8],null,null,null,0],
  ["rtx2080ti","GeForce RTX 2080 Ti","NVIDIA",[],null,null,"vulkan",0],
  ["rtx2070s","GeForce RTX 2070 SUPER","NVIDIA",[8],null,null,"cuda",0],
  ["rtx2060s","GeForce RTX 2060 SUPER","NVIDIA",[8],null,null,"cuda",0],
  ["gtx1660","GeForce GTX 1660","NVIDIA",[6],null,null,"steam",0],
  ["gtx1080ti","GeForce GTX 1080 Ti","NVIDIA",[11],null,null,"cuda",0],
  ["gtx1070","GeForce GTX 1070","NVIDIA",[],null,null,"vulkan",0],
  ["gtx1060","GeForce GTX 1060","NVIDIA",[3,6],null,null,"cuda",0],
  ["gtx1050ti","GeForce GTX 1050 Ti","NVIDIA",[4],null,null,"cuda",0],
  ["rx9070xt","Radeon RX 9070 XT","AMD",[16],304,750,"amdgpu",1],
  ["rx9070","Radeon RX 9070","AMD",[16],220,650,"amdgpu",1],
  ["rx9070gre","Radeon RX 9070 GRE","AMD",[12],220,650,"amdgpu",1],
  ["rx9060xt","Radeon RX 9060 XT","AMD",[8,16],160,450,"amdgpu",1],
  ["rx7900xtx","Radeon RX 7900 XTX","AMD",[],null,null,"vulkan",0],
  ["rx7900xt","Radeon RX 7900 XT","AMD",[],null,null,"vulkan",0],
  ["rx7900gre","Radeon RX 7900 GRE","AMD",[],null,null,"vulkan",0],
  ["rx7800xt","Radeon RX 7800 XT","AMD",[],null,null,"vulkan",0],
  ["rx7600xt","Radeon RX 7600 XT","AMD",[],null,null,"vulkan",0],
  ["rx7600","Radeon RX 7600","AMD",[],null,null,"vulkan",0],
  ["rx6800xt","Radeon RX 6800 XT","AMD",[],null,null,"vulkan",0],
  ["rx6800","Radeon RX 6800","AMD",[],null,null,"vulkan",0],
  ["rx6700xt","Radeon RX 6700 XT","AMD",[],null,null,"vulkan",0],
  ["rx6600xt","Radeon RX 6600 XT","AMD",[],null,null,"vulkan",0],
  ["rx6600","Radeon RX 6600","AMD",[8],null,null,"steam",0],
  ["arcb580","Arc B580","Intel",[],null,null,"vulkan",0],
  ["arcb570","Arc B570","Intel",[],null,null,"vulkan",0],
  ["arca770","Arc A770","Intel",[],null,null,"vulkan",0],
  ["arca750","Arc A750","Intel",[],null,null,"vulkan",0]
].map(a => ({ id:a[0], type:"gpu", name:a[1], maker:a[2], vram:a[3], watt:a[4], psu:a[5], src:a[6], now:!!a[7], alias:a[8]||[] }));

/* 性能テスト。ちがうテストの点数は、絶対に同じものさしに並べません。 */
const TESTS = {
  vulkan: { name: "AIが文章を作る速さ（全メーカー共通）", unit: "トークン/秒", src: "vulkan",
    cond: "llama.cpp・Vulkan・Llama 2 7B（Q4_0）・文章を作る速さ（tg128）・FAなし",
    note: "利用者が投稿した実測です。ソフトの版や周りのパーツが人によってちがうので、近い数字は「ほぼ同じ」と見てください。VRAM容量ちがいの製品は区別されていません。" },
  cuda: { name: "AIが文章を作る速さ（NVIDIAだけ）", unit: "トークン/秒", src: "cuda",
    cond: "llama.cpp・CUDA・Llama 2 7B（Q4_0）・文章を作る速さ（tg128）・FAなし",
    note: "利用者が投稿した実測です。NVIDIA専用の動かし方なので、上の「全メーカー共通」とは比べられません。" }
};
const SCORES = {
  vulkan: { rtx5090:263.63, rtx4090:187.97, rtx5080:185.10, rx7900xtx:182.63, rtx3090:164.05, rtx4080s:147.13, rtx3080:139.15,
    rx9070xt:137.11, rtx5070ti:135.63, rtx4070tis:129.45, rx7900xt:123.18, rx9070:119.71, rx7800xt:118.27, rx7900gre:116.11,
    rtx4070ti:110.53, rtx4070s:108.74, rx6800:101.47, rx6800xt:100.32, rtx2080ti:97.58, rtx5060ti:93.51, rtx4070:92.29,
    rtx3060ti:86.74, rx6700xt:83.88, rtx3070:78.71, rtx3060:75.94, rx9060xt:71.07, arcb580:70.14, gtx1080ti:67.75, rtx2070s:64.64,
    rx7600:58.03, rx6600xt:53.92, rx7600xt:53.02, arca770:52.56, rx6600:50.57, arcb570:49.64, arca750:42.66, gtx1070:41.48, gtx1050ti:20.96 },
  cuda: { rtx5090:290.02, rtx4090:186.21, rtx5080:181.99, rtx5070ti:176.85, rtx3090ti:171.19, rtx3090:158.16, rtx4080s:148.33,
    rtx4080:142.49, rtx3080:139.65, rtx4070tis:132.26, rtx5070:127.54, rtx5060ti:90.94, rtx2070s:88.06, rtx3060:75.57,
    rtx4060ti:63.86, gtx1080ti:62.49, rtx2060s:60.04, gtx1660:41.35, gtx1060:27.79 }
};
/* 値段のメモ。古くなったら書きかえてください。 */
const PRICES = [
  { text: "RTX 5070・メモリ32GB・SSD 1TBのショップPC", yen: "283,800円〜334,800円", date: "2026-11-28", src: "price" },
  { text: "DDR5メモリ 32GB（16GB×2）だけ", yen: "75,580円", date: "2026-11-28", src: "price" }
];

/* 予算スライドに出すPC。値段は、記事に載っていたときのもの（date は記事のおよその日付）。
   新しいPCを足すときは、同じ形で1行足します。500GBのSSDは512としてあつかいます。 */
const SHOP = [
  { name:"Ryzen 5のノートPC", price:119800, form:"ノート", cpu:"Ryzen 5", gpu:"", nogpu:true, vram:0, ram:16, ssd:512, cores:"", date:"2026年11月中ごろ", src:"shopE" },
  { name:"ドスパラ AD-R5A56A-01W", price:189980, form:"デスクトップ", cpu:"Ryzen 5 7500F", cpuId:"r5-7500f", cores:6, gpu:"GeForce RTX 5060", gpuId:"rtx5060", vram:8, ram:16, ssd:512, date:"2026年12月中ごろ", src:"shopA" },
  { name:"パソコン工房 LEVEL-M3AM-R75F-SKXW", price:204800, form:"デスクトップ", cpu:"Ryzen 5 7500F", cpuId:"r5-7500f", cores:6, gpu:"GeForce RTX 5060 Ti", gpuId:"rtx5060ti", vram:8, ram:16, ssd:512, date:"2026年12月はじめ", src:"shopB" },
  { name:"フロンティア RTX 5060 Ti・32GB", price:236100, form:"デスクトップ", cpu:"", cores:"", gpu:"GeForce RTX 5060 Ti", gpuId:"rtx5060ti", vram:8, ram:32, ssd:1000, date:"2026年12月はじめ", src:"shopC" },
  { name:"HP OMEN 16L", price:279800, form:"デスクトップ", cpu:"Core i7-14650HX", cores:"", gpu:"GeForce RTX 5060 Ti", gpuId:"rtx5060ti", vram:16, ram:16, ssd:1000, date:"2026年12月はじめ", src:"shopD" },
  { name:"フロンティア RTX 5070・32GB", price:287100, form:"デスクトップ", cpu:"", cores:"", gpu:"GeForce RTX 5070", gpuId:"rtx5070", vram:12, ram:32, ssd:1000, date:"2026年12月はじめ", src:"shopC" },
  { name:"フロンティア RTX 5070 Ti・32GB", price:433100, form:"デスクトップ", cpu:"", cores:"", gpu:"GeForce RTX 5070 Ti", gpuId:"rtx5070ti", vram:16, ram:32, ssd:1000, date:"2026年12月はじめ", src:"shopC" },
  { name:"フロンティア RTX 5080・32GB", price:588100, form:"デスクトップ", cpu:"", cores:"", gpu:"GeForce RTX 5080", gpuId:"rtx5080", vram:16, ram:32, ssd:2000, date:"2026年12月はじめ", src:"shopC" },
  { name:"フロンティア FRGHLMB650/SG3", price:714800, form:"デスクトップ", cpu:"Ryzen 9 9950X3D", cpuId:"r9-9950x3d", cores:16, gpu:"GeForce RTX 5080", gpuId:"rtx5080", vram:16, ram:64, ssd:2000, date:"2026年12月はじめ", src:"shopJ" },
  { name:"ストーム EK-995X3D859", price:1498000, form:"デスクトップ", cpu:"Ryzen 9 9950X3D", cpuId:"r9-9950x3d", cores:16, gpu:"GeForce RTX 5090", gpuId:"rtx5090", vram:32, ram:64, ssd:2000, date:"2026年12月はじめ", src:"shopK" },
  { name:"GALLERIA XPR7A-R59-GD", price:1733280, form:"デスクトップ", cpu:"", cores:"", gpu:"GeForce RTX 5090", gpuId:"rtx5090", vram:32, ram:16, ssd:1000, date:"2026年12月中ごろ", src:"shopF" },
  { name:"フロンティア FRGBLMB650/SG3", price:2063100, form:"デスクトップ", cpu:"Ryzen 9 9950X3D", cpuId:"r9-9950x3d", cores:16, gpu:"GeForce RTX 5090", gpuId:"rtx5090", vram:32, ram:64, ssd:2000, date:"2026年12月中ごろ", src:"shopF" },
  { name:"MacBook Air 13インチ（M5）", price:222552, form:"Mac", cpu:"Apple M5", cores:10, gpu:"Mac内蔵", vram:"", ram:16, ssd:512, date:"2026年12月9日ごろ", src:"shopI" },
  { name:"G TUNE P6-I5G60BK-B", price:231800, form:"ノート", cpu:"Core i5-13500HX", cores:"", gpu:"GeForce RTX 5060", vram:8, ram:16, ssd:512, date:"2026年11月中ごろ", src:"shopG" },
  { name:"MacBook Pro 14インチ（M5 Pro）", price:429800, form:"Mac", cpu:"Apple M5 Pro", cores:"", gpu:"Mac内蔵", vram:"", ram:24, ssd:1000, date:"2026年12月中ごろ", src:"shopH" },
  { name:"DAIV S5-A7G60SR-A", price:439800, form:"ノート", cpu:"Ryzen AI 7 350", cores:"", gpu:"GeForce RTX 5060", vram:8, ram:32, ssd:1000, date:"2026年12月中ごろ", src:"shopH" }
];
/* モンハンワイルズの公式おすすめ（RTX 2060 SUPER／RX 6600）より新しい世代で、同じか上のクラスのGPU。速さは「推定」として使う */
const FAST = ["rtx5090","rtx5080","rtx5070ti","rtx5070","rtx5060ti","rtx5060","rtx4090","rtx4080s","rtx4080","rtx4070tis","rtx4070ti","rtx4070s","rtx4070","rtx4060ti","rtx4060","rtx3090ti","rtx3090","rtx3080","rtx3070","rtx3060ti","rx9070xt","rx9070","rx9070gre","rx9060xt","rx7900xtx","rx7900xt","rx7900gre","rx7800xt","rx7600xt","rx7600","rx6800xt","rx6800","rx6700xt","rx6600xt"];
