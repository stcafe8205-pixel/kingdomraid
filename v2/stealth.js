'use strict';
/* ===== キングダムレイド v2 潜入モード（stealth.js / 潜入担当） =====
   Stealth.open({mapId, team:[{id,name,job,yaba}], gate:{yaba}, startAlert}, onEnd)
   onEnd({ok, gold, recruits:[名前], caught:[id], maxAlert})
   グローバルは Stealth だけ。旧ファイルは読まない（必要な図形関数はこの中に複製）。 */
const Stealth=(()=>{
const TW=64,TH=32,R2=.7071,TAU=Math.PI*2;
const FONT='"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP","Yu Gothic","WenQuanYi Zen Hei",sans-serif';

/* ---------- マップ ----------
 凡例  .草地  ,道  #石塀  f木の柵  H建物  T木  "草むら(隠)  o樽(隠)  :建物の影(隠)
       L街灯(消せる)  F かがり火  D鍵つき扉  $金庫  r鳴子  w井戸  ~水  E出口
 向き（度）：0=右下  90=左下  180=左上  270=右上（画面上の見た目） */
// むずかしさ：視界の広さ・気づく速さ・「？」の引き方（ふつう・むずかしいは調整用の数字をここに集める）
const TUNE={easy:{see:.72,R:.88,decay:.42},normal:{see:.88,R:.95,decay:.34},hard:{see:1,R:1,decay:.28}};
const MAPS=[
{"id": "fort4", "name": "北の古城", "diff": "城・鍵と水晶", "corp": "古城にこもる領主たち", "goal": "boss", "tune": "normal", "boss": "fort4", "desc": "鍵のかかった扉と見張りの水晶が多い古城。ボスの間の扉にも鍵。", "grid": ["TTTTTTTTTTTTTTTTTTTTTTTT", "T\"\"...#######.....\"\"..TT", "T\"....#..$..#..L.......T", "T..o..#.....#....HHH...T", "T.....###D###....HHH:..T", "T.........,,,,,,,,,....T", "T..L......,......#######", "E,,,,,,,,,,..\"\"..D...B#T", "E,,,......,......#######", "T.........,,,,,,,,,....T", "T..HHH:......r......L..T", "T..HHH:...#######......T", "T.........#..$..#..o...T", "T..\"\".....###D###...\"\"TT", "T\"\"\"...L............\"\"\"T", "TTTTTTTTTTTTTTTTTTTTTTTT"], "bld": [{"name": "古い兵舎", "c": "#c8c0b0", "roof": "#4a4a5a"}, {"name": "物置", "c": "#c0b8a0", "roof": "#5a4a3a"}], "start": [[1, 7], [1, 8], [2, 7], [2, 8]], "gold": [500000, 400000], "guards": [{"kind": "guard", "route": [[3, 7], [9, 7]], "mode": "ping", "wait": 1.2, "gate": 1}, {"kind": "guard", "route": [[10, 5], [18, 5], [18, 9], [10, 9]], "mode": "loop", "wait": 0.4}, {"kind": "guard", "route": [[16, 7]], "mode": "post", "look": [100, 260], "per": 6}, {"kind": "guard", "route": [[8, 12], [8, 14], [17, 14], [17, 12]], "mode": "loop", "wait": 0.5}, {"kind": "dog", "route": [[2, 2], [4, 2], [4, 5], [2, 5]], "mode": "loop", "wait": 0.3}], "crystals": [{"x": 14, "y": 3, "a0": 40, "a1": 160, "per": 7}, {"x": 6, "y": 9, "a0": -40, "a1": 60, "per": 6}], "emps": [], "reinfAt": [12, 7], "reinf": [{"route": [[12, 10], [19, 10]], "mode": "ping"}, {"route": [[19, 2], [21, 4]], "mode": "ping"}], "stones": 3, "dawn": 170},
{"id": "fort2", "name": "番犬の牧場砦", "diff": "砦・番犬だらけ", "corp": "牧場砦の欲ばり領主", "goal": "boss", "tune": "easy", "boss": "fort2", "desc": "番犬がうろつく砦。においに注意。", "grid": ["TTTTTTTTTTTTTTTTTTTTTTTT", "T\"\"\"....ff......ff...\"\"\"", "T\"\".....ff..o...ff.....T", "T...HHH.ff......ff.HHH.T", "T...HHH.........,..HHH.T", "T.......,,,,,,,,,......T", "T..o....,.......,..#####", "E,,,,,,,,..\"\"...,,,..B#T", "E,,,....,..\"\"...,..#...T", "T.......,.......,..#####", "T\"\".HHH.,,,,,,,,,......T", "T\"\".HHH.ff....ff...$...T", "T.......ff.o..ff.......T", "T..$....ff....ff..\"\"...T", "T\"\"......L.......\"\"\"\"..T", "TTTTTTTTTTTTTTTTTTTTTTTT"], "bld": [{"name": "犬舎", "c": "#d8c4a4", "roof": "#7a5a3a"}, {"name": "えさ小屋", "c": "#e0d0b0", "roof": "#9a6a3a"}, {"name": "兵舎", "c": "#d0c0a0", "roof": "#5a5a7a"}], "start": [[1, 7], [1, 8], [2, 7], [2, 8]], "gold": [350000, 250000], "guards": [{"kind": "dog", "route": [[3, 5], [7, 5], [7, 9], [3, 9]], "mode": "loop", "wait": 0.3}, {"kind": "dog", "route": [[10, 6], [15, 6], [15, 9], [10, 9]], "mode": "loop", "wait": 0.3}, {"kind": "dog", "route": [[18, 10], [21, 10], [21, 13], [18, 13]], "mode": "loop", "wait": 0.4}, {"kind": "dog", "route": [[10, 1], [15, 1], [15, 3], [10, 3]], "mode": "loop", "wait": 0.4}, {"kind": "guard", "route": [[17, 4], [17, 11]], "mode": "ping", "wait": 1.4}], "crystals": [], "emps": [], "reinfAt": [12, 7], "reinf": [{"route": [[9, 12], [13, 12]], "mode": "ping"}], "stones": 3, "dawn": 150},
{"id": "fort3", "name": "灯台の砦", "diff": "砦・灯りだらけ", "corp": "灯台砦の見張り領主", "goal": "boss", "tune": "normal", "boss": "fort3", "desc": "街灯だらけで明るい砦。灯りを消しながら進もう。", "grid": ["TTTTTTTTTTTTTTTTTTTTTTTT", "T..L.....L......L....\"\"T", "T......HHH....HHH......T", "T..o...HHH....HHH...L..T", "T.L.....,......,.......T", "T.......,,,,,,,,..#####T", "T..\"\"...,......,..#...#T", "E,,,,,,,,..L...,,,,..B#T", "E,,,....,......,..#...#T", "T..\"\"...,..o...,..#####T", "T.L.....,,,,,,,,.......T", "T......HHH....HHH..L...T", "T..$...HHH....HHH....$.T", "T....L......L..........T", "T\"\".....\"\"\".....\"\"\"..\"TT", "TTTTTTTTTTTTTTTTTTTTTTTT"], "bld": [{"name": "灯り番の家", "c": "#e8d8b0", "roof": "#c08a30"}, {"name": "油倉", "c": "#d8c0a0", "roof": "#8a5a3a"}, {"name": "兵舎", "c": "#d0c0a0", "roof": "#5a5a7a"}, {"name": "物見", "c": "#e0d0c0", "roof": "#6a4a8a"}], "start": [[1, 7], [1, 8], [2, 7], [2, 8]], "gold": [400000, 300000], "guards": [{"kind": "guard", "route": [[5, 7], [13, 7]], "mode": "ping", "wait": 1.2}, {"kind": "guard", "route": [[17, 4], [17, 10]], "mode": "ping", "wait": 1.0}, {"kind": "guard", "route": [[12, 4]], "mode": "post", "look": [60, 240], "per": 6}, {"kind": "guard", "route": [[3, 10], [12, 10], [12, 12], [4, 12]], "mode": "loop", "wait": 0.5}], "crystals": [{"x": 14, "y": 6, "a0": 20, "a1": 160, "per": 7}], "emps": [], "reinfAt": [12, 7], "reinf": [{"route": [[9, 4], [15, 4]], "mode": "ping"}, {"route": [[18, 12], [22, 12]], "mode": "ping"}], "stones": 3, "dawn": 150},
{"id": "hideout", "name": "黒つぐみ団のアジト", "diff": "仕返し", "corp": "黒つぐみ団", "goal": "boss", "tune": "normal", "boss": "rival1", "desc": "黒つぐみ団のかくれ家。奥のからくり番人をめざす。", "grid": ["TTTTTTTTTTTTTTTTTTTTTTTT", "T\"\"...........\"\"\".....\"\"", "T\"\".HHHH..o.....HHHH...T", "T...HHHH:.......HHHH:..T", "T.......:...r...........", "T..,,,,,,,,,,,,,,,,,,..T", "T..,.......\"\"......,####", "E,,,...o...\"\"..r...,..BT", "E,,,...............,#..T", "T..,..HHH......HHH.,####", "T..,..HHH:.....HHH:,...T", "T..,,,,,,,,,,,,,,,,,..$T", "T\"\"....r.....o.........T", "T..$..\"\"\".......\"\"\"\"...T", "T\"\".................\"\"\"T", "TTTTTTTTTTTTTTTTTTTTTTTT"], "bld": [{"name": "団員の寝床", "c": "#c8b8a8", "roof": "#2a2a3a"}, {"name": "盗品倉", "c": "#c0b098", "roof": "#3a2a4a"}, {"name": "見張り小屋", "c": "#c8b8a0", "roof": "#2a3a3a"}, {"name": "作戦部屋", "c": "#d0c0a8", "roof": "#3a2a2a"}], "start": [[1, 7], [1, 8], [2, 7], [2, 8]], "gold": [300000, 200000], "guards": [{"kind": "guard", "route": [[4, 5], [18, 5]], "mode": "ping", "wait": 1.0}, {"kind": "guard", "route": [[4, 11], [18, 11]], "mode": "ping", "wait": 1.2}, {"kind": "guard", "route": [[19, 7]], "mode": "post", "look": [100, 260], "per": 6}, {"kind": "dog", "route": [[8, 12], [14, 12], [14, 13], [8, 13]], "mode": "loop", "wait": 0.3}], "crystals": [{"x": 10, "y": 3, "a0": 30, "a1": 150, "per": 6}], "emps": [], "reinfAt": [12, 8], "reinf": [{"route": [[6, 8], [14, 8]], "mode": "ping"}], "stones": 3, "dawn": 150},
{id:'fort1',name:'荒れ砦',diff:'砦',corp:'荒くれ領主の砦',goal:'boss',tune:'easy',boss:'golem',desc:'奥の「ボスの間」をめざす。見つからずに着けば奇襲できる。',
 grid:[
 'TTTTTTTTTTTTTTTTTTTTTTTT',
 'T""....T.....""".....""T',
 'T"".HHH......o.....L...T',
 'T...HHH:...............T',
 'T...HHH:..L.........$..T',
 'T.........,,,,,,,,#####T',
 'T..o.....,.......,#...#T',
 'E,,,,,,,,,..F....,,..B#T',
 'E,,,.....,.......,#...#T',
 'T........,..""...,#####T',
 'T"".HHH..,..""...,.....T',
 'T"".HHH:.,.......,..o..T',
 'T...HHH:.,,,,,,,,,..r..T',
 'T........r....$....""..T',
 'T""....T.....""".""""..T',
 'TTTTTTTTTTTTTTTTTTTTTTTT'],
 bld:[{name:'兵舎',c:'#d8c4a4',roof:'#6a5a7a'},{name:'武器庫',c:'#cdb89a',roof:'#8a4a3a'}],
 start:[[1,7],[1,8],[2,7],[2,8]],
 gold:[300000,200000],
 guards:[
  {kind:'guard',route:[[4,7],[10,7]],mode:'ping',wait:1.6,gate:1},
  {kind:'guard',route:[[17,4],[17,11]],mode:'ping',wait:1.2},
  {kind:'guard',route:[[20,7]],mode:'post',look:[100,250],per:7},
  {kind:'dog',route:[[2,13],[8,13],[8,9],[2,9]],mode:'loop',wait:.4}],
 crystals:[{x:14,y:3,a0:20,a1:110,per:7}],
 emps:[],
 reinfAt:[16,9],reinf:[{route:[[10,11],[16,11]],mode:'ping'},{route:[[21,2],[21,4]],mode:'ping'}],
 stones:3,dawn:150},
{id:'easy',name:'こむぎ村',diff:'やさしい',corp:'こむぎベーカリー',desc:'見張り2人ののどかな村。まずはここで。',
 grid:[
 'TTTTTTTTTTTTTTTTTTTTTT',
 'T"""....T.....""....TT',
 'T"".HHH.......HHHH..oT',
 'T...HHH:......HHHH:..T',
 'T...HHH:...o..HHHH:$.T',
 'T........,,,,,,,,,,..T',
 'T..o....,F.......,.L.T',
 'E,,,,,,,,........,...T',
 'E,,,...L.........,.""T',
 'T....,...........,.""T',
 'T"".,....HHHH..o.,...T',
 'T""",....HHHH:...ff..T',
 'T....,...HHHH:...ff..T',
 'T....,.........o.....T',
 'T"""....T....""".TTTTT',
 'TTTTTTTTTTTTTTTTTTTTTT'],
 bld:[{name:'物置',c:'#e8c9a0',roof:'#7a8fc4'},{name:'パン工房',c:'#f5dcae',roof:'#d8604a'},{name:'粉ひき小屋',c:'#e9d3c0',roof:'#6aa86a'}],
 start:[[1,7],[1,8],[2,7],[2,8]],
 gold:[300000],
 guards:[
  {kind:'guard',route:[[6,7],[14,7]],mode:'ping',wait:1.6,gate:1},
  {kind:'guard',route:[[12,5],[19,5],[20,3],[19,1],[12,1]],mode:'loop',wait:.6}],
 crystals:[],emps:[{x:11,y:3,dir:0,job:'パン職人'}],
 reinfAt:[9,8],reinf:[{route:[[6,9],[16,9],[16,13],[6,13]],mode:'loop'},{route:[[10,6],[16,6]],mode:'ping'}],
 stones:3,dawn:180},

{id:'normal',name:'かじや通り',diff:'ふつう',corp:'てつ屋工房',desc:'見張り4人・番犬・見張りの水晶・鳴子。',
 grid:[
 'TTTTTTTTTTTTTTTTTTTTTTTTTT',
 'T""....T......"""......""T',
 'T"".HHHH.....L......HHH..T',
 'T...HHHH:.........o.HHH:.T',
 'T...HHHH:..#######..HHH:.T',
 'T..........#.....#.......T',
 'T...,,,,,,,#.$...#.,,,,..T',
 'T...,......#.....#.,..L..T',
 'T.o.,...L..##.####.,.....T',
 'T...,..........,,,,,,....T',
 'E,,,,,,,,,,,,,,,,......o.T',
 'E,,,.....F......,..HHHH..T',
 'T...,...........,..HHHH:.T',
 'T...,.HHH..r....,..HHHH:$T',
 'T"".,.HHH:......,........T',
 'T"".,.HHH:..o..r,..ff..""T',
 'T...,...........,..ff..""T',
 'T....L....""".....r......T',
 'T..HHH....""".......HHH..T',
 'T..HHH:.........o...HHH:.T',
 'T""........T......""....TT',
 'TTTTTTTTTTTTTTTTTTTTTTTTTT'],
 bld:[{name:'寮',c:'#e6cfa8',roof:'#5d7fb8'},{name:'鍛冶場',c:'#d9c2b0',roof:'#9c4a3c'},{name:'炭置き場',c:'#cdb89a',roof:'#6b6b7a'},{name:'道具屋',c:'#f0d6b0',roof:'#4f9a7a'},{name:'食堂',c:'#f3dcc4',roof:'#d07a3a'},{name:'倉庫',c:'#dcc7a6',roof:'#8a6aa8'}],
 start:[[1,10],[1,11],[2,10],[2,11]],
 gold:[700000,250000],
 guards:[
  {kind:'guard',route:[[4,10],[15,10]],mode:'ping',wait:1.4,gate:1},
  {kind:'guard',route:[[10,5],[10,9],[18,9],[18,5],[18,2],[10,2]],mode:'loop',wait:.4},
  {kind:'guard',route:[[20,9]],mode:'post',look:[100,250],per:6},
  {kind:'guard',route:[[7,16],[15,16],[15,19],[7,19]],mode:'loop',wait:.5,gate:1},
  {kind:'dog',route:[[17,12],[17,17],[24,17],[24,10],[20,10]],mode:'loop',wait:.3}],
 crystals:[{x:16,y:5,a0:100,a1:190,per:7}],
 emps:[{x:24,y:6,dir:180,job:'鍛冶の職人'},{x:13,y:13,dir:90,job:'道具屋の店員'}],
 reinfAt:[16,9],reinf:[{route:[[5,13],[15,13]],mode:'ping'},{route:[[19,7],[24,7],[24,9]],mode:'ping'}],
 stones:3,dawn:180},

{id:'hard',name:'しおかぜ港町',diff:'むずかしい',corp:'しおかぜ商会',desc:'塀に囲まれた本店。水晶2・番犬2・鍵つき扉。',
 grid:[
 'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
 'T"".....T....################T',
 'T"".HHH......#"..........L.$#T',
 'T...HHH:.....#".HHHHH..o....#T',
 'T...HHH:..L..#..HHHHH:......#T',
 'T............#..HHHHH:..c.""#T',
 'T...,,,,,,,,,D..HHHHH:....""#T',
 'T...,.....o..#..............#T',
 'T...,........#o...L.....o..$#T',
 'T.""",..L....#.c............#T',
 'T"""..,......#""........."".#T',
 'T....,.......#######D########T',
 'T....,......L.....,,,,,,,,...T',
 'T.HHH,..............,.....L..T',
 'T.HHH:...HHHH...F...,..HHH...T',
 'T.HHH:...HHHH.......,..HHH:..T',
 'T....,...HHHH:..r...,..HHH:o.T',
 'T"".,,,,,,,,,,,,,,,,,,.......T',
 'T"".,.......L.......,...r..""T',
 'E,,,,..o.........r..,......""T',
 'E,,,,...............,..HHHH..T',
 'T...,..HHH...L......,..HHHH:.T',
 'T"".,..HHH:.....$...,..HHHH:.T',
 'T"".,..HHH:...""...........""T',
 'T.......T.....""....T....T...T',
 'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'],
 bld:[{name:'番小屋',c:'#d8c4a8',roof:'#5b6f9e'},{name:'商会 本店',c:'#f4e2bc',roof:'#3f6fb0'},{name:'網小屋',c:'#d6c6aa',roof:'#7b8a5a'},{name:'魚市場',c:'#eed4b4',roof:'#c0503c'},{name:'船宿',c:'#efd8c0',roof:'#8a5aa0'},{name:'両替屋',c:'#f2dcb6',roof:'#d28a2a'},{name:'酒蔵',c:'#e2ccb0',roof:'#5a8a8a'},{name:'倉',c:'#dccab0',roof:'#7a6a8a'}],
 start:[[1,19],[1,20],[2,19],[2,20]],
 gold:[900000,900000,300000],
 guards:[
  {kind:'guard',route:[[5,12],[4,17],[4,23]],mode:'ping',wait:1.2,gate:1},
  {kind:'guard',route:[[9,19]],mode:'post',look:[300,420],per:5,gate:1},
  {kind:'guard',route:[[8,18],[19,18],[19,23],[12,23]],mode:'loop',wait:.4},
  {kind:'guard',route:[[16,12],[27,12]],mode:'ping',wait:1},
  {kind:'guard',route:[[15,7],[26,7],[26,10],[15,10]],mode:'loop',wait:.3},
  {kind:'guard',route:[[15,2],[23,2]],mode:'ping',wait:1.2},
  {kind:'dog',route:[[11,18],[18,18],[18,22],[11,22]],mode:'loop',wait:.2},
  {kind:'dog',route:[[8,2],[11,2],[11,9],[7,9]],mode:'loop',wait:.2}],
 crystals:[{x:24,y:5,a0:20,a1:150,per:7},{x:15,y:9,a0:-40,a1:60,per:6}],
 emps:[{x:23,y:3,dir:90,job:'商会の帳簿係'},{x:22,y:13,dir:0,job:'市場のせり人'},{x:6,y:12,dir:0,job:'船宿の番頭'}],
 reinfAt:[20,12],reinf:[{route:[[5,12],[11,12],[11,7]],mode:'ping'},{route:[[22,18],[27,18],[27,23],[22,23]],mode:'loop'}],
 stones:3,dawn:180}
];

/* ---------- 図形（旧 art.js から複製・閉じこめ） ---------- */
let X=null;
function P(gx,gy,z=0){return[(gx-gy)*TW/2,(gx+gy)*TH/2-z]}
const _sh={};
function sh(hex,a){const k=hex+a;if(_sh[k])return _sh[k];let c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255;
 if(a>0){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}else{r*=1+a;g*=1+a;b*=1+a}return _sh[k]=`rgb(${r|0},${g|0},${b|0})`}
function poly(p,fill,stroke,lw=1){X.beginPath();X.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)X.lineTo(p[i][0],p[i][1]);X.closePath();if(fill){X.fillStyle=fill;X.fill()}if(stroke){X.strokeStyle=stroke;X.lineWidth=lw;X.lineJoin='round';X.stroke()}}
function box(x0,y0,x1,y1,z0,z1,c,o={}){const st=o.st||sh(c,-.6);
 poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],o.l||sh(c,-.08),st,1);
 poly([P(x1,y1,z0),P(x1,y0,z0),P(x1,y0,z1),P(x1,y1,z1)],o.r||sh(c,-.3),st,1);
 poly([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],o.t||sh(c,.14),st,1)}
function gable(x0,y0,x1,y1,z,h,c){const m=(y0+y1)/2,st=sh(c,-.6);
 poly([P(x0,y0,z),P(x1,y0,z),P(x1,m,z+h),P(x0,m,z+h)],sh(c,.15),st,1.4);
 poly([P(x0,y1,z),P(x1,y1,z),P(x1,m,z+h),P(x0,m,z+h)],sh(c,-.06),st,1.4);
 poly([P(x1,y0,z),P(x1,y1,z),P(x1,m,z+h)],sh(c,-.35),st,1.4)}
function cyl(cx,cy,r,z0,z1,c,top){const[x,y0]=P(cx,cy,z0),y1=y0-(z1-z0),rx=r*TW*R2,ry=r*TH*R2;
 const g=X.createLinearGradient(x-rx,0,x+rx,0);g.addColorStop(0,sh(c,.05));g.addColorStop(.32,sh(c,.25));g.addColorStop(1,sh(c,-.5));
 X.beginPath();X.ellipse(x,y0,rx,ry,0,0,Math.PI);X.lineTo(x-rx,y1);X.ellipse(x,y1,rx,ry,0,Math.PI,2*Math.PI);X.closePath();X.fillStyle=g;X.fill();X.strokeStyle=sh(c,-.6);X.lineWidth=1;X.stroke();
 X.beginPath();X.ellipse(x,y1,rx,ry,0,0,7);X.fillStyle=top||sh(c,.18);X.fill();X.stroke()}
function ball(cx,cy,z,r,c,sq=1){const[x,y]=P(cx,cy,z),rr=r*TW*.5;const g=X.createRadialGradient(x-rr*.35,y-rr*.4,rr*.1,x,y,rr*1.05);g.addColorStop(0,sh(c,.45));g.addColorStop(.5,c);g.addColorStop(1,sh(c,-.5));
 X.beginPath();X.ellipse(x,y,rr,rr*sq,0,0,7);X.fillStyle=g;X.fill();X.strokeStyle=sh(c,-.6);X.lineWidth=1;X.stroke()}
function flame(x,y,s,t){for(const[c,k,o]of[['#ff5a1a',1,0],['#ffa21a',.72,1.3],['#fff1a0',.42,2.1]]){const w=s*k,h=s*1.7*k*(1+.12*Math.sin(t*14+o));X.beginPath();X.moveTo(x-w*.55,y);X.quadraticCurveTo(x-w*.6,y-h*.5,x+Math.sin(t*9+o)*w*.2,y-h);X.quadraticCurveTo(x+w*.6,y-h*.5,x+w*.55,y);X.closePath();X.fillStyle=c;X.fill()}}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function txt(s,x,y,size,col,al='center',stroke='rgba(20,14,30,.85)',lw){X.font=`bold ${size}px ${FONT}`;X.textAlign=al||'center';X.textBaseline='middle';if(stroke){X.lineWidth=lw||Math.max(2,size/5);X.strokeStyle=stroke;X.lineJoin='round';X.strokeText(s,x,y)}X.fillStyle=col;X.fillText(s,x,y)}

/* ---------- 小道具 ---------- */
const SKILLS={stone:{s:'石',n:'石を投げる',d:'石で物音を立て、見張りを呼びよせる'},lockfast:{s:'早開け',n:'早開け',d:'扉・宝箱をすばやく開ける（いつでも）'},arrow:{s:'弓',n:'矢で灯りを消す',d:'はなれた街灯を矢で消す',aim:1},shadow:{s:'影',n:'影渡り',d:'5秒間、見張りから見えなくなる'},bread:{s:'パン',n:'パンで手なずけ',d:'近くの番犬がパンに夢中になる（15秒）'},wind:{s:'風',n:'風の足音消し',d:'8秒間、走っても足音がしない'},mine:{s:'峰打ち',n:'峰打ち',d:'となりの見張りを眠らせる（20秒）'},bell:{s:'鈴',n:'静めの鈴',d:'警戒を1つ下げる'}};
const JOBS={scout:{n:'下見',c:'#4fc26a'},lock:{n:'鍵師',c:'#e6b43c'},hunter:{n:'引抜',c:'#b07ad8'},decoy:{n:'おとり',c:'#f07f45'}};
const ALN=['平常','注意','警戒','厳戒'],ALC=['#2f8a56','#b8961c','#d0661c','#d42f2f'];
const YABA_LINES=['ヘックシ！','えー、まだですか？','おなかすいたなあ…','これ、時給出ます？','あっ、くつひも…','ふぁ〜あ（大あくび）'];
const GOSSIP=['ねえ聞いた？','えーうそでしょ','ここだけの話…','それでさあ','マジで？','係長がさ…'];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const angN=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
const D2R=Math.PI/180;
function turn(a,want,rate){const d=angN(want-a);return Math.abs(d)<rate?want:a+Math.sign(d)*rate}
function fmtG(n){if(n>=10000){const v=n/10000;return(v%1?v.toFixed(1):v)+'万G'}return n+'G'}

/* ---------- 状態 ---------- */
let G=null,cv=null,ctx=null,lc=null,lx=null,W=0,H=0,DPR=1,raf=0,lastT=0,onEndCb=null,ROT=false;
const cam={x:0,y:0,z:1};
let AC=null;

/* ===== マップ構築 ===== */
function cc(x,y){if(x<0||y<0||x>=G.MW||y>=G.MH)return'T';return G.c[y][x]}
function door(x,y){return G.doorAt[y*G.MW+x]}
function blockSight(x,y){const c=cc(x,y);if(c==='D')return!door(x,y).open;return c==='#'||c==='f'||c==='H'||c==='T'}
function blockMove(x,y){const c=cc(x,y);if(c==='D')return!door(x,y).open;return'#fHTLFw$~c'.includes(c)}
function hideKind(x,y){const c=cc(Math.floor(x),Math.floor(y));return c==='"'?1:c==='o'?2:c===':'?3:0}
function isExit(x,y){return cc(Math.floor(x),Math.floor(y))==='E'}

function build(map,opts){
 const MH=map.grid.length,MW=Math.max(...map.grid.map(r=>r.length));
 G.MW=MW;G.MH=MH;G.c=map.grid.map(r=>(r+'T'.repeat(MW)).slice(0,MW).split(''));
 G.doorAt=[];G.doors=[];G.safes=[];G.traps=[];G.lights=[];G.exits=[];G.boss=[];G.blds=[];G.bAt=new Int16Array(MW*MH).fill(-1);
 let si=0;
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=G.c[y][x];
  if(c==='D'){const d={x,y,open:false,prog:0,kind:'door'};G.doors.push(d);G.doorAt[y*MW+x]=d}
  else if(c==='$'){G.safes.push({x,y,gold:(map.gold&&map.gold[si])||200000,open:false,prog:0,kind:'safe'});si++}
  else if(c==='r')G.traps.push({x,y,fx:x,fy:y,sprung:false,known:false});
  else if(c==='L')G.lights.push({x:x+.5,y:y+.5,r:3.3,on:true,can:true,kind:'lamp',prog:0,cx:x,cy:y});
  else if(c==='F')G.lights.push({x:x+.5,y:y+.5,r:4.6,on:true,can:false,kind:'fire',cx:x,cy:y});
  else if(c==='E')G.exits.push({x,y});
  else if(c==='B')G.boss.push({x,y});
  else if(c==='H'&&G.bAt[y*MW+x]<0){let x1=x,y1=y;while(cc(x1+1,y)==='H')x1++;while(cc(x,y1+1)==='H')y1++;
   const bi=G.blds.length,d=(map.bld&&map.bld[bi])||{};G.blds.push({x0:x,y0:y,x1:x1+1,y1:y1+1,name:d.name||'',c:d.c||'#e9d2b0',roof:d.roof||'#7a8fc4'});
   for(let j=y;j<=y1;j++)for(let i=x;i<=x1;i++)G.bAt[j*MW+i]=bi}}
 G.crystals=(map.crystals||[]).map(c=>{G.c[c.y][c.x]='c';return{x:c.x+.5,y:c.y+.5,cx:c.x,cy:c.y,a0:c.a0*D2R,a1:c.a1*D2R,per:c.per||6,ang:c.a0*D2R,cover:0,cool:0,prog:0,kind:'crystal',t:Math.random()*6}});
 // 社員NPC
 let names=[];if(Array.isArray(opts.emps))names=opts.emps.slice();
 else{try{if(typeof STAFF_DB!=='undefined'&&STAFF_DB.people){const ids=new Set((opts.team||[]).map(t=>t.id));const pool=STAFF_DB.people.filter(p=>!ids.has(p.id)&&p.tier!=='yaba');for(let i=pool.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pool[i],pool[j]]=[pool[j],pool[i]]}names=pool.map(p=>p.name)}}catch(e){}}
 G.emps=(map.emps||[]).map((e,i)=>({x:e.x+.5,y:e.y+.5,dir:(e.dir||0)*D2R,name:names[i]||(e.job+'さん'),job:e.job,st:'idle',prog:0,kind:'emp',anim:Math.random()*5,bubble:null,path:[]}));
 G.stones=map.stones||3;
 calcLight();
}
function calcLight(){const{MW,MH}=G;G.lg=new Float32Array(MW*MH);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){let L=.07;const cx=x+.5,cy=y+.5;
  for(const l of G.lights){if(!l.on)continue;const d=dist(cx,cy,l.x,l.y);if(d<l.r&&losL(l.x,l.y,cx,cy,l.cx,l.cy))L=Math.max(L,Math.pow(1-d/l.r,.75))}
  if(G.c[y][x]===':')L*=.25;G.lg[y*MW+x]=L}}
function losL(x0,y0,x1,y1,lx0,ly0){const dx=x1-x0,dy=y1-y0,n=Math.ceil(Math.hypot(dx,dy)/.25);for(let i=1;i<n;i++){const t=i/n,cx=Math.floor(x0+dx*t),cy=Math.floor(y0+dy*t);if(cx===lx0&&cy===ly0)continue;if(blockSight(cx,cy))return false}return true}
function lightAt(x,y){const i=Math.floor(y)*G.MW+Math.floor(x);return G.lg[i]||0}
function los(x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,n=Math.ceil(Math.hypot(dx,dy)/.2);for(let i=1;i<n;i++){const t=i/n;if(blockSight(Math.floor(x0+dx*t),Math.floor(y0+dy*t)))return false}return true}

/* ===== 経路（格子 A*） ===== */
function astar(sx,sy,tx,ty){const{MW,MH}=G;sx=clamp(Math.floor(sx),0,MW-1);sy=clamp(Math.floor(sy),0,MH-1);tx=clamp(Math.floor(tx),0,MW-1);ty=clamp(Math.floor(ty),0,MH-1);
 const N=MW*MH,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),cl=new Uint8Array(N),s=sy*MW+sx,t=ty*MW+tx,open=[s];g[s]=0;
 const h=n=>{const x=n%MW,y=(n/MW)|0,dx=Math.abs(x-tx),dy=Math.abs(y-ty);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
 let best=s,bh=h(s);
 while(open.length){let bi=0,bf=1e9;for(let i=0;i<open.length;i++){const f=g[open[i]]+h(open[i]);if(f<bf){bf=f;bi=i}}const c=open[bi];open[bi]=open[open.length-1];open.pop();
  if(cl[c])continue;cl[c]=1;if(c===t){best=c;break}const hc=h(c);if(hc<bh){bh=hc;best=c}
  const cx=c%MW,cy=(c/MW)|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=MW||ny>=MH||blockMove(nx,ny))continue;
   if(dx&&dy&&(blockMove(cx+dx,cy)||blockMove(cx,cy+dy)))continue;const n=ny*MW+nx,ng=g[c]+(dx&&dy?1.414:1);if(ng<g[n]){g[n]=ng;from[n]=c;open.push(n)}}}
 const out=[];let c=best;while(c!==s&&c>=0){out.push([c%MW+.5,((c/MW)|0)+.5]);c=from[c]}out.reverse();out.reached=best===t;return out}
function walkLine(x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),n=Math.ceil(d/.1),px=-dy/(d||1)*.3,py=dx/(d||1)*.3;
 for(let i=0;i<=n;i++){const t=i/n,x=x0+dx*t,y=y0+dy*t;if(blockMove(Math.floor(x),Math.floor(y))||blockMove(Math.floor(x+px),Math.floor(y+py))||blockMove(Math.floor(x-px),Math.floor(y-py)))return false}return true}
function pathTo(e,tx,ty){const p=astar(e.x,e.y,tx,ty);// 見通せる所は直線でつなぐ
 const out=[];let cx=e.x,cy=e.y,i=0;while(i<p.length){let j=p.length-1;while(j>i&&!walkLine(cx,cy,p[j][0],p[j][1]))j--;out.push(p[j]);cx=p[j][0];cy=p[j][1];i=j+1}
 out.reached=p.reached;if(p.reached&&out.length&&!blockMove(Math.floor(tx),Math.floor(ty))&&Math.floor(tx)===Math.floor(out[out.length-1][0])&&Math.floor(ty)===Math.floor(out[out.length-1][1]))out[out.length-1]=[tx,ty];return out}
function follow(e,spd,dt){if(!e.path||!e.path.length)return false;let mv=spd*dt;
 while(mv>0&&e.path.length){const[tx,ty]=e.path[0],dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);
  if(d<1e-4){e.path.shift();continue}e.want=Math.atan2(dy,dx);if(d<=mv){e.x=tx;e.y=ty;mv-=d;e.path.shift()}else{e.x+=dx/d*mv;e.y+=dy/d*mv;mv=0}}
 return true}
function standNear(ox,oy,e){// 対象のとなりの立てる場所
 const c=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=ox+dx,y=oy+dy;if(!blockMove(x,y))c.push([x,y,dist(x+.5,y+.5,e.x,e.y)+(dx&&dy?.3:0)])}
 c.sort((a,b)=>a[2]-b[2]);for(const[x,y]of c){const p=astar(e.x,e.y,x+.5,y+.5);if(p.reached)return[x+.5,y+.5]}return null}

/* ===== 音（WebAudio 合成） ===== */
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null}}if(AC&&AC.state==='suspended'){try{AC.resume()}catch(e){}}return AC}
function bus(b){if(!G||!AC)return null;if(!G.master){G.master=AC.createGain();G.master.gain.value=G.mute?0:.8;G.master.connect(AC.destination);G.bgm=AC.createGain();G.bgm.gain.value=.55;G.bgm.connect(G.master)}return b==='bgm'?G.bgm:G.master}
function tone(f,d,type='sine',v=.15,f2,delay=0,b){const a=AC;if(!a||!G)return;const o2=bus(b);if(!o2)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(o2);o.start(t);o.stop(t+d+.05)}
let NB=null;
function noise(d,v=.2,fr=1000,type='lowpass',delay=0,b){const a=AC;if(!a||!G)return;const o2=bus(b);if(!o2)return;if(!NB){NB=a.createBuffer(1,a.sampleRate,a.sampleRate);const ch=NB.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1}
 const s=a.createBufferSource();s.buffer=NB;const f=a.createBiquadFilter();f.type=type;f.frequency.value=fr;const g=a.createGain(),t=a.currentTime+delay;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(o2);s.start(t,Math.random()*.5);s.stop(t+d+.05)}
function snd(n,k){if(!AC||!G||G.mute)return;try{switch(n){
 case'heart':tone(70,.15,'sine',.7,42);tone(60,.13,'sine',.5,38,.16);break;
 case'rise':tone(380+k*900,.08,'triangle',.07,(380+k*900)*1.12);break;
 case'bang':tone(1500,.07,'square',.09);tone(2100,.3,'square',.08,1700,.07);noise(.25,.25,3500,'highpass');break;
 case'alarm':for(let i=0;i<3;i++){tone(880,.16,'sawtooth',.05,null,i*.34);tone(660,.16,'sawtooth',.05,null,i*.34+.17)}break;
 case'down':tone(660,.18,'triangle',.07,440);tone(440,.25,'triangle',.06,330,.16);break;
 case'coin':tone(1320,.08,'square',.05);tone(1760,.18,'square',.05,null,.07);tone(2640,.2,'triangle',.04,null,.15);break;
 case'clack':for(let i=0;i<5;i++)noise(.05,.35,1400+i*120,'bandpass',i*.07);break;
 case'stone':noise(.05,.4,2600,'bandpass');noise(.04,.25,2200,'bandpass',.11);break;
 case'click':tone(2600+Math.random()*600,.025,'square',.025);break;
 case'step':noise(.05,.16,1100,'bandpass');break;
 case'caught':tone(520,.18,'square',.06,260);tone(260,.4,'square',.06,130,.18);break;
 case'win':[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.08,null,i*.1));break;
 case'lose':[392,330,262,196].forEach((f,i)=>tone(f,.35,'triangle',.08,null,i*.18));break;
 case'bark':noise(.12,.5,700,'bandpass');tone(320,.1,'sawtooth',.07,180);noise(.1,.4,700,'bandpass',.18);tone(320,.1,'sawtooth',.06,180,.18);break;
 case'sneeze':noise(.07,.2,2000,'bandpass');noise(.3,.35,1500,'bandpass',.12);break;
 case'mumble':for(let i=0;i<4;i++)tone(200+Math.random()*80,.09,'triangle',.05,null,i*.11);break;
 case'off':tone(300,.12,'sine',.08,120);break;
 case'open':tone(400,.08,'square',.04);tone(600,.12,'square',.04,null,.08);break;
 case'tap':tone(880,.05,'triangle',.05);break;
 case'whoosh':noise(.35,.15,900,'bandpass');break;
 case'talk':tone(500+Math.random()*200,.06,'sine',.04);break;
 case'cloth':noise(.3,.2,600,'lowpass');break;
}}catch(e){}}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function bgmTick(){if(!AC||!G||G.mute||G.phase==='over')return;const lv=G.alert,tempo=[74,92,116,144][lv],sp=60/tempo/4,now=AC.currentTime;
 if(!G.bt||G.bt<now-.3){G.bt=now+.05;G.bs=0}
 while(G.bt<now+.15){const s=G.bs,t=G.bt-now;
  if(lv===0){if(s%16===0)tone(mtof(s%32?33:38),.6,'triangle',.09,null,t,'bgm');if(s%32===4||s%32===22)tone(mtof([62,64,67,69,72][(Math.random()*5)|0]),1.1,'sine',.028,null,t,'bgm')}
  else if(lv===1){if([0,6,8,14].includes(s%16))tone(mtof(s%32<16?38:36),.35,'triangle',.1,null,t,'bgm');if(s%4===2)noise(.03,.05,7000,'highpass',t,'bgm');if(s%32===0)tone(mtof(74),.6,'sine',.025,null,t,'bgm')}
  else if(lv===2){if(s%2===0)tone(mtof([38,38,41,38,43,41,38,36][(s/2)%8|0]),.18,'triangle',.11,null,t,'bgm');if(s%2===1)noise(.025,.06,8000,'highpass',t,'bgm');if(s%4===0)tone(mtof([62,65,69,65][(s/4)%4|0]),.12,'square',.018,null,t,'bgm')}
  else{tone(mtof(s%2?50:38),.1,'sawtooth',.06,null,t,'bgm');if(s%2===0)noise(.02,.07,8000,'highpass',t,'bgm');if(s%8===0){tone(880,.14,'square',.02,null,t,'bgm');tone(932,.14,'square',.02,null,t,'bgm')}}
  G.bs=(G.bs+1)%32;G.bt+=sp}}
function vib(p){if(G&&G.touched&&!G.mute&&navigator.vibrate){try{navigator.vibrate(p)}catch(e){}}}

/* ===== はじめる ===== */
function open(opts,onEnd){if(G)close(true);opts=opts||{};
 const map=(opts.map&&opts.map.grid?opts.map:null)||MAPS.find(m=>m.id===opts.mapId)||MAPS[typeof opts.mapId==='number'?opts.mapId:0]||MAPS[0];
 onEndCb=onEnd||null;
 G={map,t:0,phase:'intro',phaseT:0,alert:clamp(opts.startAlert|0,0,3),acc:0,calm:0,cd:null,dawn:map.dawn||180,slow:0,bang:null,kick:0,banner:null,floats:[],rings:[],stonesF:[],win:[],
  touched:false,mute:false,retreatT:-99,hb:0,hbPulse:0,riseT:0,lastMeter:0,followT:99,aim:false,closed:false,overT:0,res:null,ui:[],reinfN:0,yabaGate:!!((opts.gate&&opts.gate.yaba)||map.yabaGate)};
 G.tune=TUNE[map.tune||map.id]||TUNE.normal;G.hiyari=0;G.maxAlert=G.alert;if(G.alert===3)G.cd=60;
 build(map,opts);
 let team=(opts.team&&opts.team.length?opts.team:[{id:'t1',name:'あおい',job:'scout'},{id:'t2',name:'けんた',job:'lock'},{id:'t3',name:'ゆい',job:'hunter'},{id:'t4',name:'そうた',job:'decoy'}]).slice(0,4);
 const HAIR=['#3a2a1a','#7a4a2a','#2a2a3a','#b07a3a','#5a3a5a','#1a1a1a'];
 G.team=team.map((t,i)=>{const s=map.start[i%map.start.length];return{id:t.id!=null?t.id:'m'+i,name:t.name||('メンバー'+(i+1)),job:JOBS[t.job]?t.job:'scout',yaba:!!t.yaba,x:s[0]+.5,y:s[1]+.5,path:[],run:false,still:1,hidden:false,moving:false,st:'on',gold:0,rec:[],task:null,dir:0,want:0,anim:Math.random()*5,stepT:0,left:false,yt:rnd(14,24),bubble:null,hair:HAIR[i%HAIR.length],ct:0,sk:SKILLS[t.sk]?t.sk:null,skN:SKILLS[t.sk]?(t.sk==='stone'?0:1)+(t.lead?1:0):0,lead:!!t.lead,inv:0,quiet:0}});
 G.stones+=G.team.filter(m=>m.sk==='stone'&&m.lead).length;
 G.sel=0;
 G.npc=!!opts.npc;G.gang=opts.gang||'';G.hasScout=!G.npc&&G.team.some(m=>m.job==='scout');G.skew=G.hasScout&&G.team.some(m=>m.yaba);
 // 見張り
 G.guards=[];map.guards.forEach(d=>addGuard(d));
 if(G.yabaGate){const gs=G.guards.filter(g=>g.gate);gs.forEach(g=>{g.yaba=true;g.yt=rnd(4,9)});if(gs.length>=2){gs[0].partner=gs[1];gs[1].partner=gs[0]}}
 // 下見の情報
 if(G.hasScout){G.traps.forEach(t=>t.known=true);if(G.skew&&G.traps.length){const t=G.traps[0];t.known=false;t.fake=[t.x+(Math.random()<.5?2:-2),t.y+1]}}
 G.preview=G.guards.map((g,i)=>{const pts=[];let cur={x:g.route[0][0],y:g.route[0][1]};const R=g.mode==='loop'?g.route.concat([g.route[0]]):g.route;for(let k=1;k<R.length;k++){const p=astar(cur.x,cur.y,R[k][0],R[k][1]);pts.push(...p);cur={x:R[k][0],y:R[k][1]}}
  const off=G.skew&&i===1?[1.5,1.5]:[0,0];return{g,pts:[[g.route[0][0],g.route[0][1]]].concat(pts).map(p=>[p[0]+off[0],p[1]+off[1]])}});
 // canvas
 cv=document.createElement('canvas');cv.id='stealthCv';cv.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99999;touch-action:none;background:#0b0f22;display:block;user-select:none;-webkit-user-select:none';
 document.body.appendChild(cv);ctx=cv.getContext('2d');lc=document.createElement('canvas');lx=lc.getContext('2d');
 cv.addEventListener('pointerdown',pDown);cv.addEventListener('pointermove',pMove);cv.addEventListener('pointerup',pUp);cv.addEventListener('pointercancel',pUp);
 cv.addEventListener('wheel',onWheel,{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('resize',resize);resize();
 makeGround();makeStatic();
 const m0=G.team[0];lookAt(m0.x+3,m0.y-1);cam.z=clamp(1.05,G.zMin,G.zMax);
 G.introT=6.5;lastT=performance.now();raf=requestAnimationFrame(loop);
 return true}
function addGuard(d,at){const r0=at||d.route[0];const g={kind:d.kind||'guard',x:r0[0]+.5,y:r0[1]+.5,dir:0,want:0,route:d.route.map(p=>[p[0]+.5,p[1]+.5]),mode:d.mode||'loop',wi:0,wd:1,path:[],wait:0,waitN:d.wait||0,st:'patrol',meter:0,sx:0,sy:0,tgt:null,lost:0,timer:0,
  look:d.look?[d.look[0]*D2R,d.look[1]*D2R]:null,per:d.per||5,lookT:Math.random()*5,gate:!!d.gate,yaba:false,ys:null,yt:99,partner:null,bubble:null,anim:Math.random()*5,ex:0,repath:0,q:0};
 if(g.route.length>1){const dx=g.route[1][0]-g.route[0][0],dy=g.route[1][1]-g.route[0][1];g.dir=g.want=Math.atan2(dy,dx)}else if(g.look)g.dir=g.want=(g.look[0]+g.look[1])/2;
 if(at){g.st='ret';g.path=pathTo(g,g.route[0][0],g.route[0][1])}
 G.guards.push(g);return g}
function close(silent){cancelAnimationFrame(raf);raf=0;if(cv){cv.remove();cv=null}window.removeEventListener('resize',resize);
 if(G&&G.master){try{const m=G.master;m.gain.setTargetAtTime(0,AC.currentTime,.05);setTimeout(()=>{try{m.disconnect()}catch(e){}},400)}catch(e){}}
 G=null}
function finish(){const r=G.res;close();if(onEndCb){const f=onEndCb;onEndCb=null;try{f(r)}catch(e){console.error(e)}}}

/* ===== 画面・カメラ ===== */
function resize(){if(!cv)return;const iw=innerWidth,ih=innerHeight;ROT=ih>iw;W=iw;H=ih;DPR=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);lc.width=Math.ceil(W/2);lc.height=Math.ceil(H/2);
 const mw=(G.MW+G.MH)*TW/2,mh=(G.MW+G.MH)*TH/2;G.zMin=Math.max(.35,Math.min(W/mw,H/mh)*.95);G.zMax=2.2;cam.z=clamp(cam.z,G.zMin,G.zMax);clampCam()}
function clampCam(){const ax=-G.MH*TW/2,bx=G.MW*TW/2,by=(G.MW+G.MH)*TH/2;cam.x=clamp(cam.x,ax+40,bx-40);cam.y=clamp(cam.y,-20,by+20)}
function lookAt(gx,gy){const[wx,wy]=P(gx,gy);cam.x=wx;cam.y=wy;clampCam()}
function ecam(){// 「！」の瞬間のズーム
 const k=G.kick;if(k<=0||!G.bang)return{x:cam.x,y:cam.y,z:cam.z};const[bx,by]=P(G.bang.x,G.bang.y);return{x:cam.x+(bx-cam.x)*.45*k,y:cam.y+(by-cam.y)*.45*k,z:cam.z*(1+.3*k)}}
function g2s(gx,gy,z=0){const c=G.ec||cam,[wx,wy]=P(gx,gy,z);return[(wx-c.x)*c.z+W/2,(wy-c.y)*c.z+H/2]}
function s2g(sx,sy,z=0){const c=G.ec||cam,wx=(sx-W/2)/c.z+c.x,wy=(sy-H/2)/c.z+c.y+z;return[(wx/(TW/2)+wy/(TH/2))/2,(wy/(TH/2)-wx/(TW/2))/2]}

/* ===== 入力 ===== */
const ptr=new Map();let gs=null,lastTap=null;
function ev(e){return[e.clientX,e.clientY]}
function pDown(e){e.preventDefault();if(!G)return;G.touched=true;ac();bus();try{cv.setPointerCapture(e.pointerId)}catch(_){}
 const[x,y]=ev(e);ptr.set(e.pointerId,{x,y});
 if(ptr.size===2){const[a,b]=[...ptr.values()];if(gs)clearTimeout(gs.holdT);gs={type:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,z0:cam.z,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,cx:cam.x,cy:cam.y};return}
 gs={type:'tap',sx:x,sy:y,x,y,cx:cam.x,cy:cam.y,t:performance.now()};
 if(G.phase==='play'&&!hitUI(x,y,true)){gs.holdT=setTimeout(()=>{if(gs&&gs.type==='tap'){gs.type='hold';onHold(gs.sx,gs.sy)}},380)}}
function pMove(e){const p=ptr.get(e.pointerId);if(!p||!G)return;const[x,y]=ev(e);p.x=x;p.y=y;if(!gs)return;
 if(gs.type==='pinch'&&ptr.size>=2){const[a,b]=[...ptr.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,wx=(gs.mx-W/2)/gs.z0+gs.cx,wy=(gs.my-H/2)/gs.z0+gs.cy;cam.z=clamp(gs.z0*d/gs.d0,G.zMin,G.zMax);cam.x=wx-(mx-W/2)/cam.z;cam.y=wy-(my-H/2)/cam.z;clampCam();G.followT=0;return}
 gs.x=x;gs.y=y;const dx=x-gs.sx,dy=y-gs.sy;
 if(gs.type==='tap'&&Math.hypot(dx,dy)>10){gs.type='pan';clearTimeout(gs.holdT)}
 if(gs.type==='pan'){cam.x=gs.cx-dx/cam.z;cam.y=gs.cy-dy/cam.z;clampCam();G.followT=0}}
function pUp(e){const had=ptr.delete(e.pointerId);if(!gs||!had||!G)return;clearTimeout(gs.holdT);
 if(gs.type==='pinch'){if(ptr.size===0)gs=null;return}
 if(gs.type==='tap')onTap(gs.sx,gs.sy);
 if(gs.type==='hold')G.holdObj=null;
 gs=null}
function onWheel(e){e.preventDefault();if(!G)return;const wx=(e.clientX-W/2)/cam.z+cam.x,wy=(e.clientY-H/2)/cam.z+cam.y;cam.z=clamp(cam.z*Math.exp(-e.deltaY*.0015),G.zMin,G.zMax);cam.x=wx-(e.clientX-W/2)/cam.z;cam.y=wy-(e.clientY-H/2)/cam.z;clampCam();G.followT=0}
function hitUI(x,y,peek){for(let i=G.ui.length-1;i>=0;i--){const u=G.ui[i];if(x>=u.x&&x<=u.x+u.w&&y>=u.y&&y<=u.y+u.h){if(!peek)u.fn(x,y);return true}}return false}
function onTap(x,y){
 if(ROT)return;
 if(G.phase==='intro'){G.phase=G.hasScout?'preview':'play';G.phaseT=0;snd('tap');if(!G.hasScout&&!G.npc)banner('下見役がいないので、見張りの動きは分からない…',3);return}
 if(G.phase==='preview'){startPlay();snd('tap');return}
 if(hitUI(x,y))return;
 if(G.phase!=='play'||G.npc)return;
 const m=G.team[G.sel];if(!m||m.st!=='on')return;
 let[gx,gy]=s2g(x,y);
 if(G.aim==='arrow'){shootLamp(m,gx,gy);G.aim=false;return}
 if(G.aim){throwStone(m,gx,gy);G.aim=false;return}
 const now=performance.now(),dbl=lastTap&&now-lastTap.t<340&&Math.hypot(x-lastTap.x,y-lastTap.y)<44;
 lastTap=dbl?null:{t:now,x,y};
 moveMember(m,gx,gy,dbl);
}
function moveMember(m,gx,gy,run){m.task=null;m.working=false;const p=pathTo(m,gx,gy);m.path=p;m.run=!!run&&p.length>0;
 G.mark={x:p.length?p[p.length-1][0]:gx,y:p.length?p[p.length-1][1]:gy,t:0,run:m.run,ok:p.reached};G.followT=99;if(run)snd('whoosh')}
function pickObj(x,y){// 長押しで触れる物
 const cand=[];const add=(o,ox,oy,z)=>cand.push({o,ox,oy,z});
 G.doors.forEach(d=>{if(!d.open)add(d,d.x+.5,d.y+.5,14)});G.safes.forEach(s=>{if(!s.open)add(s,s.x+.5,s.y+.5,10)});
 G.lights.forEach(l=>{if(l.on)add(l,l.x,l.y,l.kind==='lamp'?30:8)});G.crystals.forEach(c=>add(c,c.x,c.y,26));
 G.emps.forEach(e=>{if(e.st==='idle')add(e,e.x,e.y,14)});
 let best=null,bd=1e9;for(const c of cand){const[sx,sy]=g2s(c.ox,c.oy,c.z),[fx,fy]=g2s(c.ox,c.oy,0);const d=Math.min(Math.hypot(sx-x,sy-y),Math.hypot(fx-x,fy-y));const lim=40*Math.max(.7,(G.ec||cam).z);if(d<lim&&d<bd){bd=d;best=c.o}}return best}
function onHold(x,y){if(G.npc)return;const m=G.team[G.sel];if(!m||m.st!=='on')return;const o=pickObj(x,y);
 if(!o){return}
 if(o.kind==='fire'){banner('かがり火は消せない',2);return}
 if(o.kind==='crystal'&&m.job!=='lock'){banner('水晶に布をかぶせられるのは鍵師だけ',2.2);return}
 if(o.kind==='emp'&&m.job!=='hunter'){banner('引き抜きはヘッドハンターだけ',2.2);return}
 if(o.kind==='crystal'&&o.cover>0){banner('もう布をかぶせてある',1.6);return}
 const ox=o.cx!=null?o.cx:Math.floor(o.x),oy=o.cy!=null?o.cy:Math.floor(o.y);
 const st=standNear(ox,oy,m);if(!st){banner('そこには近づけない',1.6);return}
 m.task={o,kind:o.kind};m.run=false;m.working=false;m.path=dist(m.x,m.y,ox+.5,oy+.5)<1.6?[]:pathTo(m,st[0],st[1]);G.holdObj=o;G.mark=null;snd('tap');vib(10)}
function need(kind,m){const L=m.job==='lock';return kind==='door'?(L?1.4:5):kind==='safe'?(L?2.6:7):kind==='lamp'?1.1:kind==='crystal'?1.5:kind==='emp'?4.2:1}
function throwStone(m,gx,gy){if(G.stones<=0)return;let dx=gx-m.x,dy=gy-m.y,d=Math.hypot(dx,dy);if(d<.5)return;if(d>7){gx=m.x+dx/d*7;gy=m.y+dy/d*7;d=7}
 G.stones--;G.stonesF.push({x0:m.x,y0:m.y,x1:gx,y1:gy,t:0,T:.35+d*.06});snd('whoosh');m.want=Math.atan2(dy,dx);banner('石を投げた！ あと'+G.stones+'個',1.4)}

function shootLamp(m,gx,gy){let best=null,bd=2.2;for(const l of G.lights){if(l.kind!=='lamp'||!l.on)continue;const d=dist(l.x,l.y,gx,gy);if(d<bd){bd=d;best=l}}
 if(!best){banner('街灯をねらってタップしてね',1.6);return}if(dist(m.x,m.y,best.x,best.y)>8.5){banner('遠すぎて届かない（8マスまで）',1.6);return}
 m.skN--;best.on=false;calcLight();snd('whoosh');setTimeout(()=>G&&snd('off'),250);m.want=Math.atan2(best.y-m.y,best.x-m.x);floatT(best.x,best.y,'ヒュッ…ふっ','#cfd8ff',40);banner(m.name+' が矢で灯りを消した',1.8,'#d8ffd0')}
function useSkill(m){const k=m.sk,S=SKILLS[k];if(!S)return;if(k==='stone'){if(G.stones<=0){banner('もう石がない',1.5);return}G.aim=G.aim?false:true;snd('tap');return}
 if(k==='lockfast'){banner(m.name+'：'+S.d,1.8);return}
 if(m.skN<=0){banner('もう使えない',1.5);return}
 if((k==='shadow'&&m.inv>0)||(k==='wind'&&m.quiet>0)){banner('まだ効いている',1.2);return}
 if(S.aim){G.aim=G.aim==='arrow'?false:'arrow';snd('tap');return}
 if(k==='shadow'){m.skN--;m.inv=5;snd('whoosh');floatT(m.x,m.y,'影渡り','#c8b0ff',36);banner(m.name+' が影にとけた（5秒）',1.8,'#d8c8ff');for(const g of G.guards)if(g.tgt===m&&g.st!=='chase'){g.meter=0}}
 else if(k==='wind'){m.skN--;m.quiet=8;snd('whoosh');floatT(m.x,m.y,'そよ…','#b0ffe0',36);banner('8秒間、走っても足音がしない',1.8,'#c8ffe8')}
 else if(k==='bread'){const ds=G.guards.filter(g=>g.kind==='dog'&&g.st!=='chase'&&dist(g.x,g.y,m.x,m.y)<5);if(!ds.length){banner('近くに番犬がいない（5マス以内）',1.6);return}m.skN--;
  ds.forEach(g=>{g.st='patrol';g.meter=0;g.ys='sleep';g.yd=15;g.path=[];say(g,'もぐもぐ♪',2.5)});snd('ok');banner('番犬がパンに夢中！（15秒）',1.8,'#ffe8b0')}
 else if(k==='mine'){let g=null,bd=1.7;for(const o of G.guards){if(o.kind!=='guard'||o.st==='chase'||o.ys==='sleep')continue;const d=dist(o.x,o.y,m.x,m.y);if(d<bd){bd=d;g=o}}
  if(!g){banner('となりに見張りがいない（追われている時は使えない）',1.8);return}m.skN--;g.st='patrol';g.meter=0;g.tgt=null;g.ys='sleep';g.yd=20;g.path=[];say(g,'きゅう…',2.4);snd('caught');floatT(g.x,g.y,'峰打ち！','#ffe27a',40);banner('見張りが眠った（20秒）',1.8,'#ffe8b0')}
 else if(k==='bell'){if(G.alert<=0){banner('今は警戒していない',1.5);return}m.skN--;G.acc=0;G.calm=0;for(const g of G.guards)if(g.st!=='chase')g.meter=0;setAlert(G.alert-1,true);if(G.alert<3&&!G.closed)G.cd=null;snd('ok');floatT(m.x,m.y,'りん…','#fff6c0',40);banner('鈴の音で、見張りが落ち着いた',2,'#fff2b0')}}

/* ===== 更新 ===== */
function banner(t,s=2.2,c){G.banner={t,s,T:s,c:c||'#fff'}}
function floatT(x,y,t,c='#fff',z=40){G.floats.push({x,y,z,t,c,a:0})}
function say(e,t,s=2){e.bubble={t,s}}
function emit(x,y,r,src){G.rings.push({x,y,r,t:0,c:src==='run'?'255,220,140':'255,120,90'});
 for(const g of G.guards){if(g.st==='chase'||g.st==='caught')continue;if(g.ys==='sleep'&&r<6)continue;
  const d=dist(g.x,g.y,x,y),rr=r*(g.kind==='dog'?1.6:1)*(los(g.x,g.y,x,y)?1:.65);
  if(d<rr){if(g.ys){endYaba(g)}investigate(g,x,y);say(g,g.kind==='dog'?'ウゥ…':'ん？ 音が…',1.6);if(g.kind==='dog')snd('bark')}}}
function investigate(g,x,y,fast){g.st='inv';g.gx=x;g.gy=y;g.path=pathTo(g,x,y);g.q=1;g.fast=!!fast;g.timer=0}
function endYaba(g){if(!g.ys)return;g.ys=null;g.yt=rnd(9,15);g.st='ret';g.path=retPath(g)}
function retPath(g){const p=g.mode==='post'?g.route[0]:g.route[g.wi%g.route.length];return pathTo(g,p[0],p[1])}
function gRange(g){return(g.kind==='dog'?3.4:5.4)*(1+.1*G.alert)*G.tune.R}
function gFov(g){return((g.kind==='dog'?52:72)+8*G.alert)*D2R}
function gSpd(g){return(g.kind==='dog'?1.7:1.25)*(1+.14*G.alert)}

function update(dt){G.t+=dt;
 if(G.phase==='intro'){G.introT-=dt;if(G.introT<=0){G.phase=G.hasScout?'preview':'play';G.phaseT=0;if(!G.hasScout&&!G.npc)banner('下見役がいないので、見張りの動きは分からない…',3)}animIdle(dt);return}
 if(G.phase==='preview'){G.phaseT+=dt;if(!G.pvCam){G.pvCam={x:cam.x,y:cam.y,z:cam.z};lookAt(G.MW/2,G.MH/2);cam.z=G.zMin}if(G.phaseT>6)startPlay();animIdle(dt);return}
 if(G.pvCam)startPlay();
 if(G.phase==='over'){G.overT+=dt;animIdle(dt);return}
 // スロー
 const real=dt;if(G.slow>0){G.slow-=real;dt*=.22}G.kick=Math.max(0,G.slow>0?Math.min(1,G.kick+real*6):G.kick-real*2.5);
 if(G.bang)G.bang.t+=real;
 G.followT+=real;
 G.dawn-=dt;if(G.dawn<=0&&!G.dawned){G.dawned=true;banner('夜が明けてきた！ 見張りが本気になった',3,'#ffd0a0');setAlert(3)}
 if(G.cd!=null&&!G.closed){G.cd-=dt;if(G.cd<=0){closeExits()}}
 if(G.npc)npcTick(dt);
 for(const m of G.team)updMember(m,dt);
 rescueTick(dt);
 if(!G.frozen)for(const g of G.guards)updGuard(g,dt);
 for(const c of G.crystals)updCrystal(c,dt);
 detect(dt);
 for(const e of G.emps)updEmp(e,dt);
 for(const s of G.stonesF){s.t+=dt;if(s.t>=s.T&&!s.done){s.done=true;snd('stone');emit(s.x1,s.y1,5.5,'stone');floatT(s.x1,s.y1,'コツン',  '#ffe9a0',10)}}
 G.stonesF=G.stonesF.filter(s=>s.t<s.T+.6);
 // 警戒が下がる
 const busy=G.guards.some(g=>g.st==='chase'||g.meter>.05||(g.st==='inv'&&g.fast));
 if(busy)G.calm=0;else if(G.alert>0){G.calm+=dt;const nd=[0,12,16,26][G.alert];if(G.calm>=nd&&!(G.dawned&&G.alert===3)){G.calm=0;setAlert(G.alert-1,true)}}
 // 終わり
 if(!G.team.some(m=>m.st==='on')){if(!G.endT)G.endT=0;G.endT+=real;if(G.endT>1.2)endGame()}
 thrill(real,dt);animIdle(dt)}
function startPlay(){G.phase='play';if(G.pvCam){cam.x=G.pvCam.x;cam.y=G.pvCam.y;cam.z=G.pvCam.z;G.pvCam=null}}
function animIdle(dt){for(const f of G.floats){f.a+=dt}G.floats=G.floats.filter(f=>f.a<1.6);for(const r of G.rings)r.t+=dt;G.rings=G.rings.filter(r=>r.t<1);
 for(const e of[...G.team,...G.guards,...G.emps]){e.anim+=dt;if(e.bubble){e.bubble.s-=dt;if(e.bubble.s<=0)e.bubble=null}}
 if(G.banner){G.banner.s-=dt;if(G.banner.s<=0)G.banner=null}
 if(G.mark)G.mark.t+=dt;
 for(const c of G.crystals)c.t+=dt}

function npcTick(dt){for(const m of G.team){if(m.st!=='on')continue;
 const chased=G.guards.some(g=>g.st==='chase'&&g.tgt===m);const ex=G.exits.reduce((a,e)=>dist(m.x,m.y,e.x+.5,e.y+.5)<dist(m.x,m.y,a.x+.5,a.y+.5)?e:a,G.exits[0]);
 if(chased&&!m.flee){m.flee=1;moveMember(m,ex.x+.5,ex.y+.5,true);say(m,'まずい！',1.4);continue}
 if(m.task||m.path.length){continue}
 m.wt=(m.wt||rnd(.4,1.6))-dt;if(m.wt>0)continue;m.wt=rnd(.6,1.8);
 const sf=G.safes.filter(o=>!o.open).sort((a,b)=>dist(m.x,m.y,a.x,a.y)-dist(m.x,m.y,b.x,b.y))[0];
 if(m.gold>0||!sf||m.flee){moveMember(m,ex.x+.5,ex.y+.5,false);continue}
 const st=standNear(sf.x,sf.y,m);if(!st){moveMember(m,ex.x+.5,ex.y+.5,false);continue}
 // 1人目は金庫へ、ほかはすこし遅れて別の道（建物の影）を通る
 if(m!==G.team.find(t=>t.st==='on'&&!t.gold)&&!m.side){m.side=1;const a=Math.random()*6.28;const tx=clamp(Math.round(sf.x+Math.cos(a)*5),1,G.MW-2),ty=clamp(Math.round(sf.y+Math.sin(a)*5),1,G.MH-2);moveMember(m,tx+.5,ty+.5,false);continue}
 m.task={o:sf,kind:'safe'};m.run=false;m.working=false;m.path=dist(m.x,m.y,sf.x+.5,sf.y+.5)<1.6?[]:pathTo(m,st[0],st[1])}}
function rescueTick(dt){if(G.closed)return;for(const c of G.team){if(c.st!=='caught'||c.saved){continue}
 const h=G.team.find(m=>m.st==='on'&&!m.moving&&dist(m.x,m.y,c.x,c.y)<1.1);
 const watched=G.guards.some(g=>g.st!=='caught'&&g.ys!=='sleep'&&dist(g.x,g.y,c.x,c.y)<1.6);
 if(h&&!watched){c.resc=(c.resc||0)+dt;if(c.resc>=2){c.st='on';c.saved=true;c.resc=0;c.path=[];c.task=null;c.still=1;floatT(c.x,c.y,'助けた！','#8fffb0',40);snd('ok');banner(h.name+' が '+c.name+' の縄をほどいた！（助けられるのは1回だけ）',2.4,'#c8ffd0')}}
 else if(c.resc)c.resc=Math.max(0,c.resc-dt)}}
function updMember(m,dt){if(m.st!=='on')return;
 const t=m.task;m.working=false;
 if(t){const o=t.o,ox=o.cx!=null?o.cx+.5:(o.kind==='emp'?o.x:Math.floor(o.x)+.5),oy=o.cy!=null?o.cy+.5:(o.kind==='emp'?o.y:Math.floor(o.y)+.5);
  const done=(o.kind==='door'&&o.open)||(o.kind==='safe'&&o.open)||(o.kind==='lamp'&&!o.on)||(o.kind==='crystal'&&o.cover>0)||(o.kind==='emp'&&o.st!=='idle');
  if(done)m.task=null;
  else if(!m.path.length){if(dist(m.x,m.y,ox,oy)<=1.7){m.working=true;m.want=Math.atan2(oy-m.y,ox-m.x);o.prog=(o.prog||0)+dt;o.wk=.2;
    m.ct-=dt;if(m.ct<=0){m.ct=o.kind==='emp'?.35:.22;snd(o.kind==='emp'?'talk':o.kind==='crystal'?'cloth':'click')}
    if(o.kind==='emp'&&!o.talker){o.talker=m}
    if(o.prog>=need(o.kind,m))complete(m,o)}
   else{const st=standNear(o.cx!=null?o.cx:Math.floor(o.x),o.cy!=null?o.cy:Math.floor(o.y),m);if(st)m.path=pathTo(m,st[0],st[1]);if(!st||!m.path.length){m.task=null;banner('そこには近づけない',1.6)}}}}
 const spd=m.run?3.5:1.55,mv=follow(m,spd,dt);m.moving=mv;
 if(m.inv>0)m.inv-=dt;if(m.quiet>0)m.quiet-=dt;
 if(mv){m.still=0;m.stepT-=dt;if(m.run&&!(m.quiet>0)&&m.stepT<=0){m.stepT=.33;snd('step');emit(m.x,m.y,4.2,'run')}}
 else{m.still+=dt;if(m.run)m.run=false}
 m.dir=turn(m.dir,m.want,dt*10);
 const hk=hideKind(m.x,m.y);m.hidden=hk===1?!m.run:(hk===2||hk===3)?m.still>.3:false;
 // 鳴子
 const cx=Math.floor(m.x),cy=Math.floor(m.y);
 for(const tr of G.traps){if(tr.sprung)continue;if(!tr.known&&dist(m.x,m.y,tr.x+.5,tr.y+.5)<1.4){tr.known=true;tr.fake=null;floatT(tr.x+.5,tr.y+.5,'鳴子だ！','#ffd27a',10)}
  if(tr.x===cx&&tr.y===cy){tr.sprung=true;tr.known=true;snd('clack');emit(tr.x+.5,tr.y+.5,7.5,'trap');say(m,'しまった！',1.6);floatT(tr.x+.5,tr.y+.5,'カラカラカラ！','#ff9a7a',20);vib(80)}}
 // 出口
 const ed=Math.min(...G.exits.map(e=>dist(m.x,m.y,e.x+.5,e.y+.5)));if(ed>2.6)m.left=true;
 if(G.boss.length&&cc(cx,cy)==='B'&&!G.closed){m.st='boss';m.path=[];floatT(m.x,m.y,'ボスの間へ！','#ffd27a');snd('ok');banner(m.name+' がボスの間に着いた！',2.2,'#ffe27a');pickNext()}
 if(isExit(m.x,m.y)&&m.left&&!G.closed){m.st='esc';m.path=[];floatT(m.x,m.y,'脱出！','#8ff0a8');snd('ok');snd('coin');banner(m.name+' が脱出した'+(m.gold?'（'+fmtG(m.gold)+'）':''),2.2,'#a8ffc0');pickNext()}
 // ヤバ社員（味方）の勝手な音
 if(m.yaba){m.yt-=dt;if(m.yt<=0){m.yt=rnd(16,28);const l=YABA_LINES[(Math.random()*YABA_LINES.length)|0];say(m,l,2.4);snd(l.startsWith('ヘック')?'sneeze':'mumble');emit(m.x,m.y,4.6,'yaba')}}}
function complete(m,o){o.prog=0;m.task=null;m.working=false;G.holdObj=null;
 if(o.kind==='door'){o.open=true;snd('open');floatT(o.x+.5,o.y+.5,'カチャ','#ffe9a0',20);emit(o.x+.5,o.y+.5,2,'door')}
 else if(o.kind==='safe'){o.open=true;m.gold+=o.gold;snd('coin');if(window.coinRain&&!G.npc){try{const q=g2s(o.x+.5,o.y+.5);coinRain(o.gold,{x:q[0],y:q[1],noText:true})}catch(e){}}floatT(o.x+.5,o.y+.5,'+'+fmtG(o.gold),'#ffd84a',24);banner(m.name+' が '+fmtG(o.gold)+' を手に入れた！ '+(G.map.goal==='boss'?'ボスの間へ！':'出口へ！'),2.6,'#ffe27a');vib(30)}
 else if(o.kind==='lamp'){o.on=false;calcLight();snd('off');floatT(o.x,o.y,'ふっ','#cfd8ff',30);
  const ng=G.guards.filter(g=>g.st!=='chase'&&g.kind==='guard'&&!g.ys).sort((a,b)=>dist(a.x,a.y,o.x,o.y)-dist(b.x,b.y,o.x,o.y))[0];
  if(ng&&dist(ng.x,ng.y,o.x,o.y)<11&&Math.random()<.65){setTimeout(()=>{if(G&&ng.st!=='chase'){investigate(ng,o.x,o.y);say(ng,'あれ？ 明かりが…',2)}},2200)}}
 else if(o.kind==='crystal'){o.cover=22;snd('cloth');floatT(o.x,o.y,'布をかぶせた','#e0d0ff',30)}
 else if(o.kind==='emp'){o.st='join';o.talker=null;m.rec.push(o.name);snd('win');floatT(o.x,o.y,'引き抜き成功！','#e0b0ff',34);say(o,'出口で待ってます！',2.4);banner(o.name+' がこちらにつくことになった',2.6,'#e8c8ff');
  const ex=G.exits[0];o.path=pathTo(o,ex.x+.5,ex.y+.5)}}
function pickNext(){const cur=G.team[G.sel];if(cur&&cur.st==='on')return;const i=G.team.findIndex(m=>m.st==='on');if(i>=0)G.sel=i}
function updEmp(e,dt){if(e.st==='idle'&&e.talker&&e.prog>0){const h=e.talker;if(G.guards.some(g=>(g.st==='chase'&&g.tgt===h)||(g.meter>.35&&dist(g.sx,g.sy,h.x,h.y)<1.5))){e.st='refused';e.prog=0;e.talker=null;if(h.task&&h.task.o===e)h.task=null;say(e,'えっ、だれ!? 見張りさーん！',2.4);emit(e.x,e.y,5,'emp');snd('bang');banner('引き抜き失敗…話しているところを見られた',2.6,'#ffb0b0');const a=Math.random()*TAU;e.path=pathTo(e,e.x+Math.cos(a)*3,e.y+Math.sin(a)*3)}}
if(e.st==='join'){follow(e,1.8,dt);if(!e.path.length)e.st='gone'}
 if(e.st==='idle'){if(e.wk>0)e.wk-=dt;else if(e.prog>0){e.prog=Math.max(0,e.prog-dt*.5);e.talker=null}
  if(!e.bubble&&Math.random()<dt*.06)say(e,['まだ残業…','この帳簿、合わない…','あと少し…','ねむい…'][(Math.random()*4)|0],2.2)}
 if(e.st==='refused'&&e.path.length)follow(e,1.6,dt)}

function updGuard(g,dt){if(g.st==='caught'){return}
 const sp=gSpd(g);let moving=false;
 // ヤバ門番の「すき」
 if(g.yaba&&!g.ys&&g.st==='patrol'){g.yt-=dt;if(g.yt<=0){const r=Math.random();
   if(g.partner&&!g.partner.ys&&g.partner.st==='patrol'&&r<.45){const p=g.partner,mx=(g.x+p.x)/2,my=(g.y+p.y)/2;const c=standNear(Math.floor(mx),Math.floor(my),g)||[g.x,g.y];
     [g,p].forEach((q,i)=>{q.ys='gossip';q.yd=rnd(9,12);q.path=pathTo(q,c[0]+(i?.9:0),c[1]+(i?.4:0))});}
   else if(r<.75){g.ys='sleep';g.yd=rnd(8,11);g.path=[];say(g,'Zzz…',2)}
   else{g.ys='away';g.yd=rnd(9,12);const a=Math.random()*TAU;let tx=g.x+Math.cos(a)*6,ty=g.y+Math.sin(a)*6;g.path=pathTo(g,tx,ty);say(g,'ちょっと休憩〜',2)}}}
 if(g.ys){if(g.st!=='patrol'&&g.st!=='ret'){g.ys=null}else{
   if(follow(g,sp*.8,dt))moving=true;else{g.yd-=dt;
    if(g.ys==='gossip'&&g.partner){g.want=Math.atan2(g.partner.y-g.y,g.partner.x-g.x);if(!g.bubble&&Math.random()<dt*.9)say(g,GOSSIP[(Math.random()*GOSSIP.length)|0],1.5)}
    if(g.ys==='away')g.want=g.dir+Math.sin(g.anim*.5)*.02+.3*dt;
    if(g.ys==='sleep'&&!g.bubble)say(g,'Zzz…',2)}
   if(g.yd<=0)endYaba(g);g.dir=turn(g.dir,g.want,dt*3);g.mv=moving;return}}
 switch(g.st){
  case'patrol':
   if(g.mode==='post'){const p=g.route[0];if(dist(g.x,g.y,p[0],p[1])>.15){if(!g.path.length)g.path=pathTo(g,p[0],p[1]);moving=follow(g,sp,dt)}else{g.lookT+=dt;const[a0,a1]=g.look||[g.dir-.6,g.dir+.6],mid=(a0+a1)/2,amp=angN(a1-a0)/2;g.want=mid+amp*Math.sin(g.lookT*TAU/g.per)}}
   else{if(g.wait>0){g.wait-=dt;g.want=g.dir+Math.sin(g.anim*2)*.05}
    else if(!g.path.length){if(g.route.length>1){if(g.mode==='ping'){if(g.wi+g.wd>=g.route.length||g.wi+g.wd<0){g.wd*=-1;g.wait=g.waitN}g.wi+=g.wd}else{g.wi=(g.wi+1)%g.route.length;g.wait=g.waitN*.5}
      const p=g.route[g.wi];g.path=pathTo(g,p[0],p[1])}}
    else moving=follow(g,sp,dt)}
   break;
  case'sus':{g.want=Math.atan2(g.sy-g.y,g.sx-g.x);if(g.meter>.42&&dist(g.x,g.y,g.sx,g.sy)>1){g.repath-=dt;if(g.repath<=0||!g.path.length){g.repath=.5;g.path=pathTo(g,g.sx,g.sy)}moving=follow(g,sp*.6,dt)}
   if(g.meter<=0){g.st='look';g.timer=1.6;g.path=[]}break}
  case'inv':{if(follow(g,sp*(g.fast?2:1.2),dt))moving=true;else{g.st='look';g.timer=3;g.q=0}break}
  case'chase':{g.repath-=dt;if(g.repath<=0){g.repath=.3;g.path=pathTo(g,g.gx,g.gy)}moving=follow(g,sp*(g.kind==='dog'?1.95:2.3),dt);
   g.lost+=dt;if((!moving&&g.lost>.4)||g.lost>6){g.st='search';g.timer=5;g.meter=0;g.path=[];g.tgt=null;say(g,g.kind==='dog'?'クゥン？':'どこだ…？',1.8)}break}
  case'search':{g.timer-=dt;if(!g.path.length&&Math.random()<dt*.9){const a=Math.random()*TAU;g.path=pathTo(g,g.x+Math.cos(a)*2,g.y+Math.sin(a)*2)}if(follow(g,sp*.9,dt))moving=true;else g.want=g.dir+dt*2.2;if(g.timer<=0){g.st='ret';g.path=retPath(g)}break}
  case'look':{g.timer-=dt;g.want=g.dir+Math.sin(g.timer*2.5)*.08+dt*1.6;if(g.timer<=0){g.st='ret';g.q=0;g.path=retPath(g)}break}
  case'ret':{if(follow(g,sp,dt))moving=true;else{g.st='patrol';g.path=[]}break}}
 g.mv=moving;g.dir=turn(g.dir,g.want,dt*(g.st==='chase'?7:3.2))}
function updCrystal(c,dt){if(c.cover>0){c.cover-=dt;if(c.cover<=0){c.cover=0;floatT(c.x,c.y,'布が落ちた','#e0d0ff',30)}return}
 if(c.cool>0)c.cool-=dt;if(c.wk>0)c.wk-=dt;else if(c.prog>0)c.prog=Math.max(0,c.prog-dt*.5);
 const mid=(c.a0+c.a1)/2,amp=(c.a1-c.a0)/2;c.ang=mid+amp*Math.sin(c.t*TAU/c.per)}

function seeRate(g,m){const dx=m.x-g.x,dy=m.y-g.y,d=Math.hypot(dx,dy);let r=0;
 if(g.ys==='sleep')return d<.9?2:0;
 if(g.kind==='dog'){const sm=1.7+.25*G.alert;if(d<sm&&hideKind(m.x,m.y)!==2)r=1.6*(1.3-d/sm)}
 let R=gRange(g),F=gFov(g)/2;if(g.ys==='gossip'){R=1.7;F=.4}
 if(d>R)return r;
 const off=Math.abs(angN(Math.atan2(dy,dx)-g.dir));if(off>F&&d>.8)return r;const side=off>F*.6&&d>.8?.5:1;// 視界のはし（目のすみ）は気づくのが半分の速さ
 if(m.hidden&&d>1.3)return r;
 if(m.inv>0&&d>.7)return r;
 if(!los(g.x,g.y,m.x,m.y))return r;
 const run=m.run&&!(m.quiet>0);const L=Math.max(lightAt(m.x,m.y),g.kind==='guard'?(1-d/1.9)*.7:0),eff=R*(run?1:(.42+.58*L));
 if(d>eff)return r;
 let k=(.55+1.6*(1-d/eff))*(.45+L)*(run?2.1:m.moving?1:.55)*side*G.tune.see;if(g.yaba)k*=.7;
 return Math.max(r,k)}
function detect(dt){const act=G.team.filter(m=>m.st==='on');
 for(const g of G.guards){if(g.st==='caught')continue;let best=0,bm=null;
  for(const m of act){const r=seeRate(g,m);if(r>best){best=r;bm=m}}
  if(g.st==='chase'){if(bm){g.gx=bm.x;g.gy=bm.y;g.tgt=bm;g.lost=0}}
  else if(best>0){if(g.ys)endYaba(g);g.meter=Math.min(1,g.meter+best*dt);g.sx=bm.x;g.sy=bm.y;
   if(g.meter>=1){g.hy=0;exclaim(g,bm)}else if(g.st!=='sus'){g.st='sus';g.path=[];g.q=0;if(!g.bubble)say(g,g.kind==='dog'?'クン…？':'…ん？',1.2)}}
  else{if(g.meter>=.6)g.hy=1;g.meter=Math.max(0,g.meter-G.tune.decay*dt);if(g.meter===0&&g.hy){g.hy=0;if(g.st!=='chase'){G.hiyari++;const m0=G.team[G.sel]||G.team[0];floatT(m0.x,m0.y,'ヒヤリ…','#ffd27a',36)}}}
  // つかまる
  for(const m of act){if(m.st!=='on'||g.ys==='sleep')continue;const d=dist(g.x,g.y,m.x,m.y);if(d<.58&&(!m.hidden||g.meter>.5||g.st==='chase'))catchM(g,m)}}
 // 見張りの水晶
 for(const c of G.crystals){if(c.cover>0||c.cool>0)continue;const R=6.2+.4*G.alert,F=(19+3*G.alert)*D2R;
  for(const m of act){if(m.hidden||m.st!=='on')continue;const dx=m.x-c.x,dy=m.y-c.y,d=Math.hypot(dx,dy);if(d>R||Math.abs(angN(Math.atan2(dy,dx)-c.ang))>F||!los(c.x,c.y,m.x,m.y))continue;
   c.cool=4;floatT(c.x,c.y,'ピカーッ！','#ff9af0',40);exclaim(null,m,c);
   for(const g of G.guards){if(g.st!=='chase'&&dist(g.x,g.y,m.x,m.y)<13){if(g.ys)g.ys=null;investigate(g,m.x,m.y,true);say(g,'水晶が光った！',1.8)}}break}}}
function exclaim(g,m,src){if(g){g.st='chase';g.tgt=m;g.gx=m.x;g.gy=m.y;g.lost=0;g.meter=1;g.repath=0;g.ex=0;g.q=0;say(g,g.kind==='dog'?'ワン！ワン！':'いたぞ！',1.8);if(g.kind==='dog')snd('bark');
  for(const o of G.guards){if(o!==g&&o.st!=='chase'&&o.kind==='guard'&&dist(o.x,o.y,g.x,g.y)<7){if(o.ys)o.ys=null;investigate(o,m.x,m.y,true)}}}
 G.bang={x:g?g.x:src.x,y:g?g.y:src.y,t:0};G.slow=.7;G.kick=Math.max(G.kick,.01);snd('bang');vib([60,40,90]);
 G.acc+=g&&g.yaba?.5:1;G.calm=0;while(G.acc>=1){G.acc-=1;if(G.alert<3)setAlert(G.alert+1)}}
function setAlert(lv,down){lv=clamp(lv,0,3);if(lv===G.alert)return;const prev=G.alert;G.alert=lv;G.maxAlert=Math.max(G.maxAlert,lv);
 if(down){banner('警戒が下がった：'+ALN[lv],2,'#bfffd0');snd('down');if(lv<3&&!G.closed)G.cd=null;return}
 snd('alarm');banner('警戒レベル'+lv+'「'+ALN[lv]+'」'+(lv>=2?' 見張りが速く、視界が広くなった':''),2.6,'#ffb0a0');
 if(lv===3&&G.cd==null)G.cd=30;
 if(lv>=2&&prev<lv){while(G.reinfN<Math.min(lv-1,(G.map.reinf||[]).length)){const d=G.map.reinf[G.reinfN++];const g=addGuard(d,G.map.reinfAt);floatT(g.x,g.y,'増援！','#ff9a8a',44);setTimeout(()=>G&&banner('増援の見張りが来た！',2,'#ffb0a0'),1400)}}}
function catchM(g,m){if(g.st!=='chase'){G.acc+=g.yaba?.5:1;G.calm=0;while(G.acc>=1){G.acc-=1;if(G.alert<3)setAlert(G.alert+1)}}m.st='caught';m.path=[];m.task=null;g.st='look';g.timer=2;g.meter=0;g.tgt=null;say(g,'つかまえた！',2);floatT(m.x,m.y,m.name+' つかまった…','#ff8a8a',44);snd('caught');vib([120,60,120]);
 for(const e of G.emps)if(e.talker===m){e.talker=null}
 for(const o of G.guards)if(o.tgt===m&&o!==g){o.st='search';o.timer=3;o.tgt=null;o.path=[]}pickNext()}
function closeExits(){G.closed=true;G.cd=0;snd('alarm');banner('出口が閉まった！',3,'#ff8a8a');for(const m of G.team)if(m.st==='on'){m.st='caught';floatT(m.x,m.y,'閉じこめられた…','#ff8a8a',44)}}
function endGame(){if(G.phase==='over')return;G.phase='over';G.overT=0;const esc=G.team.filter(m=>m.st==='esc'||m.st==='boss');const bossIn=G.team.filter(m=>m.st==='boss');
 G.res={ok:esc.length>0,gold:esc.reduce((s,m)=>s+m.gold,0),recruits:esc.flatMap(m=>m.rec),caught:G.team.filter(m=>m.st==='caught').map(m=>m.id),maxAlert:G.maxAlert,hiyari:G.hiyari,mapId:G.map.id,
  lost:G.team.filter(m=>m.st==='caught').reduce((s,m)=>s+m.gold,0),lostRec:G.team.filter(m=>m.st==='caught').flatMap(m=>m.rec),
  boss:bossIn.map(m=>m.id),start:!bossIn.length?null:G.maxAlert===0?'ambush':G.maxAlert>=3?'alert':'normal'};if(G.map.goal==='boss')G.res.ok=bossIn.length>0;if(G.npc)G.res.ok=G.res.gold===0;
 snd(G.res.ok?'win':'lose')}
function retreat(){// 撤退：出口のそばにいる人だけ帰れる
 for(const m of G.team){if(m.st!=='on')continue;const ed=Math.min(...G.exits.map(e=>dist(m.x,m.y,e.x+.5,e.y+.5)));if(ed<2.2)m.st='esc';else{m.st='caught'}}endGame()}
function thrill(real,dt){// 心臓・縁の赤・振動・上昇音
 const sel=G.team[G.sel];let best=1e9,chasing=false;
 for(const g of G.guards){if(g.st==='chase')chasing=true;if(g.ys==='sleep')continue;for(const m of G.team){if(m.st!=='on')continue;const d=dist(g.x,g.y,m.x,m.y)*(m===sel?1:1.25);if(d<best)best=d}}
 let c=clamp((6.5-best)/5,0,1);if(chasing)c=Math.max(c,.65);const mm=Math.max(0,...G.guards.map(g=>g.meter));c=Math.max(c,mm*.8);G.near=c;
 if(c>.04){G.hb-=real;if(G.hb<=0){G.hb=1.05-.62*c;G.hbPulse=1;snd('heart');if(c>.55)vib(c>.8?35:18)}}
 G.hbPulse=Math.max(0,G.hbPulse-real*2.2);
 G.riseT-=real;if(mm>G.lastMeter+.002&&G.riseT<=0){G.riseT=.13;snd('rise',mm)}G.lastMeter=mm;
 bgmTick()}

/* ===== 描画 ===== */
function makeGround(){const{MW,MH}=G,pad=60,ox=-MH*TW/2-pad,oy=-pad,w=(MW+MH)*TW/2+pad*2,h=(MW+MH)*TH/2+pad*2,S=1.5;
 const c=document.createElement('canvas');c.width=Math.ceil(w*S);c.height=Math.ceil(h*S);const g=c.getContext('2d');g.setTransform(S,0,0,S,-ox*S,-oy*S);const keep=X;X=g;
 let seed=11;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const ch=G.c[y][x];let col='#4f8a4a';
  if(ch===','||ch==='E'||ch==='r'||ch==='B')col=((x+y)%2?'#b49868':'#ad9262');else if(ch===':')col='#2f5236';else if(ch==='~')col='#3a6a9a';else if(ch==='#'||ch==='D')col='#6f7a6a';else col=((x*7+y*13)%5<2)?'#55904d':'#4c8646';
  poly([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],col,col,1)}
 // 草の点々・花・道のふち
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const ch=G.c[y][x];
  if(ch==='.'||ch==='"'||ch==='T'){for(let k=0;k<3;k++){const[px,py]=P(x+r(),y+r());g.strokeStyle='rgba(30,70,30,.5)';g.lineWidth=1.2;g.beginPath();g.moveTo(px-2,py);g.lineTo(px-1,py-4);g.moveTo(px+1,py);g.lineTo(px+2,py-4);g.stroke()}
   if(r()<.08){const[px,py]=P(x+r(),y+r());g.fillStyle=['#f6e27a','#f5a3c0','#ffffff','#a8c8ff'][(r()*4)|0];g.beginPath();g.arc(px,py,2,0,7);g.fill()}}
  if(ch===','||ch==='E'||ch==='r'){for(let k=0;k<2;k++){const[px,py]=P(x+r(),y+r());g.fillStyle='rgba(90,70,40,.35)';g.beginPath();g.ellipse(px,py,2.5,1.4,0,0,7);g.fill()}}
  if(ch===':'){const[px,py]=P(x+.5,y+.5);const gr=g.createRadialGradient(px,py,2,px,py,30);gr.addColorStop(0,'rgba(10,20,30,.5)');gr.addColorStop(1,'rgba(10,20,30,0)');g.fillStyle=gr;g.beginPath();g.ellipse(px,py,34,17,0,0,7);g.fill()}}
 // 建物の足もとの影
 for(const b of G.blds){g.fillStyle='rgba(10,20,25,.35)';poly([P(b.x0-.15,b.y0-.15),P(b.x1+.35,b.y0-.15),P(b.x1+.35,b.y1+.35),P(b.x0-.15,b.y1+.35)],'rgba(10,20,25,.28)')}
 // 出口
 for(const e of G.boss){const[px,py]=P(e.x+.5,e.y+.5);const gr=g.createRadialGradient(px,py,2,px,py,34);gr.addColorStop(0,'rgba(255,200,80,.7)');gr.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=gr;g.beginPath();g.ellipse(px,py,38,19,0,0,7);g.fill()}
 for(const e of G.exits){const[px,py]=P(e.x+.5,e.y+.5);const gr=g.createRadialGradient(px,py,2,px,py,30);gr.addColorStop(0,'rgba(140,255,170,.55)');gr.addColorStop(1,'rgba(140,255,170,0)');g.fillStyle=gr;g.beginPath();g.ellipse(px,py,34,17,0,0,7);g.fill()}
 X=keep;G.ground={c,ox,oy,S}}

function makeStatic(){const L=[];const{MW,MH}=G;
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const ch=G.c[y][x],k=x+y+1;
  if(ch==='H'){const b=G.blds[G.bAt[y*MW+x]];L.push({k,f:()=>bldCell(b,x,y)})}
  else if(ch==='#')L.push({k,f:()=>wallCell(x,y)});
  else if(ch==='f')L.push({k,f:()=>fenceCell(x,y)});
  else if(ch==='T')L.push({k:k+.1,f:()=>(x>=MW-1||y>=MH-1)?shrub(x,y):tree(x,y)});
  else if(ch==='"')L.push({k:k+.35,f:()=>grass(x,y)});
  else if(ch==='o')L.push({k:k-.05,f:()=>barrel(x,y)});
  else if(ch==='w')L.push({k,f:()=>{cyl(x+.5,y+.5,.42,0,16,'#8d8f9a','#2a3a5a')}});
  else if(ch==='~'){}
 }
 for(const l of G.lights)L.push({k:l.x+l.y,f:()=>l.kind==='lamp'?lamp(l):fire(l)});
 for(const d of G.doors)L.push({k:d.x+d.y+1,f:()=>doorDraw(d)});
 for(const s of G.safes)L.push({k:s.x+s.y+1,f:()=>safeDraw(s)});
 for(const c of G.crystals)L.push({k:c.x+c.y,f:()=>crystalDraw(c)});
 for(const e of G.exits)L.push({k:e.x+e.y+1.2,f:()=>exitDraw(e)});
 for(const e of G.boss)L.push({k:e.x+e.y+1.2,f:()=>{const[px,py]=P(e.x+.5,e.y+.5,30+Math.sin(G.t*3)*3);txt('ボスの間',px,py,12,'#ffd27a')}});
 G.stat=L}

const OL='#2b1d2e';
function bldCell(b,i,j){const z1=40,c=b.c;
 if(j===b.y1-1){poly([P(i,j+1,0),P(i+1,j+1,0),P(i+1,j+1,z1),P(i,j+1,z1)],sh(c,-.06),OL,1.3);
  // 窓（ほんのり灯り）
  const mid=(b.x0+b.x1-1)/2;if(i===Math.floor(mid)&&b.x1-b.x0>=3){poly([P(i+.3,j+1,0),P(i+.7,j+1,0),P(i+.7,j+1,22),P(i+.3,j+1,22)],'#6a4a3a',OL,1.2)}
  else if((i-b.x0)%2===0||b.x1-b.x0<3){poly([P(i+.3,j+1,14),P(i+.7,j+1,14),P(i+.7,j+1,28),P(i+.3,j+1,28)],'#ffd878',OL,1.2);G.win.push(P(i+.5,j+1,21))}}
 if(i===b.x1-1){poly([P(i+1,j+1,0),P(i+1,j,0),P(i+1,j,z1),P(i+1,j+1,z1)],sh(c,-.3),OL,1.3);
  if((j-b.y0)%2===1){poly([P(i+1,j+.3,14),P(i+1,j+.7,14),P(i+1,j+.7,28),P(i+1,j+.3,28)],'#f0c060',OL,1.2);G.win.push(P(i+1,j+.5,21))}}
 if(i===b.x1-1&&j===b.y1-1){// 屋根
  const o=.18,x0=b.x0-o,y0=b.y0-o,x1=b.x1+o,y1=b.y1+o,h=Math.min(34,10+(b.y1-b.y0)*9);gable(x0,y0,x1,y1,z1,h,b.roof);
  // 屋根の手描き風の線
  X.strokeStyle='rgba(255,255,255,.18)';X.lineWidth=1;for(let t=1;t<4;t++){const yy=y1-(y1-y0)/2*(t/4);X.beginPath();X.moveTo(...P(x0,yy,z1+h*(t/4)));X.lineTo(...P(x1,yy,z1+h*(t/4)));X.stroke()}
  // 煙突
  box(b.x1-1.1,b.y0+.2,b.x1-.75,b.y0+.55,z1+h*.4,z1+h+8,'#a06a5a');
  if(b.name)G.labels.push({x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,z:z1+h+16,t:b.name})}}
function wallCell(x,y){box(x,y,x+1,y+1,0,30,'#8b8fa6',{st:OL});X.strokeStyle='rgba(40,40,60,.45)';X.lineWidth=1;X.beginPath();X.moveTo(...P(x,y+1,15));X.lineTo(...P(x+1,y+1,15));X.moveTo(...P(x+1,y,15));X.lineTo(...P(x+1,y+1,15));X.stroke()}
function fenceCell(x,y){const c='#b07a4a';for(const[a,b]of[[.1,.1],[.9,.1],[.1,.9],[.9,.9]])box(x+a-.06,y+b-.06,x+a+.06,y+b+.06,0,22,c,{st:OL});
 box(x+.05,y+.45,x+.95,y+.55,8,12,'#c48a56',{st:OL});box(x+.05,y+.45,x+.95,y+.55,16,20,'#c48a56',{st:OL});box(x+.45,y+.05,x+.55,y+.95,8,12,'#c48a56',{st:OL});box(x+.45,y+.05,x+.55,y+.95,16,20,'#c48a56',{st:OL})}
function tree(x,y){const s=((x*31+y*17)%7)/7;cyl(x+.5,y+.5,.12,0,18,'#6a4a2a');ball(x+.5,y+.5,34+s*6,.95,'#2f6b3a',.85);ball(x+.35,y+.65,46+s*6,.62,'#3d7f45',.9);ball(x+.6,y+.4,54+s*5,.45,'#4f9452',.95)}
function shrub(x,y){const s=((x*31+y*17)%5)/5;ball(x+.35,y+.55,9,.55,'#2c5e36',.7);ball(x+.65,y+.4,11+s*3,.6,'#356c3e',.7);ball(x+.5,y+.6,15,.45,'#447d48',.75)}
function grass(x,y){const[px,py]=P(x+.5,y+.5);const hid=G.team.some(m=>m.st==='on'&&m.hidden&&Math.floor(m.x)===x&&Math.floor(m.y)===y);
 for(let k=0;k<7;k++){const ox=((k*37+x*11+y*7)%9-4)*5,oy=((k*23+x*5+y*13)%7-3)*2.4,h=14+(k*13+x)%8,sw=Math.sin(G.t*1.5+k+x)*1.5+(hid?Math.sin(G.t*6+k)*1:0);
  X.fillStyle=k%2?'#3e8a3e':'#4fa046';X.strokeStyle=OL;X.lineWidth=.8;X.beginPath();X.moveTo(px+ox-5,py+oy);X.quadraticCurveTo(px+ox-3+sw,py+oy-h*.6,px+ox+sw*1.5,py+oy-h);X.quadraticCurveTo(px+ox+2+sw,py+oy-h*.5,px+ox+5,py+oy);X.closePath();X.fill();X.stroke()}}
function barrel(x,y){cyl(x+.5,y+.5,.3,0,20,'#9a6a3a','#7a5030');const[px,py]=P(x+.5,y+.5,10);X.strokeStyle='#4a3a30';X.lineWidth=1.6;X.beginPath();X.ellipse(px,py-4,.3*TW*R2,.3*TH*R2,0,0,Math.PI);X.stroke();X.beginPath();X.ellipse(px,py+5,.3*TW*R2,.3*TH*R2,0,0,Math.PI);X.stroke();
 const m=G.team.find(m=>m.st==='on'&&Math.floor(m.x)===x&&Math.floor(m.y)===y);if(m&&m.hidden){const[ex,ey]=P(x+.5,y+.5,22);X.fillStyle='#fff';X.beginPath();X.arc(ex-3,ey-2,2.2,0,7);X.arc(ex+3,ey-2,2.2,0,7);X.fill();X.fillStyle='#111';X.beginPath();X.arc(ex-3+Math.sin(G.t)*.8,ey-2,1,0,7);X.arc(ex+3+Math.sin(G.t)*.8,ey-2,1,0,7);X.fill()}}
function lamp(l){const[px,py]=P(l.x,l.y);X.strokeStyle='#2a2a33';X.lineWidth=3;X.beginPath();X.moveTo(px,py);X.lineTo(px,py-44);X.stroke();X.fillStyle='#2a2a33';X.fillRect(px-5,py-3,10,4);
 X.fillStyle=l.on?'#ffe08a':'#55585f';X.strokeStyle=OL;X.lineWidth=1.3;X.beginPath();X.moveTo(px-6,py-52);X.lineTo(px+6,py-52);X.lineTo(px+4,py-42);X.lineTo(px-4,py-42);X.closePath();X.fill();X.stroke();
 X.fillStyle='#3a3a44';X.beginPath();X.moveTo(px-8,py-52);X.lineTo(px+8,py-52);X.lineTo(px,py-58);X.closePath();X.fill();
 if(l.prog>0&&l.on)progRing(px,py-50,l.prog/1.1)}
function fire(l){const[px,py]=P(l.x,l.y);for(let i=0;i<3;i++){const a=i*2.1;X.strokeStyle='#5a3a22';X.lineWidth=4;X.beginPath();X.moveTo(px+Math.cos(a)*10,py+Math.sin(a)*5);X.lineTo(px-Math.cos(a)*10,py-Math.sin(a)*5);X.stroke()}
 X.fillStyle='#777';for(let i=0;i<8;i++){const a=i/8*TAU;X.beginPath();X.arc(px+Math.cos(a)*13,py+Math.sin(a)*6.5,3,0,7);X.fill()}flame(px,py-2,8,G.t)}
function doorDraw(d){const x=d.x,y=d.y;if(d.open){box(x,y,x+.12,y+1,0,32,'#6a4a2a',{st:OL});box(x+.88,y,x+1,y+1,0,32,'#6a4a2a',{st:OL});box(x,y+.8,x+.9,y+.9,0,28,'#9a6a3a',{st:OL});return}
 box(x,y,x+1,y+1,0,32,'#9a6a3a',{st:OL,t:'#7a5030'});const[px,py]=P(x+.5,y+1,14),[qx,qy]=P(x+1,y+.5,14);X.fillStyle='#ffd24a';X.strokeStyle=OL;X.lineWidth=1;X.beginPath();X.arc(px,py,3,0,7);X.fill();X.stroke();X.beginPath();X.arc(qx,qy,3,0,7);X.fill();X.stroke();
 X.fillStyle=OL;X.fillRect(px-1,py,2,4);X.fillRect(qx-1,qy,2,4);if(d.prog>0)progRing(...P(x+.5,y+.5,40),d.prog/need('door',G.team[G.sel]||{}))}
function safeDraw(s){const x=s.x,y=s.y;box(x+.12,y+.12,x+.88,y+.88,0,26,'#5a6474',{st:OL,t:'#7a8494'});const[px,py]=P(x+.5,y+.88,13);
 if(s.open){X.fillStyle='#1a1a22';X.beginPath();X.ellipse(px,py,9,7,0,0,7);X.fill()}else{X.fillStyle='#ffd24a';X.strokeStyle=OL;X.lineWidth=1.2;X.beginPath();X.arc(px,py,5,0,7);X.fill();X.stroke();X.beginPath();X.moveTo(px,py);X.lineTo(px+Math.cos(G.t*2)*4,py+Math.sin(G.t*2)*4);X.stroke();
  // きらきら
  const[tx,ty]=P(x+.5,y+.5,34+Math.sin(G.t*3)*3);txt('$',tx,ty,13,'#ffe27a');}
 if(s.prog>0&&!s.open)progRing(...P(x+.5,y+.5,40),s.prog/need('safe',G.team[G.sel]||{}))}
function crystalDraw(c){const[px,py]=P(c.x,c.y);X.fillStyle='#6a6a7a';X.strokeStyle=OL;X.lineWidth=1.2;X.beginPath();X.moveTo(px-9,py);X.lineTo(px+9,py);X.lineTo(px+6,py-14);X.lineTo(px-6,py-14);X.closePath();X.fill();X.stroke();
 const fy=py-30+Math.sin(G.t*2)*2;
 if(c.cover>0){X.fillStyle='#8a7f9a';X.beginPath();X.moveTo(px-12,py-14);X.quadraticCurveTo(px,fy-26,px+12,py-14);X.closePath();X.fill();X.stroke();txt(Math.ceil(c.cover)+'',px,fy-4,10,'#fff');return}
 const col=c.cool>0?'#ff6a8a':'#c08aff';X.fillStyle=col;X.beginPath();X.moveTo(px,fy-13);X.lineTo(px+8,fy);X.lineTo(px,fy+12);X.lineTo(px-8,fy);X.closePath();X.fill();X.stroke();
 X.fillStyle='rgba(255,255,255,.7)';X.beginPath();X.moveTo(px-2,fy-9);X.lineTo(px+3,fy-2);X.lineTo(px-3,fy);X.closePath();X.fill();
 // 目
 const ex=Math.cos(c.ang)-Math.sin(c.ang),ey=(Math.cos(c.ang)+Math.sin(c.ang))*.5;X.fillStyle='#fff';X.beginPath();X.arc(px+ex*3,fy+ey*3,2.6,0,7);X.fill();X.fillStyle='#202';X.beginPath();X.arc(px+ex*4,fy+ey*4,1.3,0,7);X.fill();
 if(c.prog>0)progRing(px,fy-20,c.prog/1.5)}
function exitDraw(e){const[px,py]=P(e.x+.5,e.y+.5);if(G.closed){X.strokeStyle='#5a3a3a';X.lineWidth=3;for(let i=-2;i<=2;i++){X.beginPath();X.moveTo(px+i*6,py+3);X.lineTo(px+i*6,py-26);X.stroke()}return}
 const b=Math.sin(G.t*4)*3;X.fillStyle='rgba(120,255,160,.9)';X.strokeStyle=OL;X.lineWidth=1.2;X.beginPath();X.moveTo(px-6,py-22+b);X.lineTo(px+6,py-22+b);X.lineTo(px+6,py-30+b);X.lineTo(px+12,py-30+b);X.lineTo(px,py-40+b);X.lineTo(px-12,py-30+b);X.lineTo(px-6,py-30+b);X.closePath();X.fill();X.stroke()}
function progRing(x,y,p){p=clamp(p,0,1);X.lineWidth=5;X.strokeStyle='rgba(0,0,0,.55)';X.beginPath();X.arc(x,y,11,0,7);X.stroke();X.strokeStyle='#7dffb0';X.beginPath();X.arc(x,y,11,-Math.PI/2,-Math.PI/2+p*TAU);X.stroke()}

// ちびキャラ
function chibi(x,y,o){const[px,py0]=P(x,y),bob=o.mv?Math.abs(Math.sin(o.anim*(o.run?16:9)))*2.2:0,cr=o.crouch?.72:1,py=py0-bob;
 const sx=Math.cos(o.dir)-Math.sin(o.dir),sy=Math.cos(o.dir)+Math.sin(o.dir),face=sx>=0?1:-1,back=sy<-.35;
 X.globalAlpha=o.alpha||1;
 X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(px,py0,10,4.5,0,0,7);X.fill();
 // 足
 if(!o.crouch){X.fillStyle='#3a3040';const st=o.mv?Math.sin(o.anim*(o.run?16:9))*3:0;X.fillRect(px-5+st,py-7,4,7);X.fillRect(px+1-st,py-7,4,7)}
 // 体
 X.fillStyle=o.body;X.strokeStyle=OL;X.lineWidth=1.4;X.beginPath();X.ellipse(px,py-12*cr,9,10*cr,0,0,7);X.fill();X.stroke();
 if(o.belt){X.fillStyle=o.belt;X.fillRect(px-8,py-11*cr,16,3)}
 // 頭
 const hy=py-(o.crouch?22:28);X.fillStyle='#f6d2ae';X.beginPath();X.arc(px,hy,9,0,7);X.fill();X.stroke();
 X.fillStyle=o.hair;X.beginPath();if(back){X.arc(px,hy,9,0,7)}else{X.arc(px,hy-1,9.2,Math.PI*1.05,Math.PI*1.95);X.quadraticCurveTo(px+face*2,hy-4,px-face*8,hy+1)}X.fill();
 if(!back){X.fillStyle='#2a1a1a';X.beginPath();X.arc(px+face*2.5-2.5+face*1.5,hy+1.5,1.4,0,7);X.arc(px+face*2.5+2.5+face*1.5,hy+1.5,1.4,0,7);X.fill();
  X.fillStyle='rgba(255,120,120,.45)';X.beginPath();X.arc(px+face*6,hy+4.5,2,0,7);X.fill()}
 if(o.hat==='guard'){X.fillStyle='#24304e';X.beginPath();X.ellipse(px,hy-6,11,4,0,0,7);X.fill();X.stroke();X.beginPath();X.moveTo(px-7,hy-6);X.lineTo(px-6,hy-15);X.lineTo(px+6,hy-15);X.lineTo(px+7,hy-6);X.closePath();X.fill();X.stroke();X.fillStyle='#ffd24a';X.beginPath();X.arc(px,hy-10,2,0,7);X.fill()}
 if(o.hat==='hood'){X.fillStyle=o.hood;X.beginPath();X.arc(px,hy-2,10.5,Math.PI*1.0,Math.PI*2);X.lineTo(px+10,hy+2);X.lineTo(px-10,hy+2);X.closePath();X.globalAlpha=(o.alpha||1)*.9;X.fill();X.globalAlpha=o.alpha||1;X.stroke()}
 if(o.lantern){const lx2=px+face*11,ly2=py-10;X.strokeStyle='#333';X.lineWidth=1;X.beginPath();X.moveTo(lx2,ly2-8);X.lineTo(lx2,ly2-4);X.stroke();X.fillStyle='#ffe08a';X.strokeStyle=OL;X.beginPath();rr(lx2-3.5,ly2-4,7,8,2);X.fill();X.stroke();G.lan.push([lx2,ly2])}
 if(o.apron){X.fillStyle=o.apron;X.beginPath();X.ellipse(px,py-10*cr,6,7*cr,0,0,7);X.fill()}
 X.globalAlpha=1;return[px,hy]}
function dogDraw(g){const[px,py0]=P(g.x,g.y),bob=g.mv?Math.abs(Math.sin(g.anim*12))*2:0,py=py0-bob,sx=Math.cos(g.dir)-Math.sin(g.dir),f=sx>=0?1:-1;
 X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(px,py0,13,5,0,0,7);X.fill();
 X.fillStyle='#3a2a22';const st=g.mv?Math.sin(g.anim*12)*3:0;for(const lx2 of[-7,-3,3,7])X.fillRect(px+lx2+(lx2>0?st:-st)*.5,py-6,2.6,6);
 X.fillStyle='#a8743a';X.strokeStyle=OL;X.lineWidth=1.3;X.beginPath();X.ellipse(px,py-10,12,6.5,0,0,7);X.fill();X.stroke();
 X.beginPath();X.moveTo(px-f*11,py-12);X.quadraticCurveTo(px-f*17,py-20+Math.sin(g.anim*10)*3,px-f*15,py-22);X.stroke();
 X.beginPath();X.arc(px+f*11,py-17,6.5,0,7);X.fill();X.stroke();X.fillStyle='#6a4422';X.beginPath();X.ellipse(px+f*8,py-22,2.5,4,f*.4,0,7);X.fill();
 X.fillStyle='#2a1a1a';X.beginPath();X.arc(px+f*13,py-18,1.3,0,7);X.arc(px+f*17.5,py-16,1.8,0,7);X.fill();X.fillStyle='#d23';X.fillRect(px+f*6-2,py-14,4,3);return[px,py-24]}

function render(){const c=G.ec=ecam();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#0d1a14';ctx.fillRect(0,0,W,H);
 if(ROT){ctx.fillStyle='#0b0f22';ctx.fillRect(0,0,W,H);X=ctx;X.strokeStyle='#fff';X.lineWidth=3;rr(W/2-14,H/2-70,28,46,5);X.stroke();txt('横画面にしてください',W/2,H/2+10,22,'#fff');txt('（潜入は横向きで遊びます）',W/2,H/2+40,14,'#cfd8ff');return}
 const shake=G.slow>0?2:0;
 ctx.setTransform(DPR*c.z,0,0,DPR*c.z,DPR*(W/2-c.x*c.z+(Math.random()-.5)*shake),DPR*(H/2-c.y*c.z+(Math.random()-.5)*shake));X=ctx;
 const gr=G.ground;ctx.drawImage(gr.c,gr.ox,gr.oy,gr.c.width/gr.S,gr.c.height/gr.S);
 // 地面の上：鳴子・行き先
 for(const t of G.traps){if(t.known||t.fake){const[x0,y0]=t.known?[t.x,t.y]:t.fake;trapDraw(x0,y0,t.sprung)}}
 if(G.mark&&G.phase==='play'){const m=G.team[G.sel];if(m&&m.path.length){X.setLineDash([4,6]);X.strokeStyle=m.run?'rgba(255,170,80,.8)':'rgba(200,230,255,.7)';X.lineWidth=2;X.beginPath();X.moveTo(...P(m.x,m.y));for(const p of m.path)X.lineTo(...P(p[0],p[1]));X.stroke();X.setLineDash([]);
   const[mx,my]=P(G.mark.x,G.mark.y);X.strokeStyle=m.run?'#ffb050':'#cfe8ff';X.lineWidth=2;X.beginPath();X.ellipse(mx,my,12+Math.sin(G.t*6)*2,6+Math.sin(G.t*6),0,0,7);X.stroke()}}
 // 視界（地面に描く：建物・塀が手前で隠す）
 G.cones=[];for(const g of G.guards)cone(g);for(const cr of G.crystals)crystalCone(cr);
 // 物と人を奥から
 G.win=[];G.lan=[];G.labels=[];G.heads=[];
 const L=G.stat.slice();
 for(const m of G.team)if(m.st==='on')L.push({k:m.x+m.y,f:()=>memberDraw(m)});
 for(const m of G.team)if(m.st==='caught'&&!m.saved&&!G.closed)L.push({k:m.x+m.y,f:()=>{const J=JOBS[m.job];chibi(m.x,m.y,{body:J.c,hair:m.hair,hat:'hood',hood:sh(J.c,-.35),dir:m.dir,mv:false,anim:0,run:false,crouch:true,alpha:.8});const[px,py]=P(m.x,m.y);txt(m.resc?'ほどいている… '+Math.ceil((2-m.resc)*10)/10+'秒':'縄でしばられた（そばで止まると助ける）',px,py-38,10,m.resc?'#8fffb0':'#ffc0c0')}});
 for(const g of G.guards)L.push({k:g.x+g.y,f:()=>{const h=g.kind==='dog'?dogDraw(g):chibi(g.x,g.y,{body:'#3d5a8a',belt:'#2a2a3a',hair:'#3a2a1a',hat:'guard',lantern:true,dir:g.dir,mv:g.mv,anim:g.anim,run:g.st==='chase',crouch:g.ys==='sleep'});G.heads.push({e:g,h})}});
 for(const e of G.emps)if(e.st!=='gone')L.push({k:e.x+e.y,f:()=>{const h=chibi(e.x,e.y,{body:'#e8a0a0',apron:'#fff4e0',hair:'#5a3a2a',dir:e.dir,mv:e.path.length>0,anim:e.anim});G.heads.push({e,h})}});
 L.sort((a,b)=>a.k-b.k);for(const o of L)o.f();
 // 投げた石
 for(const s of G.stonesF){const u=Math.min(1,s.t/s.T),x=s.x0+(s.x1-s.x0)*u,y=s.y0+(s.y1-s.y0)*u,z=20+Math.sin(u*Math.PI)*60;const[px,py]=P(x,y,z);X.fillStyle='#bbb';X.strokeStyle=OL;X.lineWidth=1;X.beginPath();X.arc(px,py,3.5,0,7);X.fill();X.stroke()}
 darkness(c);
 ctx.setTransform(DPR*c.z,0,0,DPR*c.z,DPR*(W/2-c.x*c.z),DPR*(H/2-c.y*c.z));
 // 音の輪
 for(const r of G.rings){const[px,py]=P(r.x,r.y),k=r.t;X.strokeStyle=`rgba(${r.c},${(1-k)*.8})`;X.lineWidth=2.5;X.beginPath();X.ellipse(px,py,r.r*k*TW*R2,r.r*k*TH*R2,0,0,7);X.stroke()}
 // 下見の巡回ルート
 if(G.phase==='preview')previewDraw();
 // 名札・メンバーの印・？！
 for(const l of G.labels){const[px,py]=P(l.x,l.y,l.z);X.font=`bold 11px ${FONT}`;const w=X.measureText(l.t).width+10;X.fillStyle='rgba(30,22,40,.72)';rr(px-w/2,py-8,w,16,8);X.fill();txt(l.t,px,py,11,'#fff2d0',null,null)}
 for(const m of G.team)if(m.st==='on')memberMark(m);
 for(const h of G.heads)headMark(h.e,h.h);
 for(const m of G.team)if(m.st==='on'&&m.bubble){const[px,py]=P(m.x,m.y,46);bubble(px,py,m.bubble.t,'#fff')}
 for(const e of G.emps)if(e.bubble&&e.st!=='gone'){const[px,py]=P(e.x,e.y,46);bubble(px,py,e.bubble.t,'#ffeef0')}
 for(const e of G.emps)if(e.st==='idle'&&e.prog>0)progRing(...P(e.x,e.y,52),e.prog/4.2);
 hints();
 for(const f of G.floats){const[px,py]=P(f.x,f.y,f.z+f.a*22);X.globalAlpha=clamp(1.6-f.a,0,1);txt(f.t,px,py,14,f.c);X.globalAlpha=1}
 // 画面の上に
 ctx.setTransform(DPR,0,0,DPR,0,0);X=ctx;
 vignette();hud();
 if(G.bang&&G.bang.t<1){const k=G.bang.t,s=1+Math.max(0,.6-k)*1.5;X.save();X.globalAlpha=clamp(1.4-k*1.4,0,1);X.translate(W/2,H*.42);X.scale(s,s);txt('！',0,0,96,'#ff3b3b','center','#fff',10);X.restore()}
 if(G.phase==='intro')introDraw();
 if(G.phase==='preview'){X.fillStyle='rgba(10,12,30,.7)';rr(W/2-200,H-118,400,34,17);X.fill();txt('下見の情報：見張りの巡回ルート（タップで開始）',W/2,H-101,15,'#bff7c8',null,null);if(G.skew)txt('※ヤバ社員の情報が混じっていて、少しずれているかも',W/2,H-72,12,'#ffd0a0')}
 if(G.phase==='over'&&G.overT>.6)resultDraw();
 if(gs&&gs.type==='hold'){X.strokeStyle='rgba(255,255,255,.7)';X.lineWidth=3;X.beginPath();X.arc(gs.sx,gs.sy,18+Math.sin(G.t*10)*3,0,7);X.stroke()}}
function trapDraw(x,y,sp){const[a,b]=[P(x+.15,y+.5,0),P(x+.85,y+.5,0)];X.strokeStyle=sp?'rgba(255,120,120,.9)':'rgba(255,230,160,.95)';X.lineWidth=1.5;X.beginPath();X.moveTo(a[0],a[1]-6);X.lineTo(b[0],b[1]-6);X.stroke();
 for(const p of[a,b]){X.fillStyle='#6a4a2a';X.fillRect(p[0]-1.5,p[1]-10,3,10)}for(let i=1;i<4;i++){const q=P(x+.15+.7*i/4,y+.5,0);X.fillStyle=sp?'#c55':'#d8b070';X.strokeStyle=OL;X.lineWidth=.8;X.fillRect(q[0]-2,q[1]-6,4,6);X.strokeRect(q[0]-2,q[1]-6,4,6)}
 if(!sp){const[px,py]=P(x+.5,y+.5);X.strokeStyle='rgba(255,200,80,'+(.4+.3*Math.sin(G.t*4))+')';X.lineWidth=1.5;X.beginPath();X.ellipse(px,py,22,11,0,0,7);X.stroke()}}
function memberDraw(m){if(m.inv>0){X.save();X.globalAlpha=.35+.15*Math.sin(G.t*10);memberDraw0(m);X.restore();return}memberDraw0(m)}
function memberDraw0(m){const J=JOBS[m.job];if(m.hidden&&hideKind(m.x,m.y)===2)return;
 chibi(m.x,m.y,{body:J.c,hair:m.hair,hat:'hood',hood:sh(J.c,-.35),dir:m.dir,mv:m.moving,anim:m.anim,run:m.run,crouch:!m.moving&&m.still>.25,alpha:m.hidden?.55:1})}
function memberMark(m){const sel=G.team[G.sel]===m,J=JOBS[m.job],[px,py]=P(m.x,m.y);
 if(!(m.hidden&&hideKind(m.x,m.y)===2)){X.save();X.globalAlpha=sel?.3:.2;const cr=!m.moving&&m.still>.25;X.fillStyle=J.c;X.beginPath();X.ellipse(px,py-12*(cr?.72:1),9,10*(cr?.72:1),0,0,7);X.fill();X.beginPath();X.arc(px,py-(cr?22:28),9,0,7);X.fill();X.restore()}
 X.strokeStyle=sel?J.c:'rgba(255,255,255,.5)';X.lineWidth=sel?2.5:1.5;X.beginPath();X.ellipse(px,py,13,6.5,0,0,7);X.stroke();
 if(sel){const[ax,ay]=P(m.x,m.y,52+Math.sin(G.t*5)*3);X.fillStyle=J.c;X.strokeStyle='#fff';X.lineWidth=1.5;X.beginPath();X.moveTo(ax-6,ay-7);X.lineTo(ax+6,ay-7);X.lineTo(ax,ay);X.closePath();X.fill();X.stroke()}
 if(m.hidden){const[hx,hy]=P(m.x,m.y,sel?66:46);X.fillStyle='rgba(20,30,60,.8)';rr(hx-20,hy-8,40,15,7);X.fill();txt('かくれ中',hx,hy,9,'#bfe0ff',null,null)}
 if(m.working&&m.task){}
 if(m.gold>0){const[gx,gy]=P(m.x,m.y,8);X.fillStyle='#ffd24a';X.strokeStyle=OL;X.lineWidth=1;X.beginPath();X.ellipse(gx+9,gy-4,5,4,0,0,7);X.fill();X.stroke()}}
function headMark(e,h){const[px,hy]=h;
 if(e.ys==='sleep'){const k=(G.t*.7)%1;txt('z',px+8+k*8,hy-14-k*14,10+k*6,'#cfe0ff');txt('Z',px+14,hy-24,9,'#cfe0ff')}
 if(e.kind!=='guard'&&e.kind!=='dog'){if(e.st==='idle'){}return}
 if(e.bubble)bubble(px,hy-20,e.bubble.t,e.st==='chase'?'#ffd0d0':'#fff');
 if(e.st==='chase'){const big=e.ex<1;e.ex+=.016;txt('！',px,hy-(e.bubble?40:24),big?26:18,'#ff3b3b','center','#fff',4)}
 else if(e.meter>0||e.q){const y=hy-(e.bubble?40:24);X.fillStyle='rgba(255,255,255,.95)';X.strokeStyle=OL;X.lineWidth=1.5;X.beginPath();X.arc(px,y,10,0,7);X.fill();X.stroke();
  if(e.meter>0){X.lineWidth=3.5;X.strokeStyle=e.meter>.6?'#ff5a3a':'#ffa030';X.beginPath();X.arc(px,y,10,-Math.PI/2,-Math.PI/2+e.meter*TAU);X.stroke()}
  txt('？',px,y+1,14,'#e07a10',null,null)}}
function bubble(x,y,t,bg){X.font=`bold 11px ${FONT}`;const w=X.measureText(t).width+12;X.fillStyle=bg;X.strokeStyle=OL;X.lineWidth=1.3;rr(x-w/2,y-10,w,19,8);X.fill();X.stroke();X.beginPath();X.moveTo(x-4,y+9);X.lineTo(x,y+15);X.lineTo(x+4,y+9);X.closePath();X.fill();txt(t,x,y,11,'#2a1a2a',null,null)}
function rayFan(x,y,dir,fov,R,n){const pts=[P(x,y)];for(let i=0;i<=n;i++){const a=dir-fov/2+fov*i/n,ca=Math.cos(a),sa=Math.sin(a);let d=.2;while(d<R){if(blockSight(Math.floor(x+ca*d),Math.floor(y+sa*d)))break;d+=.12}d=Math.min(d,R);pts.push(P(x+ca*d,y+sa*d))}return pts}
function cone(g){if(g.st==='caught')return;let R=gRange(g),F=gFov(g);if(g.ys==='sleep')return;if(g.ys==='gossip'){R=1.7;F=.8}
 const pts=rayFan(g.x,g.y,g.dir,F,R,26),[px,py]=P(g.x,g.y);const col=g.st==='chase'?'255,60,60':(g.meter>0||g.st==='inv'||g.st==='sus')?'255,160,50':(g.kind==='dog'?'255,220,200':'255,240,170');
 const grd=X.createRadialGradient(px,py,4,px,py,R*TW*.62);grd.addColorStop(0,`rgba(${col},.6)`);grd.addColorStop(.42,`rgba(${col},.42)`);grd.addColorStop(.55,`rgba(${col},.2)`);grd.addColorStop(1,`rgba(${col},.12)`);poly(pts,grd,`rgba(${col},.85)`,1.6);G.cones.push({pts,a:g.st==='chase'?.5:.38});
 if(g.kind==='dog'){const sm=1.7+.25*G.alert;X.setLineDash([3,4]);X.strokeStyle='rgba(255,200,150,.65)';X.lineWidth=1.5;X.beginPath();X.ellipse(px,py,sm*TW*R2,sm*TH*R2,0,0,7);X.stroke();X.setLineDash([]);X.fillStyle='rgba(255,190,120,.08)';X.fill()}}
function crystalCone(c){if(c.cover>0)return;const R=6.2+.4*G.alert,F=(38+6*G.alert)*D2R,pts=rayFan(c.x,c.y,c.ang,F,R,20),[px,py]=P(c.x,c.y);const col=c.cool>0?'255,70,110':'200,120,255';
 const grd=X.createRadialGradient(px,py,4,px,py,R*TW*.62);grd.addColorStop(0,`rgba(${col},.6)`);grd.addColorStop(1,`rgba(${col},.22)`);poly(pts,grd,`rgba(${col},.9)`,1.6);G.cones.push({pts,a:.42})}
function darkness(c){const s=.5;lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.clearRect(0,0,lc.width,lc.height);lx.fillStyle='rgba(6,8,34,.7)';lx.fillRect(0,0,lc.width,lc.height);
 lx.globalCompositeOperation='destination-out';
 const hole=(gx,gy,r,a,zz=0)=>{const[sx,sy]=g2s(gx,gy,zz),R=r*TW*R2*c.z*s;if(sx<-R*2||sx>W+R*2||sy<-R*2||sy>H+R*2)return;lx.save();lx.translate(sx*s,sy*s);lx.scale(1,.5);const g=lx.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a*.6})`);g.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=g;lx.beginPath();lx.arc(0,0,R,0,7);lx.fill();lx.restore()};
 for(const l of G.lights)if(l.on)hole(l.x,l.y,l.r*(l.kind==='fire'?1+.04*Math.sin(G.t*13):1),.95);
 for(const g of G.guards)if(g.kind==='guard')hole(g.x,g.y,1.7,.6);
 for(const e of G.exits)hole(e.x+.5,e.y+.5,1.4,.5);
 for(const cr of G.crystals)if(!cr.cover)hole(cr.x,cr.y,1.2,.5);
 for(const e of G.emps)if(e.st==='idle')hole(e.x,e.y,1,.35);
 for(const k of G.cones){lx.fillStyle=`rgba(0,0,0,${k.a})`;lx.beginPath();k.pts.forEach(([wx,wy],i)=>{const sx=((wx-c.x)*c.z+W/2)*s,sy=((wy-c.y)*c.z+H/2)*s;i?lx.lineTo(sx,sy):lx.moveTo(sx,sy)});lx.closePath();lx.fill()}
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.drawImage(lc,0,0,W,H);
 // あたたかい光
 ctx.globalCompositeOperation='lighter';
 const glow=(sx,sy,r,col)=>{const g=ctx.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx,sy,r,0,7);ctx.fill()};
 for(const l of G.lights)if(l.on){const[sx,sy]=g2s(l.x,l.y,l.kind==='lamp'?48:10);glow(sx,sy,(l.kind==='lamp'?26:40)*c.z,'rgba(255,180,80,.45)')}
 const tw=([wx,wy])=>[(wx-c.x)*c.z+W/2,(wy-c.y)*c.z+H/2];
 for(const w of G.win){const[sx,sy]=tw(w);glow(sx,sy,12*c.z,'rgba(255,200,90,.35)')}
 for(const w of G.lan){const[sx,sy]=tw(w);glow(sx,sy,14*c.z,'rgba(255,200,90,.5)')}
 ctx.globalCompositeOperation='source-over'}
function previewDraw(){const k=G.phaseT;for(const p of G.preview){if(p.pts.length<2){const[px,py]=P(p.g.route[0][0],p.g.route[0][1]);X.strokeStyle='rgba(140,255,170,.9)';X.lineWidth=2;X.beginPath();X.ellipse(px,py,16,8,0,0,7);X.stroke();txt('立ち番',px,py-12,10,'#bfffd0');continue}
 X.setLineDash([6,5]);X.lineDashOffset=-k*20;X.strokeStyle='rgba(140,255,170,.85)';X.lineWidth=2.5;X.beginPath();X.moveTo(...P(p.pts[0][0],p.pts[0][1]));for(const q of p.pts)X.lineTo(...P(q[0],q[1]));X.stroke();X.setLineDash([]);
 const n=p.pts.length,u=(k*2.2)%n,i=Math.floor(u),f=u-i,a=p.pts[i],b=p.pts[Math.min(n-1,i+1)];const[px,py]=P(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);X.fillStyle='#8fffb0';X.beginPath();X.arc(px,py,5,0,7);X.fill()}}
function hints(){// 近くの「長押し」できる物
 if(G.phase!=='play')return;const m=G.team[G.sel];if(!m||m.st!=='on')return;const near=(x,y)=>dist(m.x,m.y,x,y)<3.2;
 let best=null,bd=9;const show=(x,y,z,t)=>{const d=dist(m.x,m.y,x,y);if(d<bd){bd=d;best=[x,y,z,t]}};
 const draw=(x,y,z,t)=>{const[px,py]=P(x,y,z);X.globalAlpha=.75+.25*Math.sin(G.t*5);X.fillStyle='rgba(20,30,50,.85)';X.font=`bold 10px ${FONT}`;const w=X.measureText(t).width+10;rr(px-w/2,py-8,w,16,8);X.fill();txt(t,px,py,10,'#fff',null,null);X.globalAlpha=1};
 for(const d of G.doors)if(!d.open&&near(d.x+.5,d.y+.5)&&!d.prog)show(d.x+.5,d.y+.5,46,'長押しで開ける');
 for(const s of G.safes)if(!s.open&&near(s.x+.5,s.y+.5)&&!s.prog)show(s.x+.5,s.y+.5,50,'長押しで金庫');
 for(const l of G.lights)if(l.on&&l.can&&near(l.x,l.y)&&!l.prog)show(l.x,l.y,70,'長押しで消す');
 if(m.job==='lock')for(const c of G.crystals)if(!c.cover&&near(c.x,c.y)&&!c.prog)show(c.x,c.y,58,'長押しで布');
 if(m.job==='hunter')for(const e of G.emps)if(e.st==='idle'&&near(e.x,e.y)&&!e.prog)show(e.x,e.y,62,'長押しで話す')
 if(best)draw(...best)}
function vignette(){const c=G.near||0,p=G.hbPulse;if(c<.03&&G.alert<3)return;const a=clamp(c*(.25+.45*p),0,.75)+(G.alert===3?.12+.08*Math.sin(G.t*6):0);
 const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.62);g.addColorStop(0,'rgba(255,0,0,0)');g.addColorStop(1,`rgba(220,20,30,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
function btn(x,y,w,h,label,fn,o={}){X.fillStyle=o.bg||'rgba(20,24,48,.82)';X.strokeStyle=o.st||'rgba(255,255,255,.55)';X.lineWidth=1.5;rr(x,y,w,h,Math.min(14,h/2));X.fill();X.stroke();txt(label,x+w/2,y+h/2+1,o.size||14,o.col||'#fff',null,null);if(fn)G.ui.push({x,y,w,h,fn})}
function hud(){G.ui=[];const lv=G.alert;
 // 警戒レベル（大きく）
 const pw=250,px=W/2-pw/2,py=6,blink=lv===3?.75+.25*Math.sin(G.t*8):1;X.globalAlpha=blink;X.fillStyle=ALC[lv];X.strokeStyle='#fff';X.lineWidth=2;rr(px,py,pw,40,20);X.fill();X.stroke();X.globalAlpha=1;
 txt('警戒 '+ALN[lv],px+16,py+21,22,'#fff','left','rgba(0,0,0,.45)',4);
 for(let i=0;i<3;i++){X.fillStyle=i<lv?'#fff':'rgba(255,255,255,.25)';X.beginPath();X.arc(px+pw-70+i*24,py+20,8,0,7);X.fill()}
 if(G.cd!=null&&!G.closed&&lv===3){const s=Math.max(0,Math.ceil(G.cd));X.fillStyle='rgba(120,0,0,.85)';rr(W/2-120,py+44,240,28,14);X.fill();txt('出口が閉まるまで '+s+'秒',W/2,py+58,17,s<=10&&Math.sin(G.t*10)>0?'#ffff80':'#fff',null,null)}
 // 左上：持ち出し・夜明け
 const tot=G.team.reduce((s,m)=>s+(m.st!=='caught'?m.gold:0),0),dm=Math.max(0,Math.ceil(G.dawn));
 X.fillStyle='rgba(16,20,42,.78)';rr(8,6,158,64,10);X.fill();
 txt(G.map.name+'（'+G.map.diff+'）',16,18,11,'#cfd8ff','left',null);txt('持ち出し '+fmtG(tot),16,38,15,'#ffe27a','left',null);
 txt('夜明けまで '+Math.floor(dm/60)+':'+String(dm%60).padStart(2,'0'),16,58,12,dm<30?'#ffb0a0':'#cfd8ff','left',null);
 // 右上：撤退・音
 if(G.phase==='play'&&G.npc){btn(W-118,8,66,32,G.fast2?'×2':'×1',()=>{G.fast2=!G.fast2;snd('tap')},{bg:'rgba(40,40,70,.85)',size:14})}
 else if(G.phase==='play'){const armed=G.t-G.retreatT<2.5;btn(W-118,8,66,32,armed?'本当に？':'撤退',()=>{if(G.t-G.retreatT<2.5)retreat();else{G.retreatT=G.t;banner('もう一度押すと撤退（出口のそばの人だけ帰れる）',2.4)}},{bg:armed?'rgba(160,40,40,.9)':undefined,size:13});
  btn(W-46,8,38,32,G.mute?'無音':'音',()=>{G.mute=!G.mute;if(G.master)G.master.gain.value=G.mute?0:.8},{size:12})}
 // 下：顔アイコン
 const n=G.team.length,sz=54,gap=10,tw=n*sz+(n-1)*gap,bx=W/2-tw/2,by=H-sz-14;
 G.team.forEach((m,i)=>{const x=bx+i*(sz+gap),y=by,sel=i===G.sel,J=JOBS[m.job];
  X.fillStyle=sel?'rgba(255,255,255,.95)':'rgba(20,24,48,.8)';X.strokeStyle=sel?J.c:'rgba(255,255,255,.5)';X.lineWidth=sel?4:2;X.beginPath();X.arc(x+sz/2,y+sz/2,sz/2,0,7);X.fill();X.stroke();
  // 顔
  const cx=x+sz/2,cy=y+sz/2+3;X.fillStyle='#f6d2ae';X.strokeStyle=OL;X.lineWidth=1.3;X.beginPath();X.arc(cx,cy,14,0,7);X.fill();X.stroke();X.fillStyle=sh(J.c,-.3);X.beginPath();X.arc(cx,cy-2,15.5,Math.PI,0);X.lineTo(cx+15,cy+2);X.lineTo(cx-15,cy+2);X.closePath();X.fill();X.stroke();
  X.fillStyle='#2a1a1a';X.beginPath();X.arc(cx-5,cy+5,1.8,0,7);X.arc(cx+5,cy+5,1.8,0,7);X.fill();
  X.fillStyle=J.c;rr(x+4,y+sz-8,sz-8,16,8);X.fill();txt(m.sk?SKILLS[m.sk].s:J.n,x+sz/2,y+sz,10,'#1a1a1a',null,null);if(m.yaba&&m.rev!==false){X.fillStyle='#d23a5a';rr(x-6,y-2,26,14,7);X.fill();txt('ヤバ',x+7,y+5,9,'#fff',null,null)}
  txt((m.lead?'👑':'')+m.name.slice(0,5),x+sz/2,y-7,10,m.lead?'#ffe27a':'#fff');
  if(m.st==='caught'){X.fillStyle='rgba(0,0,0,.6)';X.beginPath();X.arc(x+sz/2,y+sz/2,sz/2,0,7);X.fill();txt('×',x+sz/2,y+sz/2,34,'#ff5a5a')}
  else if(m.st==='boss'){X.fillStyle='rgba(60,40,0,.6)';X.beginPath();X.arc(x+sz/2,y+sz/2,sz/2,0,7);X.fill();txt('到着',x+sz/2,y+sz/2,14,'#ffe27a')}
  else if(m.st==='esc'){X.fillStyle='rgba(0,40,10,.6)';X.beginPath();X.arc(x+sz/2,y+sz/2,sz/2,0,7);X.fill();txt('脱出',x+sz/2,y+sz/2,14,'#8fffb0')}
  else{if(m.hidden)txt('隠',x+sz-4,y+6,12,'#9fd0ff');if(m.gold)txt('$',x+4,y+6,14,'#ffd24a');if(m.rec.length)txt('+'+m.rec.length,x+sz-2,y+sz-14,11,'#e0b0ff');
   const seen=G.guards.some(g=>g.tgt===m&&g.st==='chase');if(seen)txt('！',x+6,y+sz-16,16,'#ff4040')}
  G.ui.push({x,y:y-10,w:sz,h:sz+20,fn:()=>{if(m.st!=='on')return;const now=performance.now();if(G.sel===i&&G.lastFace&&now-G.lastFace<400){lookAt(m.x,m.y)}G.lastFace=now;G.sel=i;G.followT=99;G.aim=false;snd('tap')}})});
 // おとり：石
 const m=G.team[G.sel];
 if(G.phase==='play'&&m&&m.st==='on'&&m.sk&&m.sk!=='stone'){const K=SKILLS[m.sk],on=G.aim==='arrow',pas=m.sk==='lockfast',lb=on?'灯りをタップ':pas?K.n+'（いつでも）':K.n+' ×'+m.skN;btn(W-150,H-58,138,44,lb,()=>useSkill(m),{bg:on?'rgba(90,200,120,.95)':pas||m.skN<=0?'rgba(50,50,60,.8)':'rgba(40,60,110,.9)',st:'#9fc0ff',size:lb.length>9?11:13})}
 else if(G.phase==='play'&&m&&m.st==='on'&&(m.sk==='stone'||(!m.sk&&m.job==='decoy'))){btn(W-128,H-58,116,44,G.aim?'投げる場所をタップ':'石を投げる ×'+G.stones,()=>{if(G.stones<=0){banner('もう石がない',1.5);return}G.aim=!G.aim;snd('tap')},{bg:G.aim?'rgba(240,127,69,.95)':'rgba(60,40,30,.85)',st:'#f07f45',size:G.aim?12:14})}
 if(G.aim==='arrow')txt('消したい街灯をタップ（8マス以内）',W/2,H-90,14,'#c8ffd0');else if(G.aim)txt('7マス以内の場所をタップして石を投げる',W/2,H-90,14,'#ffd0a0');
 // 帯メッセージ
 if(G.banner){const b=G.banner,a=clamp(b.s*3,0,1);X.globalAlpha=a;X.font=`bold 15px ${FONT}`;const w=Math.min(W-40,X.measureText(b.t).width+30),y=G.cd!=null&&G.alert===3?84:56;X.fillStyle='rgba(10,12,30,.78)';rr(W/2-w/2,y,w,28,14);X.fill();txt(b.t,W/2,y+14,15,b.c,null,null);X.globalAlpha=1}}
function introDraw(){X.fillStyle='rgba(6,8,24,.78)';X.fillRect(0,0,W,H);const m=G.map;
 txt(G.npc?'🌙 '+G.gang+'が、あなたの村に忍びこんできた！':m.corp+'に潜入（'+m.name+'・'+m.diff+'）',W/2,40,22,'#ffe9b0');if(G.npc){txt('あなたの守りの置き方のまま、夜の侵入を見届けよう。見張り・番犬・街灯がどう働くか見てね',W/2,80,14,'#dfe6ff',null,null);txt('タップでスタート',W/2,H-22,16,'rgba(255,255,255,'+(.6+.4*Math.sin(G.t*4))+')',null,null);return}txt(m.goal==='boss'?'奥の「ボスの間」をめざそう。だれにも見つからずに着けば奇襲できる！（宝箱は負けても持ち帰れる）':'金庫のお金を持って、入ってきた出口へもどろう。見つからないように！',W/2,70,14,'#dfe6ff',null,null);
 const rows=[['タップ','忍び足で移動（静か・おそい）'],['ダブルタップ','走る（速いが足音が見張りに聞こえる）'],['長押し',m.goal==='boss'?'宝箱・扉を開ける／明かりを消す':'扉・金庫を開ける／明かりを消す／話す'],['顔アイコン','操作するキャラを切り替え'],['右下ボタン','仲間ごとの得意技（リーダー👑は1回多い）'],['止まる','身を低くする。草むら・樽・建物の影に隠れられる']];
 rows.forEach((r,i)=>{const y=108+i*40;X.fillStyle='rgba(255,255,255,.1)';rr(W/2-260,y-15,520,32,10);X.fill();txt(r[0],W/2-170,y+1,16,'#ffd27a',null,null);txt(r[1],W/2-80,y+1,15,'#fff','left',null)});
 const st=['見張りの「？」がたまると「！」で警戒が上がる。暗いところは見つかりにくい'];txt(st[0],W/2,H-50,13,'#c8d0ff',null,null);
 txt('タップでスタート',W/2,H-22,16,'rgba(255,255,255,'+(.6+.4*Math.sin(G.t*4))+')',null,null)}
function resultDraw(){const r=G.res;X.fillStyle='rgba(6,8,24,.82)';X.fillRect(0,0,W,H);const w=440,h=300,x=W/2-w/2,y=H/2-h/2;
 X.fillStyle=r.ok?'#20402e':'#40202a';X.strokeStyle=r.ok?'#8fffb0':'#ff9a9a';X.lineWidth=3;rr(x,y,w,h,18);X.fill();X.stroke();
 const BG=G.map.goal==='boss';if(G.npc){txt(r.gold>0?'盗まれた…':'守りきった！',W/2,y+40,30,r.gold>0?'#ffc0c0':'#bfffd0');
  const rr=[['盗まれた額',fmtG(r.gold),r.gold?'#ffb0b0':'#bfffd0'],['捕まえた団員',r.caught.length+'人／'+G.team.length+'人','#ffe27a'],['最大の警戒',r.maxAlert+'「'+ALN[r.maxAlert]+'」','#ffe27a']];
  rr.forEach((q,i)=>{const yy=y+100+i*40;txt(q[0],x+28,yy,15,'#cfd8ff','left',null);txt(q[1],x+w-28,yy,16,q[2],'right',null)});
  if(r.gold>0)txt('戦うメニューから「仕返し」に行ける',W/2,y+h-80,13,'#ffd0a0');G.ui=[];btn(W/2-90,y+h-56,180,42,'村へもどる',()=>finish(),{bg:'#3a6ad0',size:17});return}txt(BG?(r.ok?'ボスの間に着いた！':'たどり着けなかった…'):(r.ok?'潜入成功！':'潜入失敗…'),W/2,y+36,BG?26:30,r.ok?'#bfffd0':'#ffc0c0');
 const names=ids=>ids.map(id=>{const m=G.team.find(t=>t.id===id);return m?m.name:id}).join('、');
 const SN={ambush:['奇襲！（先制・ゲージ50%）','#8fffb0'],normal:['ふつう','#ffe27a'],alert:['最強警戒（ボスが怒り）','#ff9a8a']};
 const rows=BG?[['ボス戦の始まり',r.start?SN[r.start][0]:'—',r.start?SN[r.start][1]:'#ccc'],['ボスの間に着いた人',r.boss.length?names(r.boss):'なし','#ffe27a'],['宝箱',fmtG(r.gold)+'（負けても残る）','#ffe27a'],['捕まった人',r.caught.length?names(r.caught):'なし',r.caught.length?'#ffb0b0':'#bfffd0']]:[['持ち出した金額',fmtG(r.gold)+(r.lost?'（落とした '+fmtG(r.lost)+'）':''),'#ffe27a'],['引き抜いた人',r.recruits.length?r.recruits.join('、'):'なし','#e8c8ff'],['捕まった人',r.caught.length?names(r.caught):'なし',r.caught.length?'#ffb0b0':'#bfffd0'],['最大の警戒',r.maxAlert+'「'+ALN[r.maxAlert]+'」'+(r.hiyari?'　ヒヤリ'+r.hiyari+'回':''),ALC[r.maxAlert]==='#2f8a56'?'#9fffc0':'#ffc080']];
 const st=BG?0:r.ok?1+(r.caught.length?0:1)+(r.maxAlert<=1?1:0):0;if(st){X.font=`bold 22px ${FONT}`;txt('★'.repeat(st)+'☆'.repeat(3-st),W/2,y+62,20,'#ffd84a')}
 rows.forEach((q,i)=>{const yy=y+86+i*36;txt(q[0],x+28,yy,14,'#cfd8ff','left',null);let s=q[1];X.font=`bold 15px ${FONT}`;while(X.measureText(s).width>250&&s.length>4)s=s.slice(0,-2);if(s!==q[1])s+='…';txt(s,x+w-28,yy,15,q[2],'right',null)});
 G.ui=[];btn(W/2-90,y+h-56,180,42,BG&&r.ok?'⚔ ボス戦へ！':'村へもどる',()=>finish(),{bg:BG&&r.ok?'#c0392b':'#3a6ad0',size:17})}

/* ===== ループ ===== */
function loop(now){if(!G)return;let dt=Math.min(.05,(now-lastT)/1000);lastT=now;
 try{if(!ROT){update(dt);if(G&&G.npc&&G.fast2)update(dt)}// カメラ追従
  const m=G.team[G.sel];if(m&&m.st==='on'&&G.followT>2.2&&G.phase==='play'){const[wx,wy]=P(m.x,m.y);const k=1-Math.exp(-dt*3);cam.x+=(wx-cam.x)*k;cam.y+=(wy-cam.y+20)*k;clampCam()}
  render()}catch(e){console.error(e)}
 if(G)raf=requestAnimationFrame(loop)}

/* ===== テスト用フック ===== */
const _debug={get G(){return G},
 skip(){if(G){G.phase='play';G.introT=0}},
 warp(i,x,y){const m=G.team[i];m.x=x+.5;m.y=y+.5;m.path=[];m.task=null;if(G.sel!==i)G.sel=i},
 g2s(x,y,z=0){return g2s(x,y,z)},
 look(x,y){lookAt(x,y);G.followT=0},
 state(){return{phase:G.phase,alert:G.alert,maxAlert:G.maxAlert,cd:G.cd,team:G.team.map(m=>({id:m.id,x:+m.x.toFixed(2),y:+m.y.toFixed(2),st:m.st,gold:m.gold,run:m.run,hidden:m.hidden,path:m.path.length,task:m.task&&m.task.kind,rec:m.rec.slice()})),guards:G.guards.map(g=>({kind:g.kind,x:+g.x.toFixed(2),y:+g.y.toFixed(2),st:g.st,meter:+g.meter.toFixed(2),ys:g.ys})),lightsOff:G.lights.filter(l=>!l.on).length,doorsOpen:G.doors.filter(d=>d.open).length,safesOpen:G.safes.filter(s=>s.open).length,stones:G.stones}},
 alert(n){setAlert(n)},
 move(i,x,y,run){const m=G.team[i];if(m&&m.st==='on')moveMember(m,x,y,run)},
 freeze(on){G.frozen=!!on},
 end(){retreat()},
 skill(i,x,y){G.sel=i;const m=G.team[i];useSkill(m);if(G.aim==='arrow'&&x!=null){shootLamp(m,x,y);G.aim=false}}};

return{open,close:()=>close(true),maps:MAPS,_debug,
 get running(){return!!G}};
})();
