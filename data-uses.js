/* 用途ごとの必要スペック。[最低限, おすすめ, 余裕あり] の順。
   key … その用途で特に大事なパーツ。 kind … 数字の根拠。
   「余裕あり」は、すべてこのアプリの目安です。 */
/* よく使われるものから順に並べています */
const USE_GROUPS = [
  ["ふだん使い", ["youtube","sns","net","office","aichat","meet","photoorg","study"]],
  ["絵・写真・動画", ["illust","photo","video","canva","stream","vtuber","music"]],
  ["ゲーム", ["mine","valo","apex","genshin","biggame","anygame"]],
  ["仕事・AI", ["bigexcel","code","web","cloud","imgai","data","copilot","agent","trade","llm","train"]],
  ["3D・開発", ["cad","blender","gamedev"]]
];
const G = "アプリの目安";
const USES = {
  cloud:   { name:"ClaudeなどのAIで開発", cores:[4,6,8], ram:[8,16,32], vram:[0,0,0], ssd:[256,512,1000], key:["ram"], kind:G, why:"AIの計算はネットの向こう側で行うので、高いGPUはいりません。画面をいくつも開けるメモリが大事です。" },
  web:     { name:"Webサイト・アプリ作り", cores:[4,6,8], ram:[8,16,32], vram:[0,0,0], ssd:[256,512,1000], key:["ram"], kind:G, why:"ブラウザと開発ソフトを一緒に開くので、メモリが効きます。" },
  code:    { name:"Python・Java・SQL", cores:[4,6,8], ram:[8,16,32], vram:[0,0,0], ssd:[256,512,1000], key:["ram"], kind:G, why:"勉強や小さなアプリなら軽い作業です。大きなデータを扱うほどメモリを使います。" },
  agent:   { name:"AIエージェント開発", cores:[4,8,8], ram:[16,16,32], vram:[0,0,0], ssd:[512,512,1000], key:["ram"], kind:G, why:"いくつもの仕組みを同時に動かすので、メモリに余裕があると安心です。" },
  copilot: { name:"Copilot Studioなどの業務自動化", cores:[4,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"ブラウザの中で作るので、PCへの負担は軽めです。" },
  data:    { name:"データ分析・機械学習", cores:[6,8,12], ram:[16,32,64], vram:[0,8,16], ssd:[512,1000,2000], key:["ram"], kind:G, why:"データを丸ごとメモリに広げて計算します。GPUがあると速くなる計算もあります。" },
  llm:     { name:"自分のPCで文章AIを動かす", cores:[4,6,8], ram:[8,16,32], vram:[6,8,12], ssd:[512,1000,2000], key:["ram","vram"], igpu:true, kind:"メモリの最低限は公式の目安、ほかはアプリの目安", src:["ollama"], ai:true, why:"AIモデルを丸ごとVRAMに入れられると速く動きます。入りきらないと、とても遅くなります。" },
  train:   { name:"AIモデルの学習・調整", cores:[8,8,12], ram:[32,32,64], vram:[12,16,24], ssd:[1000,2000,4000], key:["ram","vram"], kind:G, ai:true, why:"動かすだけのときより、ずっと多くのVRAMを使います。" },
  imgai:   { name:"画像生成AI（Stable Diffusionなど）", cores:[4,6,8], ram:[16,32,32], vram:[8,12,16], ssd:[512,1000,2000], key:["vram","ram"], kind:"公式以外の目安", src:["comfy"], ai:true, why:"モデルと画像をVRAMに広げて作ります。VRAMが足りないと、動かないか、とても遅くなります。" },
  photo:   { name:"Photoshop・Illustrator", cores:[4,6,8], ram:[8,16,32], vram:[2,4,8], ssd:[256,512,1000], key:["ram"], igpu:true, kind:"公式の条件（CPUとSSDはアプリの目安）", src:["photoshop"], why:"レイヤーが増えるほどメモリを使います。" },
  video:   { name:"動画編集・YouTubeへの投稿", cores:[6,8,12], ram:[8,16,32], vram:[4,8,12], ssd:[512,1000,2000], key:["ram","vram"], kind:"公式の条件（CPUとSSDはアプリの目安）", src:["premiere"], why:"映像を何本も重ねるので、メモリとVRAMの両方を使います。" },
  music:   { name:"音楽制作（DTM）", cores:[4,8,8], ram:[8,16,32], vram:[0,0,0], ssd:[512,1000,2000], key:["ram"], kind:G, why:"楽器の音をメモリに読みこみます。GPUはほとんど使いません。" },
  cad:     { name:"Fusion・3D CAD・3Dプリント用データ", cores:[4,6,8], ram:[8,16,32], vram:[1,4,8], ssd:[256,512,1000], key:["ram"], igpu:true, kind:"公式の条件の紹介と、アプリの目安", src:["fusion"], why:"小さな部品なら軽めです。部品の数が増えると、メモリとGPUが効いてきます。" },
  blender: { name:"Blender（3Dモデリング・レンダリング）", cores:[4,8,12], ram:[8,32,64], vram:[2,8,16], ssd:[512,1000,2000], key:["ram","vram"], igpu:true, kind:"公式の条件", src:["blender"], why:"仕上げの計算（レンダリング）で、GPUとメモリをたくさん使います。" },
  mine:    { name:"マインクラフト（Java版）", cores:[4,6,8], ram:[8,16,16], vram:[2,6,8], ssd:[256,512,1000], key:["ram"], igpu:true, kind:"公式の条件（SSDはアプリの目安）", src:["mine"], why:"2026年7月に、公式の条件が大きく上がりました。専用GPUがない場合は、メモリが12GB以上いります。" },
  valo:    { name:"VALORANT", cores:[4,6,8], ram:[8,8,16], vram:[1,1,4], ssd:[256,512,1000], key:["ram"], igpu:true, kind:"GPUは公式の条件、ほかはアプリの目安", src:["valo"], why:"とても軽いゲームです。なめらかに動かしたいなら、VRAM 4GBくらいのGPUがあると安心です。" },
  apex:    { name:"Apex Legends", cores:[4,4,6], ram:[8,8,16], vram:[2,8,8], ssd:[256,512,1000], key:["ram","vram"], kind:"公式の条件（CPUの余裕とSSDはアプリの目安）", src:["apex"], why:"動かすだけなら軽めです。なめらかに遊ぶには、専用GPUがいります。" },
  genshin: { name:"原神", cores:[4,6,8], ram:[8,16,16], vram:[2,6,8], ssd:[256,512,1000], key:["ram","vram"], igpu:true, kind:"公式の条件を伝える記事と、アプリの目安", src:["genshin"], why:"きれいな画質で遊ぶなら、専用GPUがあると安心です。" },
  anygame: { name:"ゲーム（まだ決めていない）", cores:[4,6,8], ram:[16,16,32], vram:[4,8,12], ssd:[512,1000,1000], key:["ram","vram"], kind:G, why:"人気のゲームの多くをカバーできる、真ん中くらいの目安です。遊びたいゲームが決まったら選び直してください。" },
  biggame: { name:"モンハンワイルズ", cores:[4,6,8], ram:[16,16,32], vram:[6,8,12], ssd:[512,1000,2000], key:["ram","vram"], kind:"公式の条件（CPUとSSDはアプリの目安）", src:["steam","mhbench"], speed:true, why:"GPUの速さが一番大事です。容量が足りていても、速さが足りないとカクつきます。" },
  stream:  { name:"ゲーム配信", cores:[6,8,12], ram:[16,32,32], vram:[8,8,12], ssd:[512,1000,2000], key:["ram"], kind:G, why:"ゲームと配信ソフトを同時に動かすので、遊ぶだけのときより余裕が必要です。" },
  gamedev: { name:"ゲーム開発", cores:[6,8,12], ram:[16,32,64], vram:[4,8,12], ssd:[512,1000,2000], key:["ram"], kind:G, why:"開発ソフトとゲームを同時に動かします。" },
  net:     { name:"ネット検索・買い物", cores:[2,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"軽い作業です。タブをたくさん開くなら、メモリ16GBが安心です。" },
  youtube: { name:"YouTube・映画を見る", cores:[2,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"見るだけなら軽い作業です。きれいに見たいなら、画面の大きさと画質のほうが大事です。" },
  sns:     { name:"X（Twitter）・Instagram", cores:[2,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"とても軽い作業です。SNSのために高いPCはいりません。" },
  office:  { name:"書類・Office", cores:[2,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"WordやExcelは軽めです。高いGPUはいりません。" },
  meet:    { name:"Web会議", cores:[4,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"カメラと資料を同時に動かすので、メモリ16GBあると落ち着きます。" },
  aichat:  { name:"ChatGPTやClaudeに聞く", cores:[2,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"AIの計算はネットの向こう側でします。ふつうのPCで大丈夫です。" },
  photoorg:{ name:"写真・動画の整理", cores:[4,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[512,1000,2000], key:["ssd"], kind:G, why:"大事なのは、しまう場所の広さ（SSD）です。" },
  study:   { name:"学校・資格の勉強", cores:[2,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"レポートや動画の授業なら、軽いPCで大丈夫です。専門のソフトを使う学校は、学校の指定を確かめてください。" },
  canva:   { name:"チラシ・SNS画像（Canvaなど）", cores:[4,4,6], ram:[8,16,16], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"ネット上で作るので、軽めのPCで大丈夫です。" },
  illust:  { name:"お絵かき・イラスト", cores:[4,6,8], ram:[8,16,32], vram:[0,0,4], ssd:[256,512,1000], key:["ram"], kind:G, why:"大きな絵やレイヤーが増えるほど、メモリを使います。" },
  vtuber:  { name:"VTuber・顔出し配信", cores:[6,8,12], ram:[16,32,32], vram:[6,8,12], ssd:[512,1000,1000], key:["ram"], kind:G, why:"カメラ・アバター・配信ソフトを同時に動かします。ゲームもするなら、ゲームも選んでください。" },
  bigexcel:{ name:"大きなExcel・集計", cores:[4,8,8], ram:[16,32,32], vram:[0,0,0], ssd:[256,512,1000], key:["ram"], kind:G, why:"行が多い表は、メモリとCPUを使います。" },
  trade:   { name:"株・投資のチャート", cores:[4,6,8], ram:[8,16,32], vram:[0,0,0], ssd:[256,512,512], key:["ram"], kind:G, why:"画面をたくさん並べるなら、メモリと、つなげるモニターの数を確かめます。" },
};
/* 用途に合わせて出す質問。set は、答えによって条件をおきかえる内容。 */
const QUESTIONS = [
  { id:"llm", when:["llm"], q:"どのくらいの大きさの文章AIを動かしたい？", help:"大きいほど賢い傾向がありますが、たくさんのメモリが必要です。", opts:[
    ["s","まずは小さめを試したい",null],
    ["m","中くらい（13Bくらい）",{ llm:{ ram:[16,32,32], vram:[8,12,16] } }],
    ["l","大きめ（33Bくらい）",{ llm:{ ram:[32,32,64], vram:[16,24,32] } }], ["u","分からない"] ] },
  { id:"img", when:["imgai"], q:"どんな画像生成AIを使いたい？", help:"分からなければ「よく使われるもの」で大丈夫です。", opts:[
    ["s","よく使われるもの（SDXLなど）",null],
    ["l","大きくて新しいもの（FLUXなど）",{ imgai:{ ram:[32,32,64], vram:[16,24,32] } }], ["u","分からない"] ] },
  { id:"video", when:["video"], q:"編集する動画の画質は？", help:"スマホの標準の動画は、フルHDか4Kが多いです。", opts:[
    ["hd","フルHDまで",null],
    ["4k","4K以上",{ video:{ ram:[16,32,64], vram:[4,8,16] } }], ["u","分からない"] ] },
  { id:"multi", q:"ソフトをいくつも同時に開く？", help:"例：ブラウザのタブをたくさん開いたまま、別の作業をする。", opts:[["n","あまり開かない"],["y","よく開く"],["u","分からない"]] },
  { id:"years", q:"何年くらい使いたい？", help:"長く使うほど、少し余裕のある構成が合います。", opts:[["s","2〜3年"],["m","4〜5年"],["l","6年以上"],["u","分からない"]] },
  { id:"carry", q:"持ち歩く？", help:"", opts:[["y","持ち歩く"],["n","家で使う"],["u","分からない"]] }
];
