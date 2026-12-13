'use strict';
/* ===== 基本 ===== */
const TW=64,TH=32,N=30;
const now=()=>Date.now()/1000;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=n=>Math.floor(n).toLocaleString('ja-JP');
function fmtT(s){s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;if(h)return h+'時間'+(m?m+'分':'');if(m)return m+'分'+(x?x+'秒':'');return x+'秒'}
function fmtTs(s){s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;if(h)return h+'h '+m+'m';if(m)return m+'m '+x+'s';return x+'s'}

/* ===== アイコン（SVG） ===== */
const IC={
gold:'<svg class="i" viewBox="0 0 32 32"><image href="a/i_gold.webp" x="-1" y="-1" width="34" height="34"/></svg>',
mana:'<svg class="i" viewBox="0 0 32 32"><image href="a/i_mana.webp" x="-1" y="-1" width="34" height="34"/></svg>',
gem:'<svg class="i" viewBox="0 0 32 32"><image href="a/i_gem.webp" x="-1" y="-1" width="34" height="34"/></svg>',
trophy:'<svg class="i" viewBox="0 0 32 32"><path d="M9 4h14v7a7 7 0 0 1-14 0z" fill="#ffd23f" stroke="#6b3d00" stroke-width="1.6"/><path d="M9 6H4c0 5 3 7 5.5 7M23 6h5c0 5-3 7-5.5 7" fill="none" stroke="#6b3d00" stroke-width="2"/><path d="M14 18h4v5h-4z" fill="#d89a10"/><path d="M9 23h14v5H9z" fill="#8b5a2b" stroke="#3a2512" stroke-width="1.4"/><path d="M12 7v4" stroke="#fff" stroke-width="2" opacity=".7"/></svg>',
hammer:'<svg class="i" viewBox="0 0 32 32"><path d="M6 26l12-12" stroke="#8b5a2b" stroke-width="4.5" stroke-linecap="round"/><path d="M14 6l9-2 5 5-2 3-6-1-4 4-4-4 4-3z" fill="#9aa3ad" stroke="#2a2f36" stroke-width="1.6" stroke-linejoin="round"/></svg>',
sword:'<svg class="i" viewBox="0 0 48 48"><path d="M8 40L32 10l6-4-2 7-26 29z" fill="#e8eef5" stroke="#2a2f36" stroke-width="2"/><path d="M40 40L16 10l-6-4 2 7 26 29z" fill="#e8eef5" stroke="#2a2f36" stroke-width="2"/><path d="M7 33l8 8M41 33l-8 8" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="24" r="4" fill="#ffd23f" stroke="#6b3d00" stroke-width="2"/></svg>',
helm:'<svg class="i" viewBox="0 0 48 48"><path d="M10 30c0-12 6-20 14-20s14 8 14 20z" fill="#c6d0da" stroke="#2a2f36" stroke-width="2.2"/><path d="M8 30h32v6H8z" fill="#8f9aa6" stroke="#2a2f36" stroke-width="2.2"/><path d="M24 10V30" stroke="#2a2f36" stroke-width="2"/><path d="M24 4c6 0 10 3 10 7-4-2-7-2-10-1z" fill="#e8483b" stroke="#6e0f06" stroke-width="1.6"/><path d="M15 22h6" stroke="#2a2f36" stroke-width="3" stroke-linecap="round"/></svg>',
shop:'<svg class="i" viewBox="0 0 48 48"><path d="M6 18l4-10h28l4 10z" fill="#e8483b" stroke="#5a1208" stroke-width="2"/><path d="M14 8l-2 10M24 8v10M34 8l2 10" stroke="#fff" stroke-width="3"/><path d="M8 18h32v22H8z" fill="#d9a066" stroke="#5a3416" stroke-width="2"/><path d="M14 26h8v14h-8z" fill="#7a4a22"/><path d="M27 26h9v7h-9z" fill="#8fd3ff" stroke="#5a3416" stroke-width="1.6"/></svg>',
gear:'<svg class="i" viewBox="0 0 32 32"><path d="M16 4l2.5 3 3.8-1 .9 3.8 3.8.9-1 3.8 3 2.5-3 2.5 1 3.8-3.8.9-.9 3.8-3.8-1L16 28l-2.5-3-3.8 1-.9-3.8-3.8-.9 1-3.8L3 16l3-2.5-1-3.8 3.8-.9.9-3.8 3.8 1z" fill="#eee" stroke="#333" stroke-width="1.5"/><circle cx="16" cy="16" r="4.5" fill="#888" stroke="#333" stroke-width="1.5"/></svg>',
info:'<svg class="i" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#4a8fd6" stroke="#1d3d66" stroke-width="2"/><circle cx="16" cy="9.5" r="2.3" fill="#fff"/><path d="M16 14v10" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>',
up:'<svg class="i" viewBox="0 0 32 32"><path d="M16 3L4 16h7v12h10V16h7z" fill="#7ee04a" stroke="#1f5a0c" stroke-width="2" stroke-linejoin="round"/></svg>',
clock:'<svg class="i" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#fff" stroke="#333" stroke-width="2.4"/><path d="M16 8v8l5 4" stroke="#333" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
move:'<svg class="i" viewBox="0 0 32 32"><path d="M16 2l5 6h-3.5v6.5H24V11l6 5-6 5v-3.5h-6.5V24H21l-5 6-5-6h3.5v-6.5H8V21l-6-5 6-5v3.5h6.5V8H11z" fill="#ffd23f" stroke="#6b3d00" stroke-width="1.4" stroke-linejoin="round"/></svg>',
train:'<svg class="i" viewBox="0 0 32 32"><path d="M6 26L22 6l4-2-1 5L9 28z" fill="#e8eef5" stroke="#2a2f36" stroke-width="1.6"/><path d="M5 22l5 5" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="6" fill="#62d33f" stroke="#1f5a0c" stroke-width="1.6"/><path d="M24 21v6M21 24h6" stroke="#fff" stroke-width="2.4"/></svg>',
ad:'<svg class="i" viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="4" fill="#ffd23f" stroke="#6b3d00" stroke-width="2"/><path d="M13 11v10l9-5z" fill="#c41d43"/></svg>',
flask:'<svg class="i" viewBox="0 0 32 32"><path d="M12 3h8M13 3v8L5 26a3 3 0 0 0 3 4h16a3 3 0 0 0 3-4L19 11V3" fill="#c8f2ff" stroke="#1d3d66" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 21h15l2.3 4.5a2 2 0 0 1-1.8 3H8a2 2 0 0 1-1.8-3z" fill="#62d33f"/><circle cx="14" cy="18" r="1.5" fill="#62d33f"/></svg>',
crown:'<svg class="i" viewBox="0 0 32 32"><path d="M4 24l-1-14 7 6 6-11 6 11 7-6-1 14z" fill="#ffd23f" stroke="#6b3d00" stroke-width="2" stroke-linejoin="round"/><path d="M4 24h24v4H4z" fill="#e2a520" stroke="#6b3d00" stroke-width="2"/><circle cx="16" cy="19" r="2.4" fill="#ff3d64"/></svg>',
scroll:'<svg class="i" viewBox="0 0 32 32"><path d="M7 4h17a3 3 0 0 1 3 3v2h-4v18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V7a3 3 0 0 1 2-3z" fill="#f5e2b0" stroke="#6b4420" stroke-width="2"/><path d="M10 11h9M10 16h9M10 21h6" stroke="#8b5a2b" stroke-width="2" stroke-linecap="round"/><path d="M14 26l2 2 5-6" stroke="#2f8f17" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
shield:'<svg class="i" viewBox="0 0 32 32"><path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="#4a8fd6" stroke="#1d3d66" stroke-width="2" stroke-linejoin="round"/><path d="M16 6v20c4-2 8-5 8-11V9z" fill="#2f6fb8"/><path d="M11 15l4 4 6-7" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
sp_light:'<svg class="i" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#1d3a66" stroke="#8fd8ff" stroke-width="2"/><path d="M18 4l-9 14h6l-3 10 10-15h-6z" fill="#fff36a" stroke="#c98500" stroke-width="1.4" stroke-linejoin="round"/></svg>',
sp_heal:'<svg class="i" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#1f5a2a" stroke="#7ee04a" stroke-width="2"/><path d="M16 26s-9-5.5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.5-9 12-9 12z" fill="#ff6b8a" stroke="#fff" stroke-width="1.6"/><path d="M16 12v8M12 16h8" stroke="#fff" stroke-width="2.4"/></svg>',
sp_rage:'<svg class="i" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#3a1466" stroke="#c45cff" stroke-width="2"/><path d="M16 4c2 6 8 7 8 14a8 8 0 0 1-16 0c0-4 2-6 3-8 1 3 3 4 3 4 0-4 0-7 2-10z" fill="#ff5ad0" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M16 15c1 3 4 4 4 7a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1 1 2 1 2 0-2 0-3 1-5z" fill="#ffd0f4"/></svg>',
star:(on)=>`<svg viewBox="0 0 40 40"><path d="M20 3l5.2 10.6 11.7 1.7-8.5 8.3 2 11.6L20 29.7 9.6 35.2l2-11.6-8.5-8.3 11.7-1.7z" fill="${on?'#ffd23f':'#3a3a3a'}" stroke="${on?'#6b3d00':'#111'}" stroke-width="2.4" stroke-linejoin="round"/>${on?'<path d="M15 12l3-5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>':''}</svg>`
};

/* ===== 建物データ ===== */
const B={
 hq:{n:'本陣',s:4,res:'gold',cost:[0,0,1000,4000,12000,30000],time:[0,0,120,600,1800,3600],hp:[0,1500,1800,2100,2400,2800],cap:[0,1000,1500,2500,4000,6000],max:5,cat:'other',
   d:'村の中心。レベルを上げると建てられる施設が増え、見た目も立派になる。壊されると星が1つ取られる。'},
 goldmine:{n:'金鉱',s:3,res:'mana',prod:'gold',cost:[0,150,300,700,1400,3000],time:[0,10,60,300,900,1800],hp:[0,400,440,480,520,560],rate:[0,.5,1,1.6,2.4,3.5],store:[0,500,1000,1500,2500,4000],cat:'res',
   d:'ゴールドを少しずつ掘り出す。たまったらタップで回収。'},
 manawell:{n:'マナ井戸',s:3,res:'gold',prod:'mana',cost:[0,150,300,700,1400,3000],time:[0,10,60,300,900,1800],hp:[0,400,440,480,520,560],rate:[0,.5,1,1.6,2.4,3.5],store:[0,500,1000,1500,2500,4000],cat:'res',
   d:'地下からマナをくみ上げる。たまったらタップで回収。'},
 goldvault:{n:'金庫',s:3,res:'mana',capOf:'gold',cost:[0,300,750,1500,3000,6000],time:[0,10,60,300,900,1800],hp:[0,400,600,800,1000,1200],cap:[0,1500,3000,6000,12000,25000],cat:'res',
   d:'ゴールドをためておける量が増える。攻められると中身を奪われる。'},
 manatank:{n:'マナタンク',s:3,res:'gold',capOf:'mana',cost:[0,300,750,1500,3000,6000],time:[0,10,60,300,900,1800],hp:[0,400,600,800,1000,1200],cap:[0,1500,3000,6000,12000,25000],cat:'res',
   d:'マナをためておける量が増える。攻められると中身を奪われる。'},
 hut:{n:'職人小屋',s:2,res:'gem',hp:[0,250],max:1,cat:'res',d:'職人が1人住んでいる。職人1人につき、同時に1つ建設やレベルアップができる。'},
 barracks:{n:'兵舎',s:3,res:'mana',cost:[0,200,500,1000,2000,4000],time:[0,10,60,300,600,1200],hp:[0,250,290,330,370,420],cat:'army',
   d:'兵を訓練する。レベルを上げると新しい兵が解放される。'},
 camp:{n:'待機所',s:4,res:'mana',cost:[0,250,750,1500,3000,6000],time:[0,10,60,300,900,1800],hp:[0,250,270,290,310,330],space:[0,20,30,35,40,50],cat:'army',
   d:'訓練した兵が攻撃を待つ場所。レベルを上げると置ける兵が増える。'},
 cannon:{n:'大砲',s:3,res:'gold',def:1,cost:[0,250,600,1500,3500,7500],time:[0,10,60,300,900,1800],hp:[0,420,470,520,570,620],dmg:[0,9,11,15,19,25],rate:.8,range:7,min:0,shot:'ball',tgt:'地上',kind:'単体',cat:'def',
   d:'地上の兵を1体ずつ撃つ。威力が高い。'},
 archertower:{n:'弓塔',s:3,res:'gold',def:1,cost:[0,1000,2000,5000,9000,14000],time:[0,10,60,300,900,1800],hp:[0,380,420,460,500,540],dmg:[0,11,15,19,25,30],rate:1,range:8.5,min:0,shot:'arrow',tgt:'地上',kind:'単体',cat:'def',
   d:'塔の上の弓兵が、遠くの兵まで矢で狙う。'},
 mortar:{n:'迫撃砲',s:3,res:'gold',def:1,cost:[0,3000,6000,10000,15000,20000],time:[0,30,300,900,1800,3600],hp:[0,400,450,500,550,600],dmg:[0,20,25,30,36,42],rate:5,range:9.5,min:3,splash:1.6,shot:'shell',tgt:'地上',kind:'範囲',cat:'def',
   d:'砲弾を高く撃ち上げ、落ちた周りの兵をまとめて攻撃する。近くの兵は狙えない。'},
 wall:{n:'壁',s:1,res:'gold',cost:[0,50,200,600,1500,3000],time:[0,0,0,0,0,0],hp:[0,300,500,700,900,1400],cat:'def',d:'敵の兵の足止めをする。'},
 lab:{n:'研究所',s:3,res:'gold',cost:[0,500,2500,7500,15000,30000],time:[0,30,300,900,1800,3600],hp:[0,500,550,600,650,700],cat:'army',
   d:'兵を研究して強くする。研究所のレベルを上げると、もっと上まで研究できる。'},
 spellhouse:{n:'呪文工房',s:3,res:'gold',cost:[0,1500,3000,6000,12000,24000],time:[0,30,300,900,1800,3600],hp:[0,425,470,520,570,620],space:[0,2,2,3,3,4],cat:'army',
   d:'攻撃中に使える呪文を作る。レベルを上げると新しい呪文が解放され、持てる数も増える。'},
 altar:{n:'王の祭壇',s:3,res:'mana',cost:[0,1500],time:[0,30],hp:[0,250],max:1,cat:'army',
   d:'英雄「剣王ガルド」の祭壇。王は攻撃に1人で参加でき、留守中は村を守って戦う。'},
 bomb:{n:'爆弾',s:1,res:'gold',trap:1,cost:[0,400,1000,4000,8000,15000],time:[0,0,0,0,0,0],hp:[0,1,1,1,1,1],dmg:[0,20,24,29,35,42],splash:1.5,cat:'def',
   d:'見えない罠。敵の兵が近づくと爆発して、周りの兵にダメージを与える。'},
 bigbomb:{n:'大爆弾',s:2,res:'gold',trap:1,cost:[0,3000,6000,10000,16000,24000],time:[0,0,0,0,0,0],hp:[0,1,1,1,1,1],dmg:[0,60,75,90,110,130],splash:2.2,cat:'def',
   d:'大きな見えない罠。体力の高い兵もまとめて吹き飛ばす。'}
};
const LIM={lab:[0,0,1,1,1,1],spellhouse:[0,0,0,1,1,1],altar:[0,0,1,1,1,1],bomb:[0,0,2,4,6,6],bigbomb:[0,0,0,0,1,2],hq:[0,1,1,1,1,1],goldmine:[0,1,2,3,4,5],manawell:[0,1,2,3,4,5],goldvault:[0,1,1,2,2,2],manatank:[0,1,1,2,2,2],hut:[0,5,5,5,5,5],
 barracks:[0,1,1,2,2,2],camp:[0,1,1,1,2,2],cannon:[0,1,1,1,2,3],archertower:[0,0,1,1,2,3],mortar:[0,0,0,1,1,3],wall:[0,25,50,75,100,125]};
const HUT_GEM=[0,0,0,500,1000,2000];

/* ===== 兵データ ===== */
const TR={
 sword:{n:'剣士',img:'sword',hp:45,dmg:8,atk:1,spd:1.7,range:.75,space:1,cost:25,time:5,tg:'any',unlock:1,h:66,kind:'単体',
   d:'剣で近くの建物に切りかかる、基本の兵。数で押すのが得意。'},
 archer:{n:'弓兵',img:'archer',hp:20,dmg:7,atk:1,spd:1.7,range:3.5,space:1,cost:50,time:6,tg:'any',unlock:2,h:66,kind:'単体',
   d:'壁の外から矢で攻撃できる。体力が低いので守ってもらおう。'},
 golem:{n:'岩巨人',img:'golem',hp:300,dmg:22,atk:2,spd:.8,range:.95,space:5,cost:250,time:30,tg:'def',unlock:3,h:100,kind:'単体',
   d:'防衛施設だけを狙う。体力がとても高く、仲間の盾になる。'},
 bomber:{n:'火薬兵',img:'bomber',hp:20,dmg:12,wall:300,atk:1,spd:2.4,range:.65,space:2,cost:100,time:15,tg:'wall',unlock:4,h:60,splash:1.3,kind:'範囲',
   d:'壁に向かって走り、体当たりで爆発する。壁に大ダメージ。'},
 mage:{n:'魔導士',img:'mage',hp:75,dmg:75,atk:1.5,spd:1.3,range:3,space:4,cost:400,time:20,tg:'any',unlock:5,h:72,splash:1,kind:'範囲',
   d:'炎の玉で周りの建物ごと焼きつくす。攻撃力が高い。'},
 witch:{n:'見習い魔女',img:'witch',hp:50,dmg:24,atk:1.2,spd:2.1,range:2.6,space:3,cost:300,time:18,tg:'any',unlock:4,h:90,air:1,kind:'空・単体',
   d:'ほうきで空を飛ぶ女の子。壁を飛び越えて、星の魔法で攻撃する。空にいるので大砲・迫撃砲・罠・英雄には狙われず、弓兵塔だけが撃ってくる。'}
};
const TRK=Object.keys(TR);
const spIcon=(k,sz)=>IC['sp_'+k].replace('class="i"',`class="i" style="width:${sz}px;height:${sz}px"`);
const tmul=l=>1+.18*((l||1)-1);
const tlv=k=>(S&&S.tl&&S.tl[k])||1;
const rcost=(k,l)=>Math.round(TR[k].cost*40*Math.pow(l-1,1.6)/10)*10;
const rtime=l=>60*(l-1)*(l-1);
const SP={
 light:{n:'雷',cost:250,time:20,unlock:1,col:'#8fd8ff',dmg:150,r:1.6,d:'空から雷を3回落とし、建物に大ダメージを与える。防衛施設を先に壊したいときに。'},
 heal:{n:'回復',cost:300,time:25,unlock:2,col:'#7ee04a',heal:45,r:2.6,dur:6,d:'しばらくの間、輪の中にいる兵の体力を回復し続ける。'},
 rage:{n:'怒り',cost:450,time:30,unlock:3,col:'#c45cff',boost:1.6,spdb:1.5,r:2.6,dur:7,d:'輪の中の兵の攻撃力と移動速度が大きく上がる。'}
};
const SPK=Object.keys(SP);
const HERO={n:'剣王ガルド',hp:l=>Math.round(700*(1+.12*(l-1))),dmg:l=>Math.round(60*(1+.1*(l-1))),spd:1.5,range:.9,atk:1,h:84,
 cost:[0,0,2000,3000,4000,5000,6500,8000,10000,12000,15000],time:l=>60*l,regen:600,
 d:'村を守る英雄。攻撃では1人で参加でき、特技「王の雄叫び」で体力を回復し、剣士を呼び出して自分を強化する。留守中は祭壇のまわりで敵を迎え撃つ。'};
const heroMax=()=>Math.min(10,hqLv()*2);
const ACH=[
 {id:'mine2',n:'金鉱を2つ建てる',g:20,p:()=>countOf('goldmine'),m:2},
 {id:'hq2',n:'本陣をLv2にする',g:50,p:()=>hqLv(),m:2},
 {id:'hq3',n:'本陣をLv3にする',g:100,p:()=>hqLv(),m:3},
 {id:'hq4',n:'本陣をLv4にする',g:200,p:()=>hqLv(),m:4},
 {id:'hq5',n:'本陣をLv5にする',g:500,p:()=>hqLv(),m:5},
 {id:'win1',n:'攻撃に勝つ',g:10,p:()=>S.wins,m:1},
 {id:'win10',n:'攻撃に10回勝つ',g:50,p:()=>S.wins,m:10},
 {id:'st3',n:'攻撃で★3を取る',g:30,p:()=>S.st3||0,m:1},
 {id:'loot',n:'ゴールドを合計10,000奪う',g:40,p:()=>Math.floor(S.lootG||0),m:10000},
 {id:'wall25',n:'壁を25個建てる',g:30,p:()=>countOf('wall'),m:25},
 {id:'def3',n:'防衛に3回成功する',g:50,p:()=>S.defWins||0,m:3},
 {id:'obs5',n:'障害物を5つ撤去する',g:20,p:()=>S.obsCut||0,m:5},
 {id:'res1',n:'研究を1回完了する',g:30,p:()=>S.resDone||0,m:1},
 {id:'spell3',n:'呪文を3回使う',g:20,p:()=>S.spellUse||0,m:3},
 {id:'hero3',n:'剣王ガルドをLv3にする',g:60,p:()=>S.hero?S.hero.lv:0,m:3},
 {id:'tro200',n:'トロフィーを200にする',g:100,p:()=>S.trophies,m:200}];
const OBS={tree:{n:'大きな木',s:2,res:'mana',cost:100},rock:{n:'岩',s:2,res:'gold',cost:150},bush:{n:'しげみ',s:1,res:'mana',cost:30},stump:{n:'切り株',s:1,res:'gold',cost:40},mush:{n:'きのこ',s:1,res:'mana',cost:20}};
const TGN={any:'一番近い建物',def:'防衛施設',wall:'壁'};

/* ===== 竜晶石 ===== */
const YEN_PER_GEM=1.6;
function lerpPts(v,p){if(v<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++){const[a,ga]=p[i-1],[b,gb]=p[i];if(v<=b)return ga+(gb-ga)*(v-a)/(b-a)}return p[p.length-1][1]}
const gemT=s=>s<=0?0:Math.ceil(lerpPts(s,[[0,1],[60,1],[3600,20],[86400,260],[604800,1000]]));
const gemR=n=>n<=0?0:Math.ceil(lerpPts(n,[[0,1],[100,1],[1000,5],[10000,25],[100000,125],[1e6,600]]));
const PACKS=[{n:80,y:160},{n:500,y:800,tag:'人気'},{n:1200,y:1600},{n:2500,y:3200},{n:6500,y:8000},{n:14000,y:16000,tag:'お得'}];
const ENEMY_NAMES=['山賊のアジト','ゴブリン砦','北の王国','黒鉄の要塞','風車の村','霧の谷','竜の巣','赤い旗の城','森のとりで','岩山の砦','砂の都','月影の村'];

/* ===== セーブ ===== */
const KEY='kraid_v1';
let S;
function newState(){
 const s={v:1,gold:1000,mana:1000,trophies:0,gemSpent:0,gemGot:0,yen:0,ads:0,wins:0,attacks:0,sound:true,nid:1,blds:[],army:{sword:5},queue:[],trainEnd:0,last:now()};
 const add=(t,x,y,lv=1)=>s.blds.push({id:s.nid++,t,x,y,lv,up:0,from:0,st:t==='goldmine'||t==='manawell'?200:0});
 add('hq',13,13);add('goldmine',8,9);add('manawell',19,8);add('camp',7,18);add('barracks',13,19);
 add('hut',20,19);add('hut',23,13);add('cannon',17,13);add('goldvault',9,13);add('manatank',21,16);
 return migrate(s)}
function migrate(s){const d={tl:{},spells:{},sq:[],sEnd:0,res:null,hero:null,obs:null,ach:{},log:[],st3:0,lootG:0,defWins:0,obsCut:0,resDone:0,spellUse:0,music:true,lastSeen:now(),obsT:now(),pendingRaid:false,gems:500,dev:false};for(const k in d)if(s[k]===undefined)s[k]=d[k];
 if(!s.obs){s.obs=[];const occ=new Set();for(const b of s.blds){const z=B[b.t].s;for(let i=b.x;i<b.x+z;i++)for(let j=b.y;j<b.y+z;j++)occ.add(i+','+j)}
  const want=[['tree',2,2],['tree',26,3],['rock',4,25],['bush',25,25],['tree',3,6],['rock',26,22],['bush',11,4],['bush',5,15],['tree',22,26],['rock',15,26]];
  for(const[t,x,y]of want){const z=OBS[t].s;let ok=true;for(let i=x;i<x+z;i++)for(let j=y;j<y+z;j++)if(occ.has(i+','+j))ok=false;if(ok){s.obs.push({id:s.nid++,t,x,y,s:z});for(let i=x;i<x+z;i++)for(let j=y;j<y+z;j++)occ.add(i+','+j)}}}
 return s}
function load(){try{const r=localStorage.getItem(KEY);if(r){const s=JSON.parse(r);if(s&&s.v===1)return migrate(s)}}catch(e){}return newState()}
let CL={db:null,ref:null,ready:false,last:'',busy:false,t:0};
function save(){S.last=Math.min(S.last,now());if(!document.hidden)S.lastSeen=now();S.saved=Date.now();const js=JSON.stringify(S);try{localStorage.setItem(KEY,js)}catch(e){}cloudSave(js)}
function cloudSave(js,force){if(!CL.ready||CL.busy)return;const t=Date.now();if(!force&&t-CL.t<8000)return;const cmp=js.replace(/"(last|saved)":[0-9.]+,?/g,'');if(cmp===CL.last)return;CL.busy=true;CL.t=t;
 CL.ref.set({json:js,at:S.saved}).then(()=>{CL.last=cmp}).catch(()=>{}).finally(()=>{CL.busy=false})}
async function cloudInit(onLoad){try{if(!window.claude||!claude.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
 CL.ref=db.doc('data/users/'+id+'/save');const snap=await Promise.race([CL.ref.get(),new Promise((_,r)=>setTimeout(()=>r('to'),10000))]);
 if(snap.exists){const d=snap.data();try{const c=JSON.parse(d.json);if(c&&c.v===1&&(c.saved||0)>(S.saved||0)){S=migrate(c);onLoad&&onLoad()}}catch(e){}CL.ready=true}
 else if(!(snap.metadata&&snap.metadata.fromCache)){CL.ready=true}
 if(CL.ready)cloudSave(JSON.stringify(S),true)}catch(e){}}

/* ===== 経済 ===== */
const hqB=()=>S.blds.find(b=>b.t==='hq');
const hqLv=()=>Math.max(1,hqB().lv);
const countOf=t=>S.blds.filter(b=>b.t===t).length;
function capOf(r){let c=B.hq.cap[hqLv()];for(const b of S.blds)if(B[b.t].capOf===r&&b.lv>0)c+=B[b.t].cap[b.lv];return c}
const builders=()=>countOf('hut');
const busyN=()=>S.blds.filter(b=>b.up).length+(S.hero&&S.hero.up?1:0);
const campCap=()=>S.blds.filter(b=>b.t==='camp'&&b.lv>0).reduce((a,b)=>a+B.camp.space[b.lv],0);
const armySpace=()=>TRK.reduce((a,k)=>a+(S.army[k]||0)*TR[k].space,0);
const queueSpace=()=>S.queue.reduce((a,k)=>a+TR[k].space,0);
const barracksLv=()=>Math.max(0,...S.blds.filter(b=>b.t==='barracks').map(b=>b.lv));
const maxLvOf=t=>t==='hq'?5:t==='hut'?1:Math.min(5,hqLv());
function gain(r,n){const c=capOf(r),before=S[r];S[r]=Math.max(before,Math.min(c,S[r]+n));return S[r]-before}
function hasGem(n){if(S.dev||n<=0||S.gems>=n)return true;toast(`竜晶石が ${fmt(n-S.gems)} 個足りません`,'bad');sfx&&sfx('err');setTimeout(()=>{openShop('gem')},500);return false}
function spendGem(n){if(!S.dev)S.gems=Math.max(0,S.gems-n);S.gemSpent+=n;return true}
function gainGem(n){S.gemGot+=n;S.gems+=n;if(typeof updateHUD==='function')updateHUD()}
