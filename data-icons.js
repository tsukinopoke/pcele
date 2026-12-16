/* 絵のデータ。線で描く小さな絵（24×24） */
const circ = (x, y, r) => `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
const PIC = {
  cloud:"M8 8l-4 4 4 4M13 8l4 4-4 4M19 2l.8 2.200L22 5l-2.200.8L19 8l-.8-2.200L16 5l2.200-.8z", web:"M3 5h18v14H3zM3 9h18M7 13h6M7 16h9", code:"M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  agent:"M5 9h14v10H5zM12 9V5M10 4h4M9 13v2M15 13v2M2 13v3M22 13v3", copilot:circ(12,12,3)+circ(12,12,6)+"M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200", data:"M4 4v16h16M8 16v-4M12 16V8M16 16v-6",
  llm:"M3 4h18v12H3zM9 20h6M12 16v4M9 8h.01M15 8h.01M9 11c1.500 1.500 4.500 1.500 6 0", train:"M3 10h11v9H3zM8.500 10V7M6.500 14h.01M10.500 14h.01M19 19V7M16 10l3-3 3 3",
  imgai:"M14 5H3v14h18v-8M3 16l5-5 4 4 2-2 5 5M18 1.500l1.100 2.900L22 5.500l-2.900 1.100L18 9.500l-1.100-2.900L14 5.500l2.900-1.100z", photo:"M3 7h4l2-3h6l2 3h4v13H3z"+circ(12,13,4), video:"M3 9h18v11H3zM3 9l1-5h16l1 5M9 4L8 9M15 4l1 5", music:"M9 18V6l11-2v12"+circ(6.5,18,2.5)+circ(17.5,16,2.5),
  cad:"M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9", blender:"M2 18l5-12 5 12zM2 18c2 2 8 2 10 0"+circ(17,14,5),
  anygame:"M7 8h10a4.500 4.500 0 0 1 0 9c-2 0-2-2-5-2s-3 2-5 2a4.500 4.500 0 0 1 0-9zM7.500 11v3M6 12.500h3M16 12.500h.01", biggame:"M20 4l-1 5L9 19l-4-4L15 5zM4 13l7 7M3 21l3-3",
  stream:circ(12,12,2)+"M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14", gamedev:"M14 4l6 6-3 3-6-6zM12.500 8.500L4 17l3 3 8.500-8.500", office:"M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7",
  youtube:"M3 5h18v14H3zM10 9l5 3-5 3z", sns:"M3 4h18v12h-9l-4 4v-4H3zM12 13.500c-5-3-3-6 0-4 3-2 5 1 0 4z",
  net:circ(12,12,9)+"M3 12h18M12 3c-4 5-4 13 0 18M12 3c4 5 4 13 0 18", meet:"M3 5h18v12H3zM9 21h6M8 17c0-4 8-4 8 0"+circ(12,10,2), aichat:"M3 4h18v12h-9l-4 4v-4H3zM8 10h.01M12 10h.01M16 10h.01",
  photoorg:"M7 3h14v11H7zM3 8v13h14v-3M7 12l4-4 3 3 2-2 5 4", study:"M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6", canva:"M5 3h14v18H5zM8 6h8v6H8zM8 15h8M8 18h5",
  illust:"M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h3c2 0 3-1 3-3 0-5-4-9-9-9zM7 12h.01M10 8h.01M15 8h.01", vtuber:circ(12,11,6)+"M5 12a7 7 0 0 1 14 0v3M10 11h.01M14 11h.01M10 14h4M6 21c2-3 10-3 12 0",
  bigexcel:"M3 4h18v16H3zM3 9h18M3 14h18M9 4v16M15 4v16", trade:"M3 17l5-6 4 3 8-9M15 5h5v5M3 21h18", mine:"M4 20L15 9M9 4c6-1 11 4 11 11M9 4l11 11", valo:circ(12,12,6)+"M12 2v6M12 16v6M2 12h6M16 12h6",
  apex:"M3 11a9 9 0 0 1 18 0zM3 11l9 10 9-10M9 11l3 10 3-10", genshin:circ(12,12,9)+"M15.5 8.5l-2 5-5 2 2-5z",
  vram:"M3 7h18v10H3zM3 17v3M7 17v2h5v-2"+circ(15,12,3)+"M6 11h3M6 13h3", cores:"M6 6h12v12H6zM10 10h4v4h-4zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3", ram:"M2 9h20M4 9v11M20 9v11M7 9V4h7v5M16 9c0-2 3-2 3 0", ssd:"M3 4h18v5H3zM5 9v11h14V9M10 13h4",
  paste:"M8 5H5v16h14V5h-3M9 3h6v4H9zM9 12h6M9 16h4", find:circ(11,11,6)+"M16 16l5 5", pen:"M4 20l1-5L16 4l4 4L9 19z", coin:circ(12,12,9)+"M8 7l4 5 4-5M12 12v5M9 13h6M9 15.500h6"
};
for (const k in PIC) PIC[k] = PIC[k].replace(/(\.\d)00/g, "$1");
/* 絵の下に出す短い名前 */
const SHORT = { youtube:"YouTube・映画", sns:"X・Instagram", net:"ネット・買い物", office:"書類・Office", meet:"Web会議", aichat:"AIに聞く", photoorg:"写真の整理", study:"学校・勉強", mine:"マインクラフト", valo:"VALORANT", apex:"Apex Legends", genshin:"原神", biggame:"モンハン ワイルズ", anygame:"まだ未定", photo:"写真の加工", video:"動画編集・投稿", canva:"チラシ・SNS画像", illust:"お絵かき", stream:"ゲーム配信", vtuber:"VTuber", music:"音楽制作", bigexcel:"大きなExcel", code:"プログラミング", web:"Web・アプリ", cloud:"AIで開発", imgai:"画像生成AI", data:"データ分析", copilot:"業務の自動化", agent:"AIエージェント", trade:"株・チャート", llm:"文章AIをPCで", train:"AIの学習", cad:"3D CAD・Fusion", blender:"Blender", gamedev:"ゲーム開発" };
