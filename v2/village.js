/* ===== v2 village：村＝会社。建物＝職場、村人＝社員 ===== */
'use strict';
const TW=64,TH=32,N=22;
const MAN=10000;
// --- 職場の定義（job は staff.js の jobs の id と合わせる）
const BD={
 hall:   {n:'役場',s:3,col:'#c0392b',wall:'#f3e2c0',icon:'👑',cost:0,up:0,slots:0,kind:'hall',desc:'王の家。村の中心。'},
 bakery: {n:'パン屋',s:2,col:'#d9773a',wall:'#fff3dc',icon:'🍞',cost:150*MAN,up:35*MAN,slots:3,job:'bakery',cap:100*MAN,kind:'shop',desc:'朝いちばんに人が集まる店。接客と段取りが命。'},
 market: {n:'市場の屋台',s:2,col:'#2f8fd0',wall:'#f2f6ff',icon:'🍎',cost:120*MAN,up:45*MAN,slots:2,job:'market',cap:95*MAN,kind:'shop',desc:'声を出して売る店。愛嬌がものを言う。'},
 smith:  {n:'鍛冶屋',s:2,col:'#5a5f6a',wall:'#e2d6c6',icon:'⚒️',cost:220*MAN,up:80*MAN,slots:2,job:'smith',cap:110*MAN,kind:'shop',desc:'職人の店。腕と根気。'},
 inn:    {n:'宿屋',s:3,col:'#8e44ad',wall:'#fff0e0',icon:'🛏️',cost:300*MAN,up:120*MAN,slots:4,job:'inn',cap:95*MAN,kind:'shop',desc:'旅人が泊まる。気配りと掃除。'},
 farm:   {n:'畑',s:2,col:'#6aa84f',wall:'#b07a3c',icon:'🥕',cost:80*MAN,up:25*MAN,slots:2,job:'farm',cap:70*MAN,kind:'farm',desc:'地道に育てる仕事。'},
 apoth:  {n:'薬屋',s:2,col:'#16a085',wall:'#eefaf4',icon:'🧪',cost:260*MAN,up:90*MAN,slots:2,job:'apothecary',cap:105*MAN,kind:'shop',desc:'ていねいさと知識の店。'},
 tavern: {n:'酒場',s:2,col:'#a0522d',wall:'#f5deb3',icon:'🍺',cost:100*MAN,up:20*MAN,slots:2,job:'tavern',cap:80*MAN,kind:'shop',desc:'旅人が集まる店。'},
 canteen:{n:'食堂',s:2,col:'#e67e22',wall:'#fff7e6',icon:'🍙',cost:160*MAN,up:50*MAN,slots:1,job:'canteen',kind:'welfare',mood:6,desc:'村の食堂。'},
 dorm:   {n:'寮',s:2,col:'#7f8c8d',wall:'#f4f4f4',icon:'🏠',cost:200*MAN,up:40*MAN,slots:0,kind:'welfare',mood:4,keep:1,desc:'村の寮。'},
 rest:   {n:'休憩所',s:1,col:'#27ae60',wall:'#e8f6e8',icon:'🍵',cost:60*MAN,up:15*MAN,slots:0,kind:'welfare',mood:3,desc:'小さな休憩所。'},
 school: {n:'研修所',s:2,col:'#2c3e50',wall:'#eef2f6',icon:'📘',cost:240*MAN,up:60*MAN,slots:1,job:'trainer',kind:'welfare',exp:1.5,desc:'村の研修所。'},
 vault:  {n:'金庫（守り）',s:2,col:'#7d6608',wall:'#d8d2c0',icon:'🔒',cost:180*MAN,up:30*MAN,slots:1,job:'ledger',kind:'guard',def:.25,r:1.5,desc:'お金を盗まれにくくする。'},
 gate:   {n:'門番小屋（守り）',s:1,col:'#6e2c00',wall:'#e9d8c0',icon:'🛡️',cost:90*MAN,up:20*MAN,slots:1,job:'gate',kind:'guard',def:.3,r:4,desc:'門を見張る。迎撃戦では敵の最初の一撃を受け止める。'},
 tower:  {n:'見張り台（守り）',s:1,col:'#784212',wall:'#e0c9a6',icon:'🔭',cost:110*MAN,up:20*MAN,slots:1,job:'watch',kind:'guard',def:.2,r:6,desc:'遠くまで見える。迎撃戦では先制攻撃。'},
 training:{n:'訓練場',s:2,col:'#b03a2a',wall:'#f0dcc0',icon:'🎯',cost:120*MAN,up:10*MAN,slots:0,kind:'train',desc:'戦いの仲間を鍛える。お金と素材でパーティのレベルが上がる。'},
 crystal:{n:'見張りの水晶',s:1,col:'#6a5acd',wall:'#d8d0f0',icon:'🔮',cost:70*MAN,up:10*MAN,slots:0,kind:'gadget',def:.12,r:4.5,desc:'映った者を知らせる。迎撃戦ではこちらのダメージが上がる。'},
 kennel: {n:'番犬小屋',s:1,col:'#8b5a2b',wall:'#e8d2b0',icon:'🐕',cost:60*MAN,up:12*MAN,slots:0,kind:'gadget',def:.1,r:3.5,desc:'においで気づく。走って逃げる夜盗に強い。'},
 naruko: {n:'鳴子',s:1,col:'#a08050',wall:'#efe0c0',icon:'🎐',cost:20*MAN,up:2*MAN,slots:0,kind:'gadget',def:.05,r:2.5,desc:'ひもにかかると鳴る。安いが範囲はせまい。'},
 lamp:   {n:'街灯',s:1,col:'#c08a30',wall:'#f5e6c0',icon:'🏮',cost:15*MAN,up:3*MAN,slots:0,kind:'gadget',def:.04,r:3,desc:'夜の暗がりを減らす。ほかの守りが見つけやすくなる。'}
};
const DEF_ITEMS=['gate','tower','vault','crystal','kennel','naruko','lamp'];
const BUILD_ORDER=['training','bakery','market','farm','smith','apoth','inn','gate','tower','vault','crystal','kennel','naruko','lamp'];
const RANKS=['N-','N','R','SR','SSR'];
const RCOL={'N-':'#8a8a8a',N:'#9aa4ad',R:'#3a9ad9',SR:'#b05ad8',SSR:'#e0a91a'};
const SAL={'N-':20,N:20,R:23,SR:27,SSR:32};
const isStreet=(x,y)=>(y===10||y===11)||(x===10||x===11);

// --- 人材データ
const FALLBACK_PEOPLE=[
 {id:'f1',name:'仮名 一郎',sex:'m',age:31,tier:'yaba',jobs:['bakery'],start:'SR',impression:'SSR',blame:'other',bio:'前職で店長代理3年',pr:'前のお店では売上を倍にしました！',iv:{roleplay:'いらっしゃいませ〜（すぐ引き下がる）',afterWarn:'いや、今のはお客さん役の方が…',retry:'（変わらない）',salaryQ:'長く勤めたら上がるものですよね？',ownPart:'特にないです。上が何もしてくれなかったので',reverseQ:'有給っていつから使えますか？'},lines:['私悪くないです','それほんとに私ですか？','聞いてないです'],incidents:['休憩が40分になっている','新人に仕事を押しつけている']},
 {id:'f2',name:'仮名 花',sex:'f',age:19,tier:'gem',jobs:['bakery','market'],start:'N',impression:'N',blame:'self',bio:'接客は未経験',pr:'あの…接客は初めてですが、がんばります',iv:{roleplay:'い、いらっしゃいませ…（最後にひと言すすめる）',afterWarn:'はい、すみません。メモしてもいいですか？',retry:'（ちゃんと直っている）',salaryQ:'できることを増やして、お店に貢献できたら…ですか？',ownPart:'もっと早く先輩に相談すればよかったです',reverseQ:'最初の1か月で覚えることは何ですか？'},lines:['はい、次から直します'],incidents:[]},
 {id:'f3',name:'仮名 次郎',sex:'m',age:42,tier:'normal',jobs:['smith','farm'],start:'R',impression:'R',blame:'self',bio:'畑仕事20年',pr:'体力には自信があります',iv:{roleplay:'まあ、ふつうに',afterWarn:'あ、はい',retry:'（半分くらい直る）',salaryQ:'仕事を覚えたら、ですかね',ownPart:'段取りが悪かったかもしれません',reverseQ:'道具は支給ですか？'},lines:['はい'],incidents:[]}
];
const people=()=>((typeof STAFF_DB!=='undefined')&&STAFF_DB.people&&STAFF_DB.people.length)?STAFF_DB.people:FALLBACK_PEOPLE;
const P_=id=>people().find(p=>p.id===id)||FALLBACK_PEOPLE.find(p=>p.id===id);
const jobName=j=>{const J=(typeof STAFF_DB!=='undefined')&&STAFF_DB.jobs&&STAFF_DB.jobs.find(x=>x.id===j);return J?J.name:j};
const typeName=c=>{const T=(typeof STAFF_DB!=='undefined')&&STAFF_DB.types&&STAFF_DB.types.find(x=>x.code===c);return T?T.name:''};

// --- 社員の計算
function lvOf(st){return 1+Math.floor(st.exp||0)}
function growRank(st){const p=P_(st.pid);let i=RANKS.indexOf(p.start||'N');const L=lvOf(st);const ups=[10,25,45].filter(t=>L>=t).length;return RANKS[Math.min(4,Math.max(i,1+ups))]}
function trueRank(st){const p=P_(st.pid);return p.tier==='yaba'?'N-':growRank(st)}
function shownRank(st){return st.rev?trueRank(st):(P_(st.pid).impression||'R')}
function titleOf(st){const L=lvOf(st);if(trueRank(st)!=='SSR'||L<60)return'';return L>=120?'伝説の'+jobName(P_(st.pid).jobs[0]):L>=90?'名人':'名店長'}
function salaryOf(st){return (SAL[shownRank(st)]||22)*MAN} // 本当の力を見抜くまでは、印象ランク分の給料を払う
const bOf=st=>S.blds.find(b=>b.id===st.b);
const staffIn=b=>S.staff.filter(st=>st.b===b.id);
const isYaba=st=>P_(st.pid).tier==='yaba';
function yabaNear(b){let n=0;for(const o of S.blds){if(o===b||!staffIn(o).some(isYaba))continue;const d=Math.hypot(o.x+BD[o.t].s/2-b.x-BD[b.t].s/2,o.y+BD[o.t].s/2-b.y-BD[b.t].s/2);if(d<=4.5)n++}return n}
function staffPower(st,b){const p=P_(st.pid),d=BD[b.t];const fit=d.job&&p.jobs.includes(d.job)?1:.55;const rf={'N-':.5,N:.55,R:.7,SR:.85,SSR:1}[growRank(st)]+Math.min(.3,Math.max(0,lvOf(st)-45)*.005);
 const mood=.6+.4*(st.mood??70)/100;const pen=Math.max(.55,Math.pow(.85,yabaNear(b)));return(p.tier==='yaba'?.3:1)*fit*rf*mood*pen}
// 12/22〜 人を置かなくても建てれば動く（採用・面接・ヤバ社員はなくした）
function bRevenue(b){const d=BD[b.t];if(!d.cap)return 0;const demand=.7+.1*S.rep;return d.cap*(.2+.45*(d.slots||1))*demand}
function upOf(b){const d=BD[b.t];return d.kind==='welfare'?0:(d.up||0)}
// --- 守り：守りの点数 × 守りの届く範囲（死角があると下がる）。門番がヤバいと全部ゆるむ
const bC=b=>{const z=BD[b.t].s/2;return[b.x+z,b.y+z]};
function yabaGate(){return S.blds.some(b=>b.t==='gate'&&staffIn(b).some(isYaba))}
function defActive(b){const k=BD[b.t];if(k.kind==='gadget')return true;return k.kind==='guard'}
function defTargets(){return S.blds.filter(b=>BD[b.t].cap||b.t==='vault'||b.t==='hall')}
function covered(b){const[cx,cy]=bC(b);return S.blds.some(o=>o!==b&&defActive(o)&&BD[o.t].r&&Math.hypot(bC(o)[0]-cx,bC(o)[1]-cy)<=BD[o.t].r+BD[b.t].s/2)||(b.t==='vault'&&defActive(b))}
function defInfo(){let base=0;for(const b of S.blds){const k=BD[b.t];if(k.kind!=='guard'&&k.kind!=='gadget')continue;base+=k.def}
 const tg=defTargets(),cov=tg.filter(covered),frac=tg.length?cov.length/tg.length:0,yg=yabaGate();let d=base*(.4+.6*frac);if(yg)d*=.35;
 return{d:Math.min(.85,d),base,frac,blind:tg.filter(b=>!covered(b)),yg}}
function defense(){return defInfo().d}

// --- 初期化
function pickPeople(n,filter){const used=new Set([...S.used,...S.staff.map(s=>s.pid),...S.apps.map(a=>a.pid)]);const pool=people().filter(p=>!used.has(p.id)&&(!filter||filter(p)));const out=[];while(out.length<n&&pool.length){out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])}return out}
function addStaff(p,b){S.staff.push({pid:p.id,b:b?b.id:null,exp:0,mood:70,rev:0,m:0});S.used.push(p.id)}
function setupVillage(){S.blds=[{id:S.nid++,t:'hall',x:12,y:12},{id:S.nid++,t:'bakery',x:7,y:12},{id:S.nid++,t:'farm',x:12,y:7}];S.noStaff=1;S.last=now();save()}
// 12/22 古いセーブ：社員はしまう（消さずに oldStaff へ）
if(!S.noStaff){S.oldStaff=(S.oldStaff||[]).concat(S.staff||[]);S.staff=[];S.apps=[];S.noStaff=1;save()}
function refreshApps(first){S.apps=S.apps.filter(a=>S.month-a.m<3);const need=4-S.apps.length;const ps=pickPeople(need,p=>first?p.tier!=='great':true);for(const p of ps)S.apps.push({pid:p.id,m:S.month,q:[]})}

// --- 月の締め
const REV_GOOD=['店員さんが感じよかった','焼きたてがおいしい！また来ます','名前を覚えてくれていてうれしい','困っていたら声をかけてくれた','品ぞろえがいい','笑顔で送り出してくれた'];
const REV_BAD=['店員がずっと私語してた','呼んでも来ない','レジで待たされた上に舌打ちされた','聞いたら「わからないです」だけ','開店時間なのに開いてなかった','店員が裏で座ってた'];
function monthTick(silent){const rep={m:S.month+1,rows:[],ev:[],rev:[],quit:[],lvup:[],total:0};
 if(S.raidPend&&S.month>=S.raidPend.m){const l=Math.max(0,S.gold)*.08;S.gold-=l;S.raidPend=null;rep.ev.push(`🐺 迎え撃たなかったので、狼の群れに村を荒らされた（${fmt(l)}G）`)}
 for(const b of S.blds){const d=BD[b.t];const ss=staffIn(b);if(!d.slots&&!d.up)continue;const sales=bRevenue(b),sal=0,up=upOf(b),pr=sales-sal-up;rep.total+=pr;
  if(d.kind!=='hall')rep.rows.push({b:b.id,n:d.n,sales,sal,up,pr,closed:false});
  for(const st of ss){if(isYaba(st)&&Math.random()<.55){const p=P_(st.pid);if(p.incidents&&p.incidents.length)rep.ev.push(`${d.n}：${p.name}「${pick(p.incidents)}」`)}}
  if(d.cap&&Math.random()<.8){const star=clamp(Math.round(3.6+rnd(-1.1,1.4)),1,5);rep.rev.push({n:d.n,star,t:star>=3?pick(REV_GOOD):pick(REV_BAD)})}}
 // 福利厚生
 const moodUp=S.blds.reduce((a,b)=>a+(BD[b.t].kind==='welfare'?(BD[b.t].mood||0):0),0),expM=S.blds.some(b=>b.t==='school'&&staffIn(b).length&&!staffIn(b).some(isYaba))?1.5:1;
 for(const st of S.staff){const p=P_(st.pid),b=bOf(st);st.m=(st.m||0)+1;
  const m0=st.mood??70;st.mood=clamp(m0+(62-m0)*.15+moodUp-(b?3*yabaNear(b):0)-(S.debtM?5:0),0,100);// 何もしなければ62あたりに落ち着く。福利厚生で上がる
  if(!b)continue;const before=growRank(st);
  if(p.blame==='self')st.exp=(st.exp||0)+.4*expM*(.8+st.mood/250);else{st.exp=(st.exp||0)+.008*expM;if(Math.random()<.2)st.exp=Math.max(0,st.exp-.05)}
  const after=growRank(st);if(after!==before&&p.tier!=='yaba')rep.lvup.push(`${p.name} が ${after} になった！`)}
 S.gold+=rep.total;S.month++;
 if(S.gold<0){S.debtM++;rep.ev.push('金庫が赤字です。戦って稼ごう');if(S.debtM>=2){const good=S.staff.filter(s=>!isYaba(s)).sort((a,b)=>RANKS.indexOf(trueRank(b))-RANKS.indexOf(trueRank(a)))[0];if(good){quit(good);rep.quit.push(`${P_(good.pid).name}「給料が遅れるなら…すみません」`)}}}else S.debtM=0;
 // 引き抜き（半年たってから）：優秀で満足度が低い人から。ヤバ社員には声がかからない
if(0){const keep=S.blds.some(b=>b.t==='dorm')?20:0;const c=S.staff.filter(s=>!isYaba(s)&&s.mood<55-keep).sort((a,b)=>lvOf(b)-lvOf(a))[0];if(c){quit(c);rep.quit.push(`${P_(c.pid).name} がとなりの村に引き抜かれた（満足度が低かった）`)}else if(Math.random()<.4)rep.ev.push('となりの村のヘッドハンターが来たが、誰もついていかなかった')}
 // 夜盗（中盤から）
 if((S.heists>0||S.month>=8)&&Math.random()<.18)nightRaid(rep);
 for(const r of rep.rev)S.repHist.push(r.star);S.repHist=S.repHist.slice(-14);if(S.repHist.length)S.rep=Math.round(S.repHist.reduce((a,b)=>a+b,0)/S.repHist.length*10)/10;
 if(!S.raidPend&&(S.plv>=2||Object.keys(S.btl||{}).length)&&Math.random()<.35){S.raidPend={m:S.month};rep.ev.push('⚠ 荒くれ狼の群れが村に近づいている！「戦う」から迎え撃とう（次の締めまで）')}
 S.reports.unshift(rep);S.reports=S.reports.slice(0,6);save();return rep}
const GATE_EXCUSE=['見てなかったです','私の担当の時間じゃないです','え、あれ泥棒だったんですか？','ちょっと休憩してただけです','聞いてないです'];
function nightRaid(rep){S.raids=(S.raids||0)+1;
 if(S.gold>0){S.pendRaid={gang:'黒つぐみ団',map:villageMap(),gold:S.gold,m:S.month};rep.ev.push('🌙 怪盗団「黒つぐみ団」が村に忍びこもうとしている！ 画面左の🌙から見届けよう');return}const I=defInfo();const act=S.blds.filter(defActive).filter(b=>b.t!=='vault');
 if(Math.random()<I.d){const b=act.length?pick(act):null;const by={gate:'門番が気づいて追い返した',tower:'見張り台から見つけて、夜盗は逃げていった',crystal:'見張りの水晶に映った夜盗が、あわてて逃げていった',kennel:'番犬に吠えられて、夜盗は何も取らずに逃げた',naruko:'鳴子がカラカラ鳴って、夜盗は逃げていった',lamp:'街灯で明るくて、夜盗は入るのをあきらめた'};rep.ev.push('🛡 夜盗が来たが、'+(b?by[b.t]:'何も取れずに逃げた'));return}
 const loss=Math.max(0,S.gold)*.1;if(loss<=0){rep.ev.push('夜盗が来たが、金庫が空で何も取れずに帰った');return}S.gold-=loss;
 let why=I.blind.length?`（${BD[I.blind[0].t].n}のあたりが死角だった）`:I.base<.2?'（守りが手薄）':'';
 rep.ev.push(`夜盗に入られ ${fmt(loss)}G 盗まれた${why}`)}
function quit(st){S.staff=S.staff.filter(s=>s!==st)}
function catchUp(){const t=now();let n=Math.floor((t-S.last)/S.hourSec);if(n<=0)return 0;n=Math.min(n,12);S.last+=n*S.hourSec;if(t-S.last>S.hourSec)S.last=t;const reps=[];for(let i=0;i<n;i++)reps.push(monthTick(true));return reps}

/* ===== 描画 ===== */
const cv=$('cv'),X=cv.getContext('2d');let W=0,H=0,DPR=1;const cam={x:0,y:N*TH/2,z:1};
function P(gx,gy,z=0){return[(gx-gy)*TW/2,(gx+gy)*TH/2-z]}
function poly(p,f,s,lw=1){X.beginPath();X.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)X.lineTo(p[i][0],p[i][1]);X.closePath();if(f){X.fillStyle=f;X.fill()}if(s){X.strokeStyle=s;X.lineWidth=lw;X.stroke()}}
function shade(hex,a){let c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255;const f=a<0?0:255,t=Math.abs(a);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return`rgb(${r},${g},${b})`}
function box(x0,y0,x1,y1,z0,z1,c){const st=shade(c,-.55);poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],shade(c,-.12),st);poly([P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1)],shade(c,-.28),st);poly([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],c,st)}
function gable(x0,y0,x1,y1,z,h,c){const m=(x0+x1)/2,st=shade(c,-.5);poly([P(x0,y1,z),P(m,y1,z+h),P(m,y0,z+h),P(x0,y0,z)],shade(c,.1),st);poly([P(m,y1,z+h),P(x1,y1,z),P(x1,y0,z),P(m,y0,z+h)],shade(c,-.15),st);poly([P(x0,y1,z),P(x1,y1,z),P(m,y1,z+h)],shade(c,-.05),st)}
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px'}
addEventListener('resize',resize);
const s2w=(sx,sy)=>[(sx-W/2)/cam.z+cam.x,(sy-H/2)/cam.z+cam.y];
const w2g=(wx,wy)=>[(wx/(TW/2)+wy/(TH/2))/2,(wy/(TH/2)-wx/(TW/2))/2];
function s2g(sx,sy){const[wx,wy]=s2w(sx,sy);return w2g(wx,wy)}
function drawGround(t){
 // 外側の草原
 poly([P(-6,-6),P(N+6,-6),P(N+6,N+6),P(-6,N+6)],'#5c9b3a');
 poly([P(0,0),P(N,0),P(N,N),P(0,N)],'#79b64a','#4f8a2f',2);
 for(let x=0;x<N;x++)for(let y=0;y<N;y++){if(isStreet(x,y)){poly([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],(x+y)%2?'#cbb894':'#d6c4a0','rgba(120,95,60,.35)')}else if((x*7+y*13)%11===0){const[a,b]=P(x+.5,y+.5);X.fillStyle='rgba(40,90,20,.25)';X.fillRect(a-2,b-1,4,2)}}
 // 外周の木
 for(let i=0;i<N;i+=2){tree(-1.2,i+.5,i);tree(N+.4,i+.5,i+3);tree(i+.5,-1.2,i+5);tree(i+.5,N+.4,i+7)}
 // ランタン（街灯）
 for(const[x,y]of[[9.6,9.6],[12.4,9.6],[9.6,12.4],[12.4,12.4],[4,9.6],[17,12.4],[9.6,4],[12.4,17]]){const[a,b]=P(x,y,0);X.fillStyle='#4a3020';X.fillRect(a-1.5,b-26,3,26);X.fillStyle='rgba(255,210,120,.95)';X.beginPath();X.arc(a,b-28,4,0,7);X.fill()}}
function tree(gx,gy,k){const[x,y]=P(gx,gy,0);X.fillStyle='#6b4420';X.fillRect(x-3,y-14,6,14);X.fillStyle=k%3?'#3f8a33':'#2f7d32';X.beginPath();X.arc(x,y-24,15,0,7);X.fill();X.fillStyle='rgba(255,255,255,.12)';X.beginPath();X.arc(x-5,y-29,6,0,7);X.fill()}
function drawGadget(b,t){const d=BD[b.t],x=b.x,y=b.y,[cx,cy]=P(x+.5,y+.5,0);
 X.fillStyle='rgba(30,70,15,.3)';X.beginPath();X.ellipse(cx,cy,16,8,0,0,7);X.fill();
 if(b.t==='crystal'){X.fillStyle='#6b5a4a';X.fillRect(cx-3,cy-30,6,30);const g=.6+.4*Math.sin(t*3+b.id);const rg=X.createRadialGradient(cx,cy-38,1,cx,cy-38,14);rg.addColorStop(0,`rgba(220,200,255,${g})`);rg.addColorStop(1,'rgba(140,110,255,0)');X.fillStyle=rg;X.beginPath();X.arc(cx,cy-38,14,0,7);X.fill();X.fillStyle='#9d8cf0';X.strokeStyle='#3a2a6a';X.lineWidth=1.5;X.beginPath();X.arc(cx,cy-38,7,0,7);X.fill();X.stroke();
  const a=Math.sin(t*.8+b.id)*.9;X.fillStyle='rgba(190,170,255,.18)';X.beginPath();X.moveTo(cx,cy-30);X.arc(cx,cy-30,60,a-.35,a+.35);X.closePath();X.fill()}
 else if(b.t==='kennel'){box(x+.2,y+.2,x+.8,y+.8,0,16,'#e8d2b0');gable(x+.14,y+.14,x+.86,y+.86,16,10,'#8b5a2b');const[dx,dy]=P(x+.5,y+1,0);X.fillStyle='#8a5a30';X.beginPath();X.ellipse(dx+6,dy-5,7,5,0,0,7);X.fill();X.beginPath();X.arc(dx+12,dy-10,4.5,0,7);X.fill();X.fillStyle='#222';X.fillRect(dx+13,dy-11,1.5,1.5);X.fillStyle='#6a3a18';X.fillRect(dx+9,dy-15,3,4)}
 else if(b.t==='naruko'){const[ax,ay]=P(x+.15,y+.5,0),[bx2,by2]=P(x+.85,y+.5,0);X.fillStyle='#6b4420';X.fillRect(ax-2,ay-22,4,22);X.fillRect(bx2-2,by2-22,4,22);X.strokeStyle='#d8c8a0';X.lineWidth=1.2;X.beginPath();X.moveTo(ax,ay-18);X.quadraticCurveTo(cx,cy-10,bx2,by2-18);X.stroke();for(let k=1;k<4;k++){const u=k/4,px=ax+(bx2-ax)*u,py=ay-18+(by2-ay)*u+Math.sin(u*Math.PI)*7+Math.sin(t*5+k)*.8;X.fillStyle='#c89a50';X.fillRect(px-2.5,py,5,7)}}
 else if(b.t==='lamp'){X.fillStyle='#4a3020';X.fillRect(cx-2,cy-40,4,40);const rg=X.createRadialGradient(cx,cy-42,1,cx,cy-42,22);rg.addColorStop(0,'rgba(255,220,140,.7)');rg.addColorStop(1,'rgba(255,200,100,0)');X.fillStyle=rg;X.beginPath();X.arc(cx,cy-42,22,0,7);X.fill();X.fillStyle='#e8503a';X.strokeStyle='#5a2010';X.beginPath();X.ellipse(cx,cy-42,6,8,0,0,7);X.fill();X.stroke()}
 if(sel===b.id){poly([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],null,'#ffe066',3)}}
function drawBld(b,t){const d=BD[b.t],s=d.s,x=b.x,y=b.y,ss=staffIn(b);if(d.kind==='gadget')return drawGadget(b,t);const closed=false;
 poly([P(x+.05,y+.05),P(x+s-.05,y+.05),P(x+s-.05,y+s-.05),P(x+.05,y+s-.05)],'rgba(30,70,15,.35)');
 if(b.t==='farm'){for(let i=0;i<4;i++){const yy=y+.2+i*(s-.4)/4;poly([P(x+.2,yy),P(x+s-.2,yy),P(x+s-.2,yy+.3),P(x+.2,yy+.3)],'#8a5a2b');for(let j=0;j<5;j++){const[a,c]=P(x+.35+j*(s-.6)/4,yy+.15,4);X.fillStyle=i%2?'#ff8c1a':'#5cbf3a';X.beginPath();X.arc(a,c,3.5,0,7);X.fill()}}}
 else if(b.t==='market'){box(x+.3,y+.3,x+s-.3,y+s-.3,0,14,'#b07a3c');const st=['#e74c3c','#fff'];for(let i=0;i<4;i++){const x0=x+.2+i*(s-.4)/4;poly([P(x0,y+.2,30),P(x0+(s-.4)/4,y+.2,30),P(x0+(s-.4)/4,y+s-.2,22),P(x0,y+s-.2,22)],st[i%2],'rgba(0,0,0,.2)')}for(let j=0;j<5;j++){const[a,c]=P(x+.5+j*.22,y+s-.35,16);X.fillStyle=['#e74c3c','#f1c40f','#27ae60'][j%3];X.beginPath();X.arc(a,c,3,0,7);X.fill()}}
 else{const hh=b.t==='hall'?46:b.t==='inn'?44:b.t==='tower'?60:30,i=.18;box(x+i,y+i,x+s-i,y+s-i,0,hh,d.wall);
  // 窓・扉
  const[dx,dy]=P(x+s/2,y+s-i,0);X.fillStyle=closed?'#7a5a3a':'#5a3418';X.fillRect(dx-6,dy-16,12,16);if(closed){X.strokeStyle='#4a3020';X.lineWidth=2;for(let k=0;k<3;k++){X.beginPath();X.moveTo(dx-8,dy-14+k*5);X.lineTo(dx+8,dy-12+k*5);X.stroke()}}
  const[wx,wy]=P(x+s-i,y+s*.45,hh*.55);X.fillStyle=closed?'#556':'rgba(255,220,130,.95)';X.fillRect(wx-5,wy-5,8,8);
  if(b.t==='tower'){box(x+.1,y+.1,x+s-.1,y+s-.1,hh,hh+10,'#a0703c')}
  gable(x+i-.08,y+i-.08,x+s-i+.08,y+s-i+.08,hh,b.t==='hall'?30:20,d.col);
  if(b.t==='bakery'||b.t==='canteen'){const[cx,cy]=P(x+.5,y+.6,hh+22);X.fillStyle='#6b4a3a';X.fillRect(cx-3,cy-8,6,14);for(let k=0;k<3;k++){X.fillStyle=`rgba(255,255,255,${.35-k*.1})`;X.beginPath();X.arc(cx+Math.sin(t*1.5+k)*3,cy-14-k*8-(t*8%8),4+k,0,7);X.fill()}}
  if(b.t==='hall'){const[fx,fy]=P(x+s/2,y+s/2,hh+30);X.strokeStyle='#4a3020';X.lineWidth=2;X.beginPath();X.moveTo(fx,fy);X.lineTo(fx,fy-22);X.stroke();X.fillStyle='#e74c3c';X.beginPath();X.moveTo(fx,fy-22);X.lineTo(fx+14+Math.sin(t*4)*2,fy-18);X.lineTo(fx,fy-13);X.fill()}}
 // 看板
 const[sx,sy]=P(x+s/2,y+s/2,b.t==='hall'?96:b.t==='farm'?20:b.t==='tower'?92:66);X.fillStyle='rgba(255,250,235,.95)';X.strokeStyle='#6b4420';X.lineWidth=2;X.beginPath();X.roundRect(sx-13,sy-13,26,24,6);X.fill();X.stroke();X.font='15px sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText(d.icon,sx,sy-1);
 if(closed){X.fillStyle='rgba(60,40,30,.9)';X.beginPath();X.roundRect(sx-26,sy+14,52,16,4);X.fill();X.fillStyle='#fff';X.font='bold 11px sans-serif';X.fillText('休業中',sx,sy+22)}
 if(sel===b.id){poly([P(x,y),P(x+s,y),P(x+s,y+s),P(x,y+s)],null,'#ffe066',3)}}
// --- 黒いモヤ
const mist=[];
function updMist(dt){for(const b of S.blds){if(!staffIn(b).some(st=>isYaba(st)))continue;if(Math.random()<dt*5){const s=BD[b.t].s;mist.push({gx:b.x+rnd(0,s),gy:b.y+rnd(0,s),vx:rnd(-.5,.5),vy:rnd(-.5,.5),z:rnd(10,40),life:rnd(2,4),max:4,r:rnd(10,22)})}}
 for(let i=mist.length-1;i>=0;i--){const m=mist[i];m.life-=dt;if(m.life<=0){mist.splice(i,1);continue}m.gx+=m.vx*dt;m.gy+=m.vy*dt;m.z+=4*dt}}
function drawMist(){for(const m of mist){const[x,y]=P(m.gx,m.gy,m.z);const a=Math.min(1,m.life/m.max)*.35;const g=X.createRadialGradient(x,y,0,x,y,m.r);g.addColorStop(0,`rgba(30,20,40,${a})`);g.addColorStop(1,'rgba(30,20,40,0)');X.fillStyle=g;X.beginPath();X.arc(x,y,m.r,0,7);X.fill()}}
// --- ちびキャラ（社員とお客さん）
const walkers=[];
function staffAnchor(st){const b=bOf(st);if(!b)return null;const s=BD[b.t].s;return{fx:b.x+s/2,fy:b.y+s+.35,bx:b.x+s-.2,by:b.y+.2}}
function syncWalkers(){const ids=new Set(S.staff.filter(s=>s.b).map(s=>s.pid));for(let i=walkers.length-1;i>=0;i--){const w=walkers[i];if(w.kind==='staff'&&!ids.has(w.pid))walkers.splice(i,1)}
 for(const st of S.staff){if(!st.b)continue;let w=walkers.find(x=>x.kind==='staff'&&x.pid===st.pid);const a=staffAnchor(st);if(!w){w={kind:'staff',pid:st.pid,gx:a.fx,gy:a.fy,tx:a.fx,ty:a.fy,t:0,seed:Math.random()*9};walkers.push(w)}w.a=a;w.yaba=isYaba(st)}
 // 12/22 パーティの仲間が村を歩く（タップで話す）
 if(typeof Battle!=='undefined'){const pt=myParty();for(let i=walkers.length-1;i>=0;i--){const w=walkers[i];if(w.kind==='hero'&&!pt.includes(w.id))walkers.splice(i,1)}
  for(const id of pt){if(!walkers.some(w=>w.kind==='hero'&&w.id===id)){const h=Battle.HEROES[id];const q=streetPt();walkers.push({kind:'hero',id,name:h.name,c:h.col,hair:h.hair,gx:q[0],gy:q[1],tx:q[0],ty:q[1],t:0,seed:Math.random()*9})}}}
 const want=2+Math.round(S.rep*2);const cs=walkers.filter(w=>w.kind==='cust');if(cs.length<want&&Math.random()<.05)spawnCust()}
function spawnCust(){const shops=S.blds.filter(b=>BD[b.t].cap);const tg=shops.length?pick(shops):null;const fromV=Math.random()<.5;const e=fromV?[10.5,-.5]:[-.5,10.5];
 const w={kind:'cust',gx:e[0],gy:e[1],path:[],t:0,seed:Math.random()*9,c:pick(['#e74c3c','#3498db','#9b59b6','#e67e22','#16a085']),hair:pick(['#5a3a22','#2a1a10','#c08a3a','#888'])};
 if(tg){const s=BD[tg.t].s,dx=tg.x+s/2,dy=tg.y+s+.4;w.path=[[10.5,10.5],[dx,10.5],[dx,dy],['wait',2+Math.random()*2,tg.id],[dx,10.5],[fromV?N+.5:10.5,fromV?10.5:N+.5]]}else w.path=[[10.5,10.5],[N+.5,10.5]];walkers.push(w)}
function streetPt(){const r=Math.random(),v=rnd(1.5,N-1.5);return r<.5?[v,rnd(10.2,11.8)]:[rnd(10.2,11.8),v]}
function updWalkers(dt,t){for(let i=walkers.length-1;i>=0;i--){const w=walkers[i];w.t+=dt;
 if(w.kind==='hero'){if(w.say>0)w.say-=dt;const dx=w.tx-w.gx,dy=w.ty-w.gy,d=Math.hypot(dx,dy);if(d<.05){w.wait=(w.wait||0)-dt;w.mv=false;if(w.wait<=0){const q=Math.random()<.5?[w.gx+rnd(-3,3),w.gy]:[w.gx,w.gy+rnd(-3,3)];const onS=isStreet(Math.floor(q[0]),Math.floor(q[1]))&&q[0]>1&&q[1]>1&&q[0]<N-1&&q[1]<N-1;const z=onS?q:streetPt();w.tx=z[0];w.ty=z[1];w.wait=rnd(1.5,4)}}else{const sp=.8*dt;w.gx+=dx/d*Math.min(d,sp);w.gy+=dy/d*Math.min(d,sp);w.mv=true}continue}
 if(w.kind==='staff'){const a=w.a;if(!a)continue;if(w.yaba){// 裏で座りこむ／ときどきいなくなる
   const ph=Math.floor((t+w.seed*7)/9)%4;w.hide=ph===3;w.tx=a.bx;w.ty=a.by;w.sit=true}else{w.sit=false;w.hide=false;if(Math.hypot(w.tx-w.gx,w.ty-w.gy)<.05){w.tx=a.fx+rnd(-.8,.8);w.ty=a.fy+rnd(-.1,.6)}}
  const dx=w.tx-w.gx,dy=w.ty-w.gy,d=Math.hypot(dx,dy);if(d>.02){const sp=(w.yaba?.6:.9)*dt;w.gx+=dx/d*Math.min(d,sp);w.gy+=dy/d*Math.min(d,sp);w.mv=true}else w.mv=false;continue}
 const p=w.path[0];if(!p){walkers.splice(i,1);continue}
 if(p[0]==='wait'){p[1]-=dt;w.mv=false;if(p[1]<=0){const b=S.blds.find(x=>x.id===p[2]);w.mad=b&&staffIn(b).some(isYaba)&&Math.random()<.6;w.path.shift()}continue}
 const dx=p[0]-w.gx,dy=p[1]-w.gy,d=Math.hypot(dx,dy);if(d<.05){w.path.shift();continue}const sp=1.3*dt;w.gx+=dx/d*Math.min(d,sp);w.gy+=dy/d*Math.min(d,sp);w.mv=true;if(w.gx<-1||w.gx>N+1||w.gy<-1||w.gy>N+1)walkers.splice(i,1)}}
function drawChibi(w,t){if(w.hide)return;const[x,y]=P(w.gx,w.gy,0);const bob=w.mv?Math.abs(Math.sin(t*10+w.seed))*2:0,sit=w.sit?5:0;
 X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(x,y,6,3,0,0,7);X.fill();
 const body=w.kind==='staff'?'#f7f1e3':w.c;X.fillStyle=body;X.strokeStyle='#3a2a1a';X.lineWidth=1.2;X.beginPath();X.roundRect(x-5,y-15-bob+sit,10,11-sit/2,3);X.fill();X.stroke();
 if(w.kind==='staff'){X.fillStyle='#c0392b';X.fillRect(x-4,y-11-bob+sit,8,6-sit/2)}
 X.fillStyle='#ffe0bd';X.beginPath();X.arc(x,y-21-bob+sit,6.5,0,7);X.fill();X.stroke();
 X.fillStyle=w.hair||'#5a3a22';X.beginPath();X.arc(x,y-23-bob+sit,6.5,Math.PI,0);X.fill();
 X.fillStyle='#222';X.fillRect(x-3,y-21-bob+sit,1.6,1.8);X.fillRect(x+1.5,y-21-bob+sit,1.6,1.8);
 // 吹き出し
 let bub=null;if(w.kind==='staff'&&w.yaba)bub=['zzz','…','ふぁ〜'][Math.floor(t/2+w.seed)%3];
 if(w.kind==='staff'&&!w.yaba){const st=S.staff.find(s=>s.pid===w.pid);const b=st&&bOf(st);if(b&&yabaNear(b)&&Math.floor(t/3+w.seed)%2===0)bub='…'}
 if(w.kind==='cust'&&w.mad)bub='💢';
 if(w.kind==='hero'){X.font='bold 9px sans-serif';X.textAlign='center';X.textBaseline='middle';X.lineWidth=3;X.strokeStyle='rgba(0,0,0,.6)';X.strokeText(w.name,x,y-34-bob);X.fillStyle='#ffe066';X.fillText(w.name,x,y-34-bob);if(w.say>0)bub='♪'}
 if(bub){X.fillStyle='rgba(255,255,255,.92)';X.strokeStyle='#555';X.beginPath();X.roundRect(x-12,y-44,24,14,6);X.fill();X.stroke();X.fillStyle='#333';X.font='bold 10px sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText(bub,x,y-37)}}

let sel=null,placing=null,T=0,last=performance.now(),showDef=false;
function ring(cx,cy,r,fill,stroke){X.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,[px,py]=P(cx+Math.cos(a)*r,cy+Math.sin(a)*r);i?X.lineTo(px,py):X.moveTo(px,py)}X.closePath();X.fillStyle=fill;X.fill();X.strokeStyle=stroke;X.lineWidth=1.5;X.setLineDash([6,4]);X.stroke();X.setLineDash([])}
function drawDefRings(pl){for(const b of S.blds){const k=BD[b.t];if(!k.r||!DEF_ITEMS.includes(b.t))continue;const[cx,cy]=bC(b);const on=defActive(b);ring(cx,cy,k.r,on?'rgba(80,160,255,.13)':'rgba(120,120,120,.10)',on?'rgba(140,200,255,.8)':'rgba(200,200,200,.6)')}
 if(pl&&BD[pl.t].r){const z=BD[pl.t].s/2;ring(pl.x+z,pl.y+z,BD[pl.t].r,'rgba(120,255,140,.16)','rgba(160,255,170,.9)')}}
function drawBlind(t){const a=.45+.25*Math.sin(t*4);for(const b of defInfo().blind){const s=BD[b.t].s;poly([P(b.x,b.y),P(b.x+s,b.y),P(b.x+s,b.y+s),P(b.x,b.y+s)],`rgba(255,40,40,${a*.35})`,`rgba(255,80,80,${a})`,2);const[lx,ly]=P(b.x+s/2,b.y+s/2,s>1?110:70);X.fillStyle='rgba(190,20,20,.92)';X.beginPath();X.roundRect(lx-20,ly-9,40,18,5);X.fill();X.fillStyle='#fff';X.font='bold 11px sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText('死角',lx,ly)}
 if(yabaGate()){const g=S.blds.find(b=>b.t==='gate'&&staffIn(b).some(isYaba));const[lx,ly]=P(g.x+.5,g.y+.5,92);X.fillStyle='rgba(255,255,255,.95)';X.strokeStyle='#a33';X.lineWidth=2;X.beginPath();X.roundRect(lx-56,ly-11,112,22,8);X.fill();X.stroke();X.fillStyle='#a33';X.font='bold 11px sans-serif';X.fillText('「見てなかったです」',lx,ly)}}
function updDefBtn(){const e=$('bDef');if(e)e.classList.toggle('on',showDef)}
function frame(){const t=performance.now(),dt=Math.min(.05,(t-last)/1000);last=t;T+=dt;
 syncWalkers();updWalkers(dt,T);updMist(dt);
 X.setTransform(DPR,0,0,DPR,0,0);X.fillStyle='#3f7a2a';X.fillRect(0,0,W,H);
 X.setTransform(DPR*cam.z,0,0,DPR*cam.z,DPR*(W/2-cam.x*cam.z),DPR*(H/2-cam.y*cam.z));
 drawGround(T);if(showDef||(placing&&DEF_ITEMS.includes(placing.t)))drawDefRings(placing);
 const items=[...S.blds.map(b=>({k:b.x+b.y+BD[b.t].s*2-.5,f:()=>drawBld(b,T)})),...walkers.map(w=>({k:w.gx+w.gy,f:()=>drawChibi(w,T)}))];
 if(placing){const d=BD[placing.t];items.push({k:999,f:()=>{X.globalAlpha=.6;drawBld({id:-1,t:placing.t,x:placing.x,y:placing.y},T);X.globalAlpha=1;poly([P(placing.x,placing.y),P(placing.x+d.s,placing.y),P(placing.x+d.s,placing.y+d.s),P(placing.x,placing.y+d.s)],canPlace(placing.t,placing.x,placing.y)?'rgba(80,255,80,.25)':'rgba(255,60,60,.35)','#fff',2)}})}
 items.sort((a,b)=>a.k-b.k);for(const it of items)it.f();drawMist();if(showDef)drawBlind(T);
 requestAnimationFrame(frame)}

// --- 操作（ドラッグ・ピンチ・タップ）
const ptr=new Map();let drag=null,pinch=null,moved=false;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;if(ptr.size===1)drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};if(ptr.size===2){const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:cam.z}}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&ptr.size===2){const[a,b]=[...ptr.values()];cam.z=clamp(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,.5,2.2);moved=true;return}
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)moved=true;if(moved&&!placing){cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z;clampCam()}if(placing&&moved){const[gx,gy]=s2g(e.clientX,e.clientY);const s=BD[placing.t].s;placing.x=Math.round(gx-s/2);placing.y=Math.round(gy-s/2);updPlaceBtn()}}});
cv.addEventListener('pointerup',e=>{ptr.delete(e.pointerId);if(ptr.size<2)pinch=null;if(ptr.size===0){if(!moved)tapAt(e.clientX,e.clientY);drag=null}});
cv.addEventListener('wheel',e=>{e.preventDefault();cam.z=clamp(cam.z*(e.deltaY<0?1.1:.9),.5,2.2)},{passive:false});
function clampCam(){cam.x=clamp(cam.x,-N*TW*.5,N*TW*.5);cam.y=clamp(cam.y,0,N*TH)}
function bAt(gx,gy){return S.blds.find(b=>gx>=b.x&&gx<b.x+BD[b.t].s&&gy>=b.y&&gy<b.y+BD[b.t].s)}
function tapAt(sx,sy){if(placing){const[gx,gy]=s2g(sx,sy);const s=BD[placing.t].s;placing.x=Math.round(gx-s/2);placing.y=Math.round(gy-s/2);updPlaceBtn();return}
 {const[wx,wy]=s2w(sx,sy);const hw=walkers.find(w=>{if(w.kind!=='hero')return false;const[x,y]=P(w.gx,w.gy,0);return Math.abs(wx-x)<14&&wy>y-34&&wy<y+4});if(hw){const c=typeof NK!=='undefined'&&NK.data&&NK.data[hw.id];hw.say=2.5;sfx('tap');toast(`${hw.name}「${c?c.lines.home:'よろしくね！'}」`,'ok');return}}
 // 建物は高さがあるので、少し上もさがす
 for(const z of[0,12,24,36]){const[gx,gy]=s2g(sx,sy+z*cam.z);const b=bAt(Math.floor(gx),Math.floor(gy));if(b){sfx('tap');selectB(b);return}}selectB(null)}
function canPlace(t,x,y){const s=BD[t].s;if(x<0||y<0||x+s>N||y+s>N)return false;for(let i=x;i<x+s;i++)for(let j=y;j<y+s;j++){if(isStreet(i,j))return false;if(bAt(i,j))return false}return true}

/* ===== UI ===== */
function hud(){if(typeof raidBtn==='function')raidBtn();S.shops=S.blds.filter(b=>BD[b.t].cap).length;$('hGold').textContent=fmt(S.gold)+'G';{const g=$('hGem');if(g)g.textContent='💎'+(S.gems||0)}$('hGold').classList.toggle('neg',S.gold<0);const y=Math.floor(S.month/12)+1,m=S.month%12+1;$('hMonth').textContent=`${y}年目 ${m}月`;$('hRep').textContent='★'+S.rep.toFixed(1);$('hStaff').textContent='仲間'+((S.own||[]).length)+'人';
 const left=Math.max(0,S.last+S.hourSec-now());$('hNext').textContent=`締めまで ${Math.floor(left/60)}分`;$('bHeist').classList.remove('lock');$('rankV').textContent=villageRank();const rb=$('bHeist').querySelector('.badge');if(rb)rb.textContent=S.raidPend?'!':''}
function villageRank(){const shops=S.blds.filter(b=>BD[b.t].cap).length;const sc=shops*2+S.rep*2+S.staff.length*.5;return sc>=40?'都':sc>=26?'城下町':sc>=16?'町':'村'}
function heistOpen(){if(typeof storyOpens==='function')return storyOpens().some(o=>/潜入/.test(o))||S.heists>0;return S.month>=3}
setInterval(()=>{hud();const r=catchUp();if(r&&r.length)showReport(r[r.length-1],r.length)},1000);
function selectB(b){sel=b?b.id:null;const pn=$('bpanel');if(!b){pn.style.display='none';return}pn.style.display='block';renderPanel(b)}
function rankChip(r){return`<span class="rk" style="background:${RCOL[r]||'#999'}">${r}</span>`}
function renderPanel(b){const d=BD[b.t],ss=staffIn(b),pn=$('bpanel');
 let h=`<div class="bp-h"><b>${d.icon} ${d.n}</b><button class="x2" id="bpX">✕</button></div><div class="bp-d">${d.desc}</div>`;
 if(d.cap){const rev=bRevenue(b),sal=0;h+=`<div class="bp-m">月の見込み：売上 ${fmt(rev)}G − 給料 ${fmt(sal)}G − 維持費 ${fmt(d.up)}G ＝ <b class="${rev-sal-d.up<0?'neg':'pos'}">${fmt(rev-sal-d.up)}G</b>${yabaNear(b)?`<br><span class="neg">となりから黒いモヤが来ています（やる気↓）</span>`:''}</div>`}
 if(d.kind==='guard'||d.kind==='gadget'){const I=defInfo();h+=`<div class="bp-m">村の守り：<b>${Math.round(I.d*100)}%</b>（守りの届く範囲 ${Math.round(I.frac*100)}%）${I.yg?'<br><span class="neg">門番がヤバ社員：ほかの守りもゆるんでいます</span>':''}${I.blind.length?`<br><span class="neg">死角：${I.blind.map(x=>BD[x.t].n).join('・')}</span>`:''}</div>`;if(!showDef){showDef=true;updDefBtn()}}
 if(0){h+=`<div class="slots">`;for(let i=0;i<d.slots;i++){const st=ss[i];if(st){const p=P_(st.pid),r=shownRank(st);const ttl=titleOf(st);
   h+=`<div class="slot">${rankChip(r)}<div class="sn"><b>${esc(p.name)}</b> Lv${lvOf(st)}${ttl?` <span class="ttl">${ttl}</span>`:''}<br><small>満足度 ${Math.round(st.mood)}　${st.rev?'':'（ランクは面接の印象）'}</small></div><button class="btn s" data-talk="${p.id}">面談</button><button class="btn s r" data-off="${p.id}">外す</button></div>`}
  else h+=`<div class="slot empty"><span>空き</span><button class="btn s y" data-put="${b.id}">人を置く</button></div>`}h+=`</div>`}
 if(b.t==='training'){const c=trainCost();const bo=partyBonus();h+=`<div class="bp-m">パーティ Lv <b>${S.plv}</b>（攻撃・HP +${Math.round((S.plv-1)*8)}%）<br>村の建物から：攻撃 +${Math.round(bo.atk*100)}%（鍛冶屋）・HP +${Math.round(bo.hp*100)}%（宿屋）<br>素材 ${S.mat||0}こ</div><button class="btn y wide" id="bpTrain">鍛える（${fmt(c.g)}G・素材${c.m}こ）</button>`}
 pn.innerHTML=h;$('bpX').onclick=()=>selectB(null);
 pn.querySelectorAll('[data-put]').forEach(e=>e.onclick=()=>openPut(b));
 pn.querySelectorAll('[data-off]').forEach(e=>e.onclick=()=>{const st=S.staff.find(s=>s.pid===e.dataset.off);st.b=null;save();sfx('tap');renderPanel(b)});
 pn.querySelectorAll('[data-talk]').forEach(e=>e.onclick=()=>talk(S.staff.find(s=>s.pid===e.dataset.talk)));
 const ap=$('bpApps');if(ap)ap.onclick=openApps;
 const tr=$('bpTrain');if(tr)tr.onclick=()=>{const c=trainCost();if(S.gold<c.g||(S.mat||0)<c.m){toast(S.gold<c.g?'お金が足りません':'素材が足りません。戦って集めよう','bad');return}S.gold-=c.g;S.mat-=c.m;S.plv++;save();sfx('ok');hud();toast(`パーティ Lv ${S.plv} になった！`,'ok');renderPanel(b);setTimeout(checkJoin,900)}}
function raidDefs(){const n=t=>S.blds.filter(b=>b.t===t&&defActive(b)).length;return{tower:Math.min(2,n('tower')),gate:Math.min(2,n('gate')),crystal:n('crystal')>0?1:0,kennel:n('kennel')>0?1:0}}
function trainCost(){return{g:(20+15*(S.plv-1))*MAN,m:3+2*(S.plv-1)}}
function partyBonus(){const n=t=>Math.min(2,S.blds.filter(b=>b.t===t).length);return{atk:.05*n('smith'),hp:.05*n('inn')}}
function openPut(b){const d=BD[b.t];const free=S.staff.filter(s=>!s.b);const list=free.length?free:S.staff.filter(s=>s.b!==b.id);
 openModal(`${d.n}に置く人`,`<div class="note">${d.job?`この職場に向いている人には「向いてる」が付きます。`:''}</div><div class="plist">${list.map(st=>{const p=P_(st.pid),fit=d.job&&p.jobs.includes(d.job);const cur=bOf(st);return`<button class="pcard" data-p="${p.id}">${rankChip(shownRank(st))}<div><b>${esc(p.name)}</b>（${p.age}）${fit?'<span class="fit">向いてる</span>':''}<br><small>${esc(typeName(p.type))}　得意：${p.jobs.map(jobName).join('・')}${cur?`<br>いま：${BD[cur.t].n}`:''}</small></div></button>`}).join('')||'<div class="note">社員がいません。酒場で面接しましょう。</div>'}</div>`);
 $('mB').querySelectorAll('[data-p]').forEach(e=>e.onclick=()=>{const st=S.staff.find(s=>s.pid===e.dataset.p);if(staffIn(b).length>=d.slots){toast('空きがありません','bad');return}st.b=b.id;save();sfx('ok');closeModal();renderPanel(b);toast(`${P_(st.pid).name} を ${d.n} に置きました`,'ok');checkStory()})}

// --- 面談（メッキがはがれる）
function talk(st){const p=P_(st.pid);
 if(st.rev){openModal('面談',`<div class="talk">${rankChip(shownRank(st))} <b>${esc(p.name)}</b><p>「${esc(pick(p.lines||['はい']))}」</p><p class="note">${isYaba(st)?'もう本当の評価はわかっています。辞めてもらうこともできます。':'経験値：'+(p.blame==='self'?'ちゃんと積み上がっている':'ほとんど積み上がっていない')}</p>${isYaba(st)?`<button class="btn r" id="fireB">辞めてもらう</button>`:''}</div>`);const f=$('fireB');if(f)f.onclick=()=>fire(st);return}
 const ranks=RANKS.slice(RANKS.indexOf(p.impression||'R'),undefined).reverse();// SSR→…
 const steps=isYaba(st)?RANKS.slice(0,RANKS.indexOf(p.impression||'SR')+1).reverse():null;
 const b=bOf(st);const qs=isYaba(st)?[
   ['最近、店の数字が落ちているようだが',(p.lines&&p.lines[0])||'私悪くないです'],
   ['お客さんから声が届いている',(p.lines&&p.lines[1])||'それほんとに私ですか？'],
   ['持ち場を離れていると聞いた',(p.lines&&p.lines[2])||'聞いてないです'],
   ['……',p.iv&&p.iv.ownPart||'私、前の村ではSSRって呼ばれてたんですけど']]:[
   ['最近どうだ？',p.iv&&p.iv.afterWarn||'はい、なんとか'],['困っていることは？',p.iv&&p.iv.ownPart||'特にないです']];
 let i=0;const card=r=>`<div class="card2" id="c2"><div class="c2r" style="background:${RCOL[r]}">${r}</div><div class="c2n">${esc(p.name)}</div></div>`;
 openModal('面談',`<div class="talkwrap">${card(isYaba(st)?steps[0]:shownRank(st))}<div class="tlog" id="tlog"></div><button class="btn y" id="tNext">話す</button></div>`);
 const next=()=>{const log=$('tlog');if(!log)return;if(i<qs.length){const[q,a]=qs[i];log.innerHTML+=`<p class="kq">王「${esc(q)}」</p><p class="ka">${esc(p.name)}「${qt(a)}」</p>`;log.scrollTop=1e4;
   if(isYaba(st)){const r=steps[Math.min(steps.length-1,i+1)];const c=$('c2');c.classList.remove('peel');void c.offsetWidth;c.classList.add('peel');c.querySelector('.c2r').textContent=r;c.querySelector('.c2r').style.background=RCOL[r];sfx(r==='N-'?'stamp':'peel');if(r==='N-')c.classList.add('stamp')}
   i++;if(i>=qs.length)$('tNext').textContent='……'}
  else{st.rev=1;save();closeModal();if(isYaba(st))blackLines(['面接の印象だけで、SSRだと思ってしまった……','見る目が、なかった……'],()=>{blackLines(['……ゲームだからだと思ってる？','現実のマネジメントは、もっとドロドロしてるぜ。'],()=>{if(b)renderPanel(b)},true)});
   else{const tr=trueRank(st);const up=RANKS.indexOf(tr)>RANKS.indexOf(p.impression||'N');sfx(up?'shine':'ok');toast(up?`${p.name} の本当の評価は ${tr}！ 面接では見えなかった光るもの`:`${p.name} の本当の評価は ${tr}`,'ok');if(b)renderPanel(b)}}};
 $('tNext').onclick=next;next()}
function blackLines(lines,done,big){const el=document.createElement('div');el.className='black';document.body.appendChild(el);let i=0;const show=()=>{if(i>=lines.length){el.remove();done&&done();return}el.innerHTML=`<div class="bl${big?' big':''}">${lines[i]}</div><div class="bln">▼</div>`;i++};el.onclick=show;show()}
function fire(st){const p=P_(st.pid);closeModal();confirmBox(`<b>${esc(p.name)}</b> に辞めてもらいますか？`,()=>{const b=bOf(st);quit(st);blackLines([`${esc(p.name)}「${esc(pick(['後悔しますよ','この村、ブラックですよね','私がいないと回らないと思いますけど']))}」`],()=>{if(b){for(const o of S.blds){const d=Math.hypot(o.x-b.x,o.y-b.y);if(d<6)for(const s of staffIn(o))s.mood=clamp(s.mood+12,0,100)}}save();toast('まわりの社員「正直、助かりました」','ok');if(b)renderPanel(b);checkStory()})},'辞めてもらう')}

const qt=t=>esc(String(t||'……').replace(/^「([\s\S]*)」$/,'$1'));
// --- 応募者と面接
const QS=[['pr','自己PRを聞く',0],['roleplay','ロープレをさせる',1],['salaryQ','「給料を上げるには何が必要？」',1],['ownPart','「前の職場で、自分にできたことは？」',1],['reverseQ','逆質問を聞く',1]];
function openApps(){refreshApps();const list=S.apps.map(a=>{const p=P_(a.pid);return`<button class="pcard" data-a="${p.id}">${rankChip(p.impression||'R')}<div><b>${esc(p.name)}</b>（${p.age}）<br><small>${esc(p.bio||'')}</small><br><small class="note">${3-(S.month-a.m)}か月以内に決めないと、他の村へ流れます</small></div></button>`}).join('');
 openModal('酒場：応募者',`<div class="note">ランクは<b>面接の印象</b>です。話がうまい人ほど高く出ます。質問は1人3つまで。</div><div class="plist">${list||'<div class="note">今は応募者がいません。来月また来ます。</div>'}</div>`);
 $('mB').querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>interview(e.dataset.a))}
function interview(pid){const a=S.apps.find(x=>x.pid===pid),p=P_(pid);a.q=a.q||[];
 const used=a.q.filter(k=>k!=='pr'&&k!=='warn'&&k!=='retry').length;const log=a.q.map(k=>{const L={pr:p.pr,roleplay:p.iv&&p.iv.roleplay,warn:p.iv&&p.iv.afterWarn,retry:p.iv&&p.iv.retry,salaryQ:p.iv&&p.iv.salaryQ,ownPart:p.iv&&p.iv.ownPart,reverseQ:p.iv&&p.iv.reverseQ}[k];const Q={pr:'自己PRをどうぞ',roleplay:'（ロープレ）お客さんが来ました',warn:'（一言注意）今のは、もうひと声おすすめしてほしい',retry:'（もう一回）',salaryQ:'給料を上げるには何が必要だと思う？',ownPart:'前の職場で、自分にできたことは？',reverseQ:'何か質問はありますか？'}[k];return`<p class="kq">王「${Q}」</p><p class="ka">${esc(p.name)}「${qt(L)}」</p>`}).join('');
 const all=a.q.map(k=>({pr:p.pr,roleplay:p.iv&&p.iv.roleplay,warn:p.iv&&p.iv.afterWarn,retry:p.iv&&p.iv.retry,salaryQ:p.iv&&p.iv.salaryQ,ownPart:p.iv&&p.iv.ownPart,reverseQ:p.iv&&p.iv.reverseQ}[k]||'')).join('');const dd=(all.match(/でも|だって|私的には/g)||[]).length;
 let btns='';if(!a.q.includes('pr'))btns+=`<button class="btn s" data-q="pr">自己PRを聞く</button>`;
 if(used<3){for(const[k,l]of QS.slice(1))if(!a.q.includes(k))btns+=`<button class="btn s" data-q="${k}">${l}</button>`}
 if(a.q.includes('roleplay')&&!a.q.includes('warn'))btns+=`<button class="btn s y" data-q="warn">一言注意する</button>`;if(a.q.includes('warn')&&!a.q.includes('retry'))btns+=`<button class="btn s y" data-q="retry">もう一回やらせる</button>`;
 openModal('面接',`<div class="ivh">${rankChip(p.impression||'R')} <b>${esc(p.name)}</b>（${p.age}）　${esc(p.bio||'')}<br><small>印象ランク（王の見立て）　質問 ${used}/3　「でも・だって・私的には」${dd}回</small></div><div class="tlog">${log||'<p class="note">何を聞きますか？　見抜くいちばん確実な方法は、ロープレの途中で一言注意してみること。</p>'}</div><div class="qb">${btns}</div><div class="qb"><button class="btn r" id="ivNo">見送る</button><button class="btn y" id="ivYes">採用する</button></div>`);
 $('mB').querySelectorAll('[data-q]').forEach(e=>e.onclick=()=>{a.q.push(e.dataset.q);save();sfx('tap');interview(pid)});
 $('ivNo').onclick=()=>{S.apps=S.apps.filter(x=>x!==a);S.used.push(pid);save();toast(`${p.name} を見送りました`);openApps()};
 $('ivYes').onclick=()=>{S.apps=S.apps.filter(x=>x!==a);addStaff(p,null);save();sfx('ok');toast(`${p.name} を採用！ 建物をタップして配置しよう`,'ok');closeModal();checkStory()}}

// --- 社員一覧
function openStaff(){const rows=S.staff.map(st=>{const p=P_(st.pid),b=bOf(st);return`<div class="srow">${rankChip(shownRank(st))}<div><b>${esc(p.name)}</b> Lv${lvOf(st)} ${titleOf(st)?`<span class="ttl">${titleOf(st)}</span>`:''}<br><small>${esc(typeName(p.type))}　${b?BD[b.t].n:'<span class="neg">配置なし</span>'}　満足度${Math.round(st.mood)}　給料${fmt(salaryOf(st))}G</small></div></div>`}).join('');
 openModal(`社員（${S.staff.length}人）`,`<div class="note">ランクは面談するまで「面接の印象」です。給料も印象ランクの分を払っています。</div>${rows||'なし'}`)}
// --- 建てる
function openBuild(){const list=BUILD_ORDER.map(t=>{const d=BD[t];const ok=S.gold>=d.cost;return`<button class="bcard${ok?'':' no'}" data-t="${t}"><div class="bi">${d.icon}</div><b>${d.n}</b><small>${d.desc}</small><div class="bc">${fmt(d.cost)}G　維持費 ${fmt(d.up)}G/月</div></button>`}).join('');
 openModal('建てる',`<div class="bgrid">${list}</div>`);$('mB').querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{const t=e.dataset.t;if(S.gold<BD[t].cost){toast('お金が足りません','bad');return}closeModal();startPlace(t)})}
function startPlace(t){const s=BD[t].s;let best=null;for(let r=0;r<N&&!best;r++)for(let x=0;x<N&&!best;x++)for(let y=0;y<N&&!best;y++)if(Math.abs(x-10)+Math.abs(y-10)<=r+2&&canPlace(t,x,y))best=[x,y];placing={t,x:best?best[0]:2,y:best?best[1]:2};$('placebar').style.display='flex';updPlaceBtn();selectB(null)}
function updPlaceBtn(){$('pOk').classList.toggle('dis',!canPlace(placing.t,placing.x,placing.y))}
$('pOk').onclick=()=>{if(!placing||!canPlace(placing.t,placing.x,placing.y)){toast('ここには建てられません（道の上・建物の上はダメ）','bad');return}const d=BD[placing.t];S.gold-=d.cost;const b={id:S.nid++,t:placing.t,x:placing.x,y:placing.y};S.blds.push(b);placing=null;$('placebar').style.display='none';save();sfx('build');toast(`${d.n} を建てました${d.slots?'。人を置かないと稼ぎません':''}`,'ok');selectB(b);checkStory()};
$('pNo').onclick=()=>{placing=null;$('placebar').style.display='none'};

// --- 月の報告
function showReport(r,n){if(!r)return;const rows=r.rows.map(x=>`<tr${x.closed?' class="cl"':''}><td>${x.n}${x.closed?'（休業中）':''}</td><td>${fmt(x.sales)}</td><td>-${fmt(x.up)}</td><td class="${x.pr<0?'neg':'pos'}">${x.pr<0?'':'+'}${fmt(x.pr)}</td></tr>`).join('');
 openModal(`📜 ${n>1?`留守のあいだ ${n}か月分 ／ 最新：`:''}${Math.floor((r.m-1)/12)+1}年目 ${(r.m-1)%12+1}月の報告`,`<div class="rtot">合計 <b class="${r.total<0?'neg':'pos'}">${r.total<0?'':'+'}${fmt(r.total)}G</b>　金庫 ${fmt(S.gold)}G　評判 ★${S.rep.toFixed(1)}</div><table class="rt"><tr><th>建物</th><th>売上</th><th>維持費</th><th>残り</th></tr>${rows}</table>${r.ev.length?`<h4>起きたこと</h4><ul>${r.ev.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}${r.quit.length?`<h4 class="neg">辞めた人</h4><ul>${r.quit.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}${r.lvup.length?`<h4>育った人</h4><ul>${r.lvup.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}${r.rev.length?`<h4>口コミ</h4><ul class="rv">${r.rev.map(v=>`<li><span class="st">${'★'.repeat(v.star)}${'☆'.repeat(5-v.star)}</span> ${esc(v.n)}「${esc(v.t)}」</li>`).join('')}</ul>`:''}`,()=>checkStory())}

// --- 潜入
function openHeist(){if(!heistOpen()){toast('物語を進めると解放されます','bad');return}
 if(typeof Stealth==='undefined'||!Stealth.maps){toast('潜入はまだ準備中です','bad');return}
 const maps=Stealth.maps;const team=S.staff.slice().sort((a,b)=>{const j=s=>['scout','lock','hunter','decoy'].some(k=>P_(s.pid).jobs.includes(k))?0:1;return j(a)-j(b)});
 openModal('潜入：となりの村へ',`<div class="note">連れていく人を4人まで選んで、行き先を選びます。ヤバ社員を連れていくと、勝手に音を立てることも。</div><div class="plist" id="tm">${team.map(st=>{const p=P_(st.pid);const jb=['scout','lock','hunter','decoy'].find(k=>p.jobs.includes(k));return`<label class="pcard"><input type="checkbox" data-s="${p.id}">${rankChip(shownRank(st))}<div><b>${esc(p.name)}</b><br><small>${jb?jobName(jb):'得意：'+p.jobs.map(jobName).join('・')}</small></div></label>`}).join('')}</div><div class="qb">${maps.map((m,i)=>`<button class="btn y" data-m="${i}">${esc(m.name||('村'+(i+1)))}${m.diff?`（${esc(m.diff)}）`:''}<br><small>${'★'.repeat((S.sbest||{})[m.id]||0)}${'☆'.repeat(3-((S.sbest||{})[m.id]||0))}</small></button>`).join('')}</div>`);
 $('mB').querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{const ids=[...$('mB').querySelectorAll('[data-s]:checked')].map(x=>x.dataset.s).slice(0,4);if(!ids.length){toast('1人以上選んでください','bad');return}
  const tm=ids.map(id=>{const p=P_(id);const jb=['scout','lock','hunter','decoy'].find(k=>p.jobs.includes(k))||['scout','lock','hunter','decoy'][ids.indexOf(id)%4];const st=S.staff.find(x=>x.pid===id);return{id,name:p.name,job:jb,yaba:p.tier==='yaba',rev:!!(st&&st.rev)}});
  const m=maps[+e.dataset.m];closeModal();Stealth.open({mapId:m.id||+e.dataset.m,team:tm,gate:{yaba:Math.random()<.3}},res=>{heistResult(res,tm)})})}
const hStars=r=>r&&r.ok?1+((r.caught||[]).length?0:1)+(r.maxAlert<=1?1:0):0;
function heistResult(res,tm){if(!res)return;if(res.ok)S.heists++;const stars=hStars(res);if(res.mapId){S.sbest=S.sbest||{};S.sbest[res.mapId]=Math.max(S.sbest[res.mapId]||0,stars)}S.gold+=res.gold||0;const got=[];for(const nm of res.recruits||[]){const used=new Set([...S.used,...S.staff.map(x=>x.pid)]);const p=people().find(q=>q.name===nm&&!used.has(q.id))||pickPeople(1,q=>q.tier!=='great')[0];if(p){addStaff(p,null);got.push(p.name)}}
 for(const id of res.caught||[]){const st=S.staff.find(s=>s.pid===id);if(st){st.mood=clamp(st.mood-20,0,100);st.b=null}}save();
 openModal(res.ok?'潜入成功！'+'★'.repeat(stars)+'☆'.repeat(3-stars):'潜入失敗……',`<p class="note">★1 成功／★2 誰も捕まらない／★3 警戒「注意」までで成功${res.hiyari?`　ヒヤリ ${res.hiyari}回`:''}</p><p>持ち帰ったお金：<b>${fmt(res.gold||0)}G</b></p>${got.length?`<p>連れて帰った人：${got.map(esc).join('、')}（面談するまで本当の評価はわかりません）</p>`:''}${(res.caught||[]).length?`<p class="neg">つかまった人は配置が外れ、しばらく元気がありません。</p>`:''}`,()=>checkStory())}

// --- 物語
function checkStory(){return;if(typeof storyNext!=='function'||typeof playStory!=='function')return;if(document.getElementById('vn'))return;const id=storyNext();if(id)setTimeout(()=>{if(!document.getElementById('vn')&&$('mod').style.display!=='flex')playStory(id,()=>{S.story.seen[id]=1;save();hud();checkStory()})},500)}

// --- ボタン
$('bBuild').onclick=()=>{sfx('tap');openBuild()};$('bStaff').onclick=()=>{sfx('tap');openStaff()};$('bApps').onclick=()=>{sfx('tap');openApps()};
$('bRep').onclick=()=>{sfx('tap');S.reports[0]?showReport(S.reports[0],1):toast('まだ報告はありません。1か月たつと届きます')};
$('bStory').onclick=()=>{sfx('tap');if(window.kStoryList)kStoryList();else toast('物語を読みこみ中です')};$('bHeist').onclick=()=>{sfx('tap');if(typeof Battle!=='undefined'&&Object.keys(JOIN).some(id=>!(S.own||[]).includes(id)&&JOIN[id].ok()))checkJoin();else openBattle()};
// --- 仲間（12/20〜）：加入とパーティ編成
const JOIN={kotoha:{why:'ねむり森のヌシに勝つ',ok:()=>(S.btl||{}).nushi>0,line:'ことは「あの森の祈りの鈴、あなたたちが守ってくれたんですね。……わたしも、一緒に行かせてください！」'},
 ibuki:{why:'パーティ Lv2 になる',ok:()=>S.plv>=2,line:'いぶき「訓練場、見てたよ。ボクの魔法も試させてよ。……べつに、仲間になりたいとかじゃないけど！」'},
 soji:{why:'迎撃戦で村を守りきる',ok:()=>(S.raidWins||0)>0,line:'蒼司「狼の群れを追い返したのは、お前らか。……弟子が世話になる。俺も手を貸そう。」'}};
function checkJoin(){if(typeof Battle==='undefined')return;S.own=S.own||[];let got=[];for(const id in JOIN){if(!S.own.includes(id)&&JOIN[id].ok()){S.own.push(id);got.push(id)}}
 if(!got.length)return;save();sfx('ok');const H=Battle.HEROES;
 openModal('🎉 仲間が加わった！',got.map(id=>`<div class="chrow"><b>${H[id].full}</b>（${H[id].rar}・${H[id].role}・${elN(H[id].el)}）<br><small>${JOIN[id].line}</small></div>`).join('')+`<div class="qb"><button class="btn y" id="jParty">パーティを組む</button></div>`);$('jParty').onclick=()=>{closeModal();openParty()}}
function elN(e){return{fire:'火',water:'水',earth:'土',wind:'風',light:'光',dark:'闇'}[e]||e}
function myParty(){const own=S.own||[];let p=(S.party||[]).filter(id=>own.includes(id));if(!p.length)p=own.slice(0,4);return p.slice(0,4)}
function openParty(back){const H=Battle.HEROES,own=S.own||[];let sel=myParty();
 const draw=()=>{const ids=Object.keys(H);const pairOn=id=>sel.includes(id)&&sel.includes(H[id].pair);
  openModal('👥 パーティ（4人まで）',`<div class="note">タップで入れる・外す。<b>最初に入れた人がリーダー👑</b>（潜入で得意技が1回多く使える）。<b>相棒どうし</b>を一緒に入れて同じターンに必殺技を重ねると「相棒つなぎ」で追加ダメージが大きくなる。${own.includes('yoiboshi')?'怪盗の予告状バトルでは、ヨイボシが必ず入る。':''}</div>
  <div class="qb">${ids.map(id=>{const h=H[id],has=own.includes(id),on=sel.includes(id);if(!has){const j=JOIN[id];return`<button class="btn dis" data-lockc="${id}">？？？<br><small>${j?'🔒 '+j.why:'まだ会っていない'}</small></button>`}
   return`<button class="btn ${on?'y':''}" data-c="${id}">${sel[0]===id?'👑 ':on?'✔ ':''}${h.name}<small style="margin-left:4px">${h.rar}</small><br><small>${h.role}・${elN(h.el)}${pairOn(id)?'　💞相棒':''}</small><br><small>🕶 ${(SSK[id]||['','—'])[1]}</small></button>`}).join('')}</div>
  <div class="qb"><button class="btn wide" id="ptyOk">これで決定（${sel.length}/4）</button></div>`);
  $('mB').querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{const id=e.dataset.c;if(sel.includes(id))sel=sel.filter(x=>x!==id);else if(sel.length<4)sel.push(id);else{toast('4人までです。だれかを外してね','bad');return}sfx('tap');draw()});
  $('mB').querySelectorAll('[data-lockc]').forEach(e=>e.onclick=()=>{const j=JOIN[e.dataset.lockc];toast(j?`条件：${j.why}`:'まだ会っていない','bad')});
  $('ptyOk').onclick=()=>{if(!sel.length){toast('1人は入れてね','bad');return}S.party=sel.slice();save();sfx('ok');closeModal();if(back)openBattle()}};
 draw()}
// --- 戦う（12/16〜 新しい主役）
function openBattle(){if(typeof Battle==='undefined'){toast('戦闘は準備中です','bad');return}const bt=S.btl||(S.btl={});const st=k=>'★'.repeat(bt[k]||0)+'☆'.repeat(3-(bt[k]||0));const bo=partyBonus();
 const L=[...(S.raidPend?[['raid','r',1]]:[]),['slime','y',1],['nushi','y',1],['golem','r',2],['dragon','r',4]];
 openModal('⚔️ 戦う（試作）',`<div class="note">パーティ Lv ${S.plv}（攻撃・HP +${Math.round((S.plv-1)*8)}%${bo.atk?`、鍛冶屋 攻撃+${Math.round(bo.atk*100)}%`:''}${bo.hp?`、宿屋 HP+${Math.round(bo.hp*100)}%`:''}）　素材 ${S.mat||0}こ<br>勝つとお金と素材。素材は村の「訓練場」でパーティを鍛えるのに使う。</div><div class="qb"><button class="btn s" id="bParty">👥 パーティ：${myParty().map(id=>Battle.HEROES[id].name).join('・')}</button>${typeof openGacha==='function'?'<button class="btn s y" id="bGacha">🌟 仲間募集</button><button class="btn s" id="bZukan">📘 図鑑</button>':''}</div><div class="note" style="margin:6px 0 2px">🏰 <b>砦に忍びこむ</b>（潜入→ボス戦。見つからずに着けば奇襲）</div>${fortBtns()}${S.revenge?`<div class="qb"><button class="btn r" id="bRev">🔥 ${S.revenge.gang}のアジトに仕返し<br><small>取り返せるのは ${fmt(Math.round(S.revenge.amt*1.2))}G（盗まれた分の1.2倍）</small></button></div>`:''}<div class="qb"><button class="btn" id="bVTest">🕶 自分の村に忍びこむ（守りの試し）<br><small>お金は動かない。守りの穴を探そう</small></button></div><div class="note" style="margin:6px 0 2px">⚔️ ふつうのボス戦</div><div class="qb">${L.map(([k,c,need])=>{const d=Battle.STAGES[k];if(!d)return'';const lock=S.plv<need;return`<button class="btn ${lock?'':c}" data-b="${k}" ${lock?'data-lock="'+need+'"':''}>${d.name}（${d.diff}）<br><small>${lock?`🔒 パーティ Lv${need}から`:st(k)+'　素材'+d.mat}</small></button>`}).join('')}</div>`);
 $('mB').querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{if(e.dataset.lock){toast(`パーティ Lv${e.dataset.lock}から。訓練場で鍛えよう`,'bad');return}const k=e.dataset.b;closeModal();Battle.open({stage:k,kaito:k==='golem',party:myParty(),mul:typeof nkMul==='function'?nkMul():null,mute:!S.sound,lv:S.plv,bonus:partyBonus(),defs:k==='raid'?raidDefs():null},r=>{if(!r)return;if(r.win){if(k==='raid'){S.raidPend=null;S.raidWins=(S.raidWins||0)+1}S.gold+=r.gold;S.mat=(S.mat||0)+(r.mat||0);if(typeof nakamaWin==='function'){const pp=myParty();if(k==='golem'&&!pp.includes('yoiboshi'))pp.unshift('yoiboshi');nakamaWin(r,pp.slice(0,4),k)}bt[k]=Math.max(bt[k]||0,r.stars||1);save();hud();toast(`勝利！ ${fmt(r.gold)}G と 素材${r.mat}こ を手に入れた`,'ok');if(!S.blds.some(b=>b.t==='training'))setTimeout(()=>toast('素材は「訓練場」を建てると使えます','ok'),1500);setTimeout(checkJoin,900)}})});
 $('bParty').onclick=()=>{closeModal();openParty(1)};if($('bGacha')){$('bGacha').onclick=openGacha;$('bZukan').onclick=openZukan}{const bd=$('bDaily');if(bd)bd.onclick=()=>{const i=dailyInfo();if(i&&i.done){toast('今日の砦はクリア済み。また明日！','bad');return}closeModal();openDaily()}}$('mB').querySelectorAll('[data-fort]').forEach(e=>e.onclick=()=>{const f=FORTS.find(x=>x.id===e.dataset.fort);if(f.need&&!(S.btl||{})[f.need]){toast('前の砦を落とすと行ける','bad');return}closeModal();openFort({stage:f.id,mapId:f.id})});$('bVTest').onclick=()=>{closeModal();openVillageTest()};const bR=$('bRev');if(bR)bR.onclick=()=>{closeModal();openRevenge()}}
// --- 12/25 自分の村を潜入マップにする（守りの試し）
function villageMap(){const M=N+2,g=[];for(let y=0;y<M;y++){const r=[];for(let x=0;x<M;x++){const edge=x===0||y===0||x===M-1||y===M-1;r.push(edge?'T':((x*7+y*13)%11===0?'"':'.'))}g.push(r)}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(isStreet(x,y))g[y+1][x+1]=',';
 g[11][0]='E';g[12][0]='E';
 const bld=[],guards=[],crystals=[],gold=[];const set=(x,y,c)=>{if(x>0&&y>0&&x<M-1&&y<M-1)g[y][x]=c};
 const free=(x,y)=>{let best=null,bd=99;for(let j=Math.max(1,y-3);j<=Math.min(M-2,y+3);j++)for(let i=Math.max(1,x-3);i<=Math.min(M-2,x+3);i++){if(!'.,"'.includes(g[j][i]))continue;const d=Math.abs(i-x)+Math.abs(j-y);if(d<bd){bd=d;best=[i,j]}}return best};
 const order=S.blds.slice().sort((a,b)=>a.y-b.y||a.x-b.x);
 // まず建物（Hのかたまり：上から左から順に名前を割り当てる＝stealthの読み順と同じ）
 for(const b of order){const d=BD[b.t];if(['lamp','naruko','crystal'].includes(b.t))continue;for(let j=0;j<d.s;j++)for(let i=0;i<d.s;i++)set(b.x+1+i,b.y+1+j,'H')}
 // H の読み順で bld を並べる
 const seen=new Set();for(let y=0;y<M;y++)for(let x=0;x<M;x++){if(g[y][x]!=='H')continue;const b=S.blds.find(o=>x-1>=o.x&&x-1<o.x+BD[o.t].s&&y-1>=o.y&&y-1<o.y+BD[o.t].s);if(!b||seen.has(b.id))continue;seen.add(b.id);bld.push({name:BD[b.t].n.replace('（守り）',''),c:BD[b.t].wall,roof:BD[b.t].col})}
 for(const b of order){const d=BD[b.t],cx=b.x+1,cy=b.y+1;
  if(b.t==='lamp')set(cx,cy,'L');else if(b.t==='naruko')set(cx,cy,'r');else if(b.t==='crystal')crystals.push({x:cx,y:cy,a0:0,a1:180,per:7});
  else if(b.t==='vault'){const f=free(cx+2,cy+1);if(f){set(f[0],f[1],'$');gold.push(Math.round(Math.min(S.gold*.05,300*MAN)))}}
  else if(b.t==='gate'){const f=free(cx,cy+1);if(f)guards.push({kind:'guard',route:[f],mode:'post',look:[0,180],per:6})}
  else if(b.t==='tower'){const f=free(cx+1,cy);if(f)guards.push({kind:'guard',route:[f],mode:'post',look:[60,300],per:8})}
  else if(b.t==='kennel'){const a=free(cx-2,cy-2),c=free(cx+2,cy+2);if(a&&c)guards.push({kind:'dog',route:[a,[c[0],a[1]],c,[a[0],c[1]]].map(p=>free(p[0],p[1])||p),mode:'loop',wait:.3})}}
 // 役場のそばに金庫がなければ「村のたくわえ」の箱
 if(!gold.length){const h=S.blds.find(b=>b.t==='hall')||{x:12,y:12};const f=free(h.x+4,h.y+1);if(f){set(f[0],f[1],'$');gold.push(Math.round(Math.min(S.gold*.05,300*MAN)))}}
 // いつもいる見回り1人（大通り）
 guards.push({kind:'guard',route:[[4,11],[20,11],[20,12],[12,12],[12,4],[12,20]].map(p=>free(p[0],p[1])||p),mode:'loop',wait:.6});
 const def=S.blds.filter(b=>DEF_ITEMS.includes(b.t)).length;
 return{id:'myvillage',name:'わが村',diff:'守りの試し',corp:'自分の村',tune:def>=4?'normal':'easy',desc:'自分の村の守りを、怪盗団の目で試す。',
  grid:g.map(r=>r.join('')),bld,start:[[1,11],[1,12],[2,11],[2,12]],gold,guards,crystals,emps:[],reinfAt:[12,12],reinf:[{route:[free(6,11)||[6,11],free(16,11)||[16,11]],mode:'ping'}],stones:3,dawn:150}}
function watchRaid(){const p=S.pendRaid;if(!p)return;if(typeof Stealth==='undefined'){toast('準備中です','bad');return}
 const NM=['カラス','モズ','ヒバリ','ムクドリ'];const JB=['lock','scout','scout','lock'];const n=Math.min(4,2+Math.floor((S.raids||1)/3));
 const team=NM.slice(0,n).map((nm,i)=>({id:'r'+i,name:nm,job:JB[i]}));
 const map=Object.assign({},p.map,{name:'わが村',diff:'夜の侵入',gold:(p.map.gold||[]).map(()=>Math.round(Math.max(0,S.gold)*.1/Math.max(1,p.map.gold.length)))});
 Stealth.open({map,team,npc:true,gang:p.gang},res=>{S.pendRaid=null;if(!res){save();hud();return}const loss=Math.min(Math.max(0,S.gold),res.gold);S.gold-=loss;
  if(loss>0){S.revenge={gang:p.gang,amt:loss};toast(`${p.gang}に ${fmt(loss)}G 盗まれた…「戦う」から仕返しに行ける`,'bad')}else toast(`${p.gang}を追い返した！ ${res.caught.length}人つかまえた`,'ok');
  S.defLog=(S.defLog||[]).concat([{m:p.m,gang:p.gang,loss,caught:res.caught.length}]).slice(-10);save();hud();raidBtn()})}
function raidBtn(){let b=$('bRaidW');if(!S.pendRaid){if(b)b.remove();return}if(!b){b=document.createElement('button');b.id='bRaidW';b.className='sq';b.style.cssText='position:fixed;left:8px;top:120px;z-index:50;background:#2a2050;color:#ffe27a;border:2px solid #ffd27a;border-radius:12px;padding:6px 8px;font-weight:bold;animation:pulse 1.2s infinite';b.innerHTML='🌙<br><small>侵入</small>';document.body.appendChild(b)}
 const go=()=>{const a=$('rwGo');const pre=f=>{closeModal();if(window.kPlay&&!stSeen().seen.kr)kPlay('kr',f);else f()};if(a){a.onclick=()=>pre(watchRaid);$('rwSkip').onclick=()=>pre(skipRaid)}};b.onclick=()=>{openModal('🌙 夜の侵入',`<div class="note">怪盗団「${S.pendRaid.gang}」が村に忍びこもうとしている。あなたの守りの置き方のまま、どうなるか見届けよう。</div><div class="qb"><button class="btn r wide" id="rwGo">見届ける</button></div><div class="qb"><button class="btn wide" id="rwSkip">結果だけ見る</button></div>`);go()}}
function skipRaid(){const p=S.pendRaid;if(!p)return;S.pendRaid=null;const I=defInfo();if(Math.random()<I.d){toast(`${p.gang}は守りに気づいて逃げていった`,'ok');S.defLog=(S.defLog||[]).concat([{m:p.m,gang:p.gang,loss:0,caught:0}]).slice(-10)}
 else{const loss=Math.round(Math.max(0,S.gold)*.1);S.gold-=loss;if(loss>0)S.revenge={gang:p.gang,amt:loss};toast(`${p.gang}に ${fmt(loss)}G 盗まれた…「戦う」から仕返しに行ける`,'bad');S.defLog=(S.defLog||[]).concat([{m:p.m,gang:p.gang,loss,caught:0}]).slice(-10)}save();hud();raidBtn()}
const FORTS=[{id:'fort1',n:'荒れ砦',rec:'だれでも'},{id:'fort2',n:'番犬の牧場砦',rec:'こむぎ（パン）・いぶき（足音消し）',need:'fort1'},{id:'fort3',n:'灯台の砦',rec:'ちか（矢）・ヨイボシ（影渡り）',need:'fort2'},{id:'fort4',n:'北の古城',rec:'純一（早開け）・蒼司（峰打ち）・ことは（鈴）。パーティLv5以上',need:'fort3'}];
const DMODS=[{k:'dogs',n:'番犬が1匹多い',rec:'こむぎ・いぶき'},{k:'quick',n:'夜明けが早い',rec:'いぶき（走っても静か）'},{k:'sharp',n:'見張りの目がするどい',rec:'ヨイボシ・ちか'},{k:'reinf',n:'最初から見張りが1人多い',rec:'蒼司・ことは'}];
function dayKeyOf(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function streakNow(){const st=S.dstreak||{};const y=new Date();y.setDate(y.getDate()-1);return(st.last===dayKey()||st.last===dayKeyOf(y))?(st.n||0):Math.floor((st.n||0)/2)}
function streakGem(n){return 30+10*(Math.min(n,7)-1)+(n%7===0?100:0)}
function dayKey(){return dayKeyOf(new Date())}
function dailyInfo(){const bt=S.btl||{};const ok=FORTS.filter(f=>bt[f.id]);if(!ok.length||typeof Stealth==='undefined')return null;const d=dayKey();let h=7;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;
 const f=ok[h%ok.length],mod=DMODS[(h>>>4)%DMODS.length];return{d,f,mod,done:S.daily&&S.daily.d===d&&S.daily.done}}
function dailyMap(info){const base=Stealth.maps.find(m=>m.id===info.f.id);const m=JSON.parse(JSON.stringify(base));m.id='daily';m.name=base.name+'（今日の砦）';m.diff=info.mod.n;
 if(info.mod.k==='dogs'){const r=(m.guards.find(g=>g.mode!=='post')||m.guards[0]).route;m.guards.push({kind:'dog',route:r.slice().reverse(),mode:r.length>2?'loop':'ping',wait:.3})}
 if(info.mod.k==='quick')m.dawn=Math.round((m.dawn||150)*.65);
 if(info.mod.k==='sharp')m.tune='hard';
 if(info.mod.k==='reinf'&&m.reinf&&m.reinf.length){m.guards.push(Object.assign({kind:'guard'},m.reinf[0]));m.reinf=m.reinf.slice(1)}
 return m}
function openDaily(){const info=dailyInfo();if(!info)return;if(info.done){toast('今日の砦はクリア済み。また明日！','bad');return}
 openFort({stage:info.f.id,map:dailyMap(info),emul:1.15,win:r=>{const extra=Math.round(r.gold*.5);const n=streakNow()+1;const gem=streakGem(n);S.gold+=extra;S.gems=(S.gems||0)+gem;S.daily={d:info.d,done:1};S.dstreak={last:info.d,n};S.dailyN=(S.dailyN||0)+1;save();hud();toast(`今日の砦をクリア！ 🔥連続${n}日 ボーナス +${fmt(extra)}G・💎${gem}${n%7===0?'（7日目ボーナス！）':''}`,'ok')}})}
function dailyBtn(){const i=dailyInfo();if(!i)return'';const n=streakNow(),nx=i.done?n:n+1;return`<div class="qb"><button class="btn ${i.done?'dis':'y'}" id="bDaily">📅 今日の砦：${i.f.n}（${i.mod.n}）${n?`　🔥連続${n}日`:''}<br><small>${i.done?'クリア済み。明日も来ると連続'+(n+1)+'日目（💎'+streakGem(n+1)+'）':'おすすめ：'+i.mod.rec+'。ボス強め・お金1.5倍＋💎'+streakGem(nx)+(nx%7===0?'（7日目！）':'')}</small></button></div>`}
function fortBtns(){const bt=S.btl||{};return dailyBtn()+FORTS.map(f=>{const lock=f.need&&!bt[f.need];const st=bt[f.id];return`<div class="qb"><button class="btn ${lock?'dis':'r'}" data-fort="${f.id}">${lock?'🔒':'🏰'} ${f.n}に忍びこむ<br><small>${lock?'前の砦を落とすと行ける':(st?'★'.repeat(st)+'☆'.repeat(3-st)+'　':'')+'おすすめ：'+f.rec}</small></button></div>`}).join('')}
function openRevenge(){const rv=S.revenge;if(!rv)return;openFort({stage:'rival1',mapId:'hideout',win:r=>{const back=Math.round(rv.amt*1.2);S.gold+=back;S.revenge=null;save();hud();if(window.coinRain)setTimeout(()=>coinRain(back,{sub:'取り返した！'}),900);toast(`仕返し成功！ 盗まれた分を取り返した（+${fmt(back)}G）`,'ok')}})}
function openVillageTest(){if(typeof Stealth==='undefined'){toast('準備中です','bad');return}const pt=myParty(),H=Battle.HEROES;
 const team=pt.map((id,i)=>({id,name:H[id].name,job:SJOB[id]||'scout',sk:(SSK[id]||[])[0],lead:i===0}));
 const n=S.blds.filter(b=>DEF_ITEMS.includes(b.t)).length;
 Stealth.open({map:villageMap(),team},res=>{if(!res)return;const a=res.maxAlert,stolen=res.ok&&res.gold>0;S.vtest={t:Date.now(),ok:stolen,a};save();
  const msg=!stolen&&res.ok?`守りの試し：金庫には手を出さずに帰った（警戒「${['平常','注意','警戒','厳戒'][a]}」）`:stolen&&a===0?`守りの試し：見つからずに金庫まで行けてしまった…守りが弱い（守り${n}個）。見張り台・番犬・街灯を足そう`:res.ok?`守りの試し：盗まれたが、警戒「${['平常','注意','警戒','厳戒'][a]}」まで上がった。もう少しで守れそう`:`守りの試し：怪盗団を追い返した！ この守りはなかなか強い`;
  toast(msg,stolen&&a===0?'bad':'ok')})}
// --- 12/23 潜入→ボス戦（怪盗団の形）
const SJOB={yota:'decoy',junichi:'lock',komugi:'scout',chika:'scout',yoiboshi:'lock',soji:'scout',kotoha:'scout',ibuki:'scout'};
const SSK={yota:['stone','石を投げる'],junichi:['lockfast','早開け'],komugi:['bread','パンで番犬を手なずける'],chika:['arrow','矢で灯りを消す'],yoiboshi:['shadow','影渡り（姿を消す）'],soji:['mine','峰打ち（見張りを眠らせる）'],kotoha:['bell','静めの鈴（警戒を下げる）'],ibuki:['wind','風の足音消し']};
function openFort(o){o=o||{};const k=o.stage||'fort1';if(typeof Stealth==='undefined'||typeof Battle==='undefined'){toast('準備中です','bad');return}const pt=myParty(),H=Battle.HEROES;
 const team=pt.map((id,i)=>({id,name:H[id].name,job:SJOB[id]||'scout',sk:(SSK[id]||[])[0],lead:i===0}));
 Stealth.open(o.map?{map:o.map,team}:{mapId:o.mapId||'fort1',team},res=>{if(!res)return;if(res.gold>0){S.gold+=res.gold;save();hud()}
  if(!res.ok||!res.boss||!res.boss.length){toast(res.gold>0?`宝箱 ${fmt(res.gold)}G は持ち帰った。ボスの間には着けなかった…`:'ボスの間に着けなかった…','bad');return}
  const bt=S.btl||(S.btl={});
  Battle.open({stage:k,emul:o.emul||1,party:res.boss,start:res.start,mul:typeof nkMul==='function'?nkMul():null,mute:!S.sound,lv:S.plv,bonus:partyBonus()},r=>{if(!r)return;if(r.win){S.gold+=r.gold;S.mat=(S.mat||0)+(r.mat||0);const st=Math.min(3,(r.stars||1)+(res.start==='ambush'?0:0));bt[k]=Math.max(bt[k]||0,st);if(typeof nakamaWin==='function')nakamaWin(r,res.boss,k);save();hud();if(window.coinRain)setTimeout(()=>coinRain(r.gold+(res.gold||0),{gems:true,sub:res.start==='ambush'?'奇襲成功！ 財宝ザクザク':'砦の財宝！'}),350);if(window.kPlay&&window.kStoryAfter)kPlay(kStoryAfter(k));if(o.win)o.win(r);else toast(`${(Battle.STAGES[k]||{}).name||'砦'}を倒した！ ${fmt(r.gold)}G と 素材${r.mat}こ`,'ok');setTimeout(checkJoin,900)}else toast('ボスに負けた…宝箱の分は持ち帰った','bad')})})}
$('bNakama').onclick=()=>{sfx('tap');if(typeof openZukan==='function'&&typeof Battle!=='undefined')openZukan();else toast('準備中です','bad')};
$('bDef').onclick=()=>{sfx('tap');showDef=!showDef;updDefBtn();if(showDef){const I=defInfo();toast(`村の守り ${Math.round(I.d*100)}%`+(I.yg?'　門番がヤバ社員です…':I.blind.length?`　死角が${I.blind.length}か所`:'　死角なし'),I.yg||I.blind.length?'bad':'ok')}};
$('bFast').onclick=()=>{sfx('coin');const r=monthTick();S.last=now();hud();showReport(r,1)};
$('bMenu').onclick=()=>{openModal('設定',`<div class="qb"><button class="btn" id="sSnd">${S.sound?'音：オン':'音：オフ'}</button><button class="btn r" id="sReset">最初からやり直す</button></div><p class="note">これは新しい版（v2）の試作です。友だちに配っている今の版はそのまま残っています。</p>`);$('sSnd').onclick=()=>{S.sound=!S.sound;save();closeModal()};$('sReset').onclick=()=>confirmBox('セーブを消して最初からやり直しますか？',resetAll,'消す')};

// --- 起動
function boot(){resize();if(!S.blds.length)setupVillage();const[hx,hy]=P(11,11);cam.x=hx;cam.y=hy;cam.z=Math.min(1.2,Math.max(.6,Math.min(W/(N*TW*.75),H/(N*TH*.75))));
 hud();requestAnimationFrame(frame);
 const after=()=>{const r=catchUp();if(r&&r.length)showReport(r[r.length-1],r.length);else checkStory();if(!S.tut){S.tut=1;save();toast('⚔️「戦う」で勝つと、お金・素材・💎が手に入ります','ok')}
  setTimeout(()=>{if(window.kPlay&&!document.getElementById('vn'))kPlay('k0')},1200)};
 after()}
boot();
