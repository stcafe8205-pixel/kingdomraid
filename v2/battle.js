'use strict';
/* ===== キングダムレイド v2 戦闘（battle.js）=====
   Battle.open({stage:'nushi'|'golem', kaito:bool}, onEnd)  onEnd({win,turns,gold,stage,kaito})
   4人パーティのコマンドバトル。攻撃・スキル・必殺技（ゲージ100）・つなぎ技（同じターンに必殺技を重ねる）。
   怪盗を入れると予告状 → 敵は最初から最強警戒。そのかわり怪盗は防御無視・強化を盗む・必殺技で警戒を崩す。
   グローバルは Battle だけ。 */
const Battle=(()=>{
const FONT='"Dela Gothic One","Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif';
const FONT2='"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif';
const R=(a,b)=>a+Math.random()*(b-a),CL=(v,a,b)=>Math.max(a,Math.min(b,v));
// 属性：火→風→土→水→火、光⇔闇
const EL={fire:{n:'火',c:'#ff6a3a'},water:{n:'水',c:'#3aa0ff'},earth:{n:'土',c:'#c8963a'},wind:{n:'風',c:'#4ed07a'},light:{n:'光',c:'#ffe066'},dark:{n:'闇',c:'#b07aff'}};
const BEATS={fire:'wind',wind:'earth',earth:'water',water:'fire',light:'dark',dark:'light'};

/* ---------- 仲間（chars.json の8人。名前・性格・物語は chars.json、戦いの数字はここ） ---------- */
const HEROES={
 yota:{name:'陽太',full:'戸川陽太',rar:'SR',pair:'chika',role:'剣',el:'fire',hp:18000,atk:5200,col:'#d84a3a',hair:'#3a2418',
  sk:[{n:'烈火の型',cd:3,d:'火の大技（2.5倍）',f:(B,u)=>hitEnemy(B,u,2.5,{tag:'烈火の型'})},
      {n:'鼓舞',cd:5,d:'全員の攻撃+30%（3ターン）',f:(B,u)=>{B.party.forEach(p=>p.alive&&addBuff(p,'atk',.3,3));pop(B,u,'攻撃アップ！','#ffb04a')}}],
  ou:{n:'紅蓮一文字',m:6,line:'まとめて焼き斬る！'}},
 junichi:{name:'純一',full:'真壁純一',rar:'R',pair:'komugi',role:'盾',el:'earth',hp:26000,atk:3400,col:'#7a6a4a',hair:'#222',
  sk:[{n:'かばう',cd:4,d:'2ターン、敵の攻撃を引き受け、受けるダメージ半分',f:(B,u)=>{addBuff(u,'taunt',1,2);addBuff(u,'guard',.5,2);pop(B,u,'かばう！','#8fd0ff')}},
      {n:'大地の守り',cd:5,d:'全員の受けるダメージ-30%（3ターン）',f:(B,u)=>{B.party.forEach(p=>p.alive&&addBuff(p,'def',.3,3));pop(B,u,'守りアップ！','#8fd0ff')}}],
  ou:{n:'岩壁衝',m:4.5,line:'ここは通さない！',after:(B,u)=>{B.party.forEach(p=>p.alive&&addBuff(p,'def',.2,2))}}},
 komugi:{name:'こむぎ',full:'小柴こむぎ',rar:'R',pair:'junichi',role:'回復',el:'wind',hp:15000,atk:3000,col:'#4ea86a',hair:'#c8823a',
  sk:[{n:'ひだまりの歌',cd:3,d:'全員のHPを30%回復',f:(B,u)=>{B.party.forEach(p=>p.alive&&heal(B,p,p.mhp*.3))}},
      {n:'風の加護',cd:5,d:'全員の必殺技ゲージ+25',f:(B,u)=>{B.party.forEach(p=>{if(p.alive){p.g=Math.min(100,p.g+25);pop(B,p,'ゲージ+25','#ffe066')}})}}],
  ou:{n:'若葉のそよ風',m:4,line:'みんな、もうひとふんばり！',after:(B,u)=>{B.party.forEach(p=>p.alive&&heal(B,p,p.mhp*.2))}}},
 chika:{name:'ちか',full:'緋森ちか',rar:'SR',pair:'yota',role:'弓',el:'fire',hp:14000,atk:4800,col:'#e08a2a',hair:'#5a2a1a',
  sk:[{n:'三連射',cd:3,d:'3回攻撃',f:(B,u)=>{for(let i=0;i<3;i++)hitEnemy(B,u,1,{delay:i*.12,small:1})}},
      {n:'弱点さがし',cd:4,d:'敵の防御-25%（3ターン）',f:(B,u)=>{addBuff(B.en,'defdn',.25,3);pop(B,B.en,'防御ダウン','#8fd0ff')}}],
  ou:{n:'燎原の矢雨',m:5.5,line:'逃がさないよ！'}},
 yoiboshi:{name:'ヨイボシ',full:'水城ひより',rar:'SSR',pair:'kotoha',role:'怪盗',el:'dark',hp:16000,atk:6000,col:'#2a2a5a',hair:'#1a1a2a',kaito:1,
  sk:[{n:'いただきます',cd:3,d:'敵の強化を1つ盗んで味方のものにする',f:(B,u)=>steal(B,u)},
      {n:'月影',cd:4,d:'次の敵の攻撃を1回かわす',f:(B,u)=>{addBuff(u,'dodge',1,2);pop(B,u,'月影','#c8b0ff')}}],
  ou:{n:'宵星の一閃',m:8,line:'予告どおり、いただいていく。',after:(B,u)=>breakAlert(B)}},
 soji:{name:'蒼司',full:'汐見蒼司',rar:'SSR',pair:'ibuki',role:'槍',el:'water',hp:21000,atk:5600,col:'#2a5a8a',hair:'#3a3a40',
  sk:[{n:'潮騒突き',cd:3,d:'水の2連突き（1.4倍×2）＋敵の攻撃-20%（2ターン）',f:(B,u)=>{hitEnemy(B,u,1.4,{small:1});hitEnemy(B,u,1.4,{delay:.1});Q(B,0,()=>{addBuff(B.en,'atkdn',.2,2);pop(B,B.en,'攻撃ダウン','#8fd0ff')})}},
      {n:'凪の構え',cd:4,d:'2ターン、攻撃を受けると水の反撃',f:(B,u)=>{addBuff(u,'counter',1,2);pop(B,u,'凪の構え','#8fd0ff')}}],
  ou:{n:'蒼海穿ち',m:7,line:'波に、のまれな。'}},
 kotoha:{name:'ことは',full:'白瀬ことは',rar:'SR',pair:'yoiboshi',role:'支援',el:'light',hp:19000,atk:3600,col:'#e8e4f4',hair:'#e8d48a',
  sk:[{n:'祈りの鈴',cd:4,d:'全員の受けるダメージ-25%（3ターン）',f:(B,u)=>{B.party.forEach(p=>p.alive&&addBuff(p,'def',.25,3));pop(B,u,'守りアップ！','#ffe066')}},
      {n:'聖なる守り',cd:4,d:'いちばん弱っている仲間の受けるダメージ半分（2ターン）',f:(B,u)=>{const t=B.party.filter(p=>p.alive).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];if(t){addBuff(t,'guard',.5,2);pop(B,t,'聖なる守り','#ffe066')}}}],
  ou:{n:'天つ鈴の光輪',m:3,line:'光よ、みんなの道を照らして！',after:(B,u)=>{B.party.forEach(p=>{if(p.alive){heal(B,p,p.mhp*.25);addBuff(p,'atk',.2,3);addBuff(p,'def',.2,3)}})}}},
 ibuki:{name:'いぶき',full:'篠目いぶき',rar:'R',pair:'soji',role:'魔法',el:'wind',hp:13000,atk:5400,col:'#3a8a5a',hair:'#6a4a2a',
  sk:[{n:'つむじ風',cd:3,d:'風の魔法（1.8倍）。たまに敵の特殊技を1つ遅らせる',f:(B,u)=>{hitEnemy(B,u,1.8,{tag:'つむじ風'});Q(B,0,()=>{if(B.en.alive&&Math.random()<.35){B.en.cnt++;pop(B,B.en,'特殊技が遅れた！','#9dffb0')}})}},
      {n:'風読み',cd:4,d:'自分の攻撃+60%（2ターン）、必殺技ゲージ+25',f:(B,u)=>{addBuff(u,'atk',.6,2);u.g=Math.min(100,u.g+25);pop(B,u,'風読み','#9dffb0')}}],
  ou:{n:'大嵐の風車',m:6.5,line:'見てなよ、これがボクの本気だ！',after:(B,u)=>{addBuff(B.en,'atkdn',.25,2)}}}
};
/* ---------- 敵 ---------- */
const STAGES={
 slime:{name:'ぷるぷる大スライム',el:'water',hp:300000,atk:4200,def:1,kind:'slime',bg:'forest',gold:150000,mat:3,party:['yota','junichi','komugi','chika'],diff:'やさしい'},
 nushi:{name:'ねむり森のヌシ',el:'wind',hp:640000,atk:6000,def:1,kind:'beast',bg:'forest',gold:300000,mat:5,party:['yota','junichi','komugi','chika'],diff:'ふつう'},
 golem:{name:'鉄門のゴウラ',el:'earth',hp:620000,atk:5600,def:1,kind:'golem',bg:'night',gold:800000,mat:8,party:['yoiboshi','yota','junichi','komugi'],diff:'怪盗'},
 fort1:{name:'荒れ砦の主 ゴウラ',el:'earth',hp:560000,atk:5400,def:1,kind:'golem',bg:'night',gold:600000,mat:8,party:['yota','junichi','komugi','chika'],diff:'砦'},
 fort2:{name:'牧場砦の番犬たち',el:'wind',hp:900000,atk:5600,def:1,kind:'pack',bg:'forest',gold:800000,mat:10,party:['yota','junichi','komugi','chika'],diff:'砦'},
 fort3:{name:'灯台砦の夜目のヌシ',el:'light',hp:1150000,atk:6400,def:1,kind:'beast',bg:'night',gold:1000000,mat:12,party:['yota','junichi','komugi','chika'],diff:'砦'},
 fort4:{name:'古城の黒い番竜',el:'dark',hp:1400000,atk:6400,def:1.05,kind:'dragon',bg:'ash',gold:1500000,mat:16,party:['yota','junichi','komugi','chika'],diff:'城',lastStand:1},
 rival1:{name:'黒つぐみ団のからくり番人',el:'dark',hp:650000,atk:5200,def:1,kind:'golem',bg:'night',gold:200000,mat:6,party:['yota','junichi','komugi','chika'],diff:'仕返し'},
 raid:{name:'荒くれ狼の群れ',el:'dark',hp:520000,atk:5800,def:1,kind:'pack',bg:'village',gold:400000,mat:6,party:['junichi','yota','komugi','chika'],diff:'迎撃'},
 dragon:{name:'灰の飛竜',el:'fire',hp:1000000,atk:6800,def:1.1,kind:'dragon',bg:'ash',gold:1500000,mat:14,party:['junichi','komugi','chika','yota'],diff:'むずかしい',lastStand:1}
};
const SPECIAL={pack:['いっせいに飛びかかる','群れの遠吠え'],beast:['森の咆哮','大地ゆるがし'],golem:['鉄門の一撃','鉄槌乱打'],slime:['のしかかり','大波ぷるぷる'],dragon:['灰の息','業火の嵐']};

let B=null,cv=null,X=null,W=0,H=0,DPR=1,raf=0,last=0,cb=null,AC=null;
/* ---------- 音（WebAudioで簡単に） ---------- */
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='square',v=.08,f2){const a=ac();if(!a||B&&B.mute)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}
function noise(d,v=.15){const a=ac();if(!a||B&&B.mute)return;const n=a.sampleRate*d,bf=a.createBuffer(1,n,a.sampleRate),c=bf.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain();s.buffer=bf;g.gain.value=v;s.connect(g);g.connect(a.destination);s.start()}
const SFX={hit:()=>{noise(.08,.12);tone(180,.08,'square',.05,90)},crit:()=>{noise(.14,.2);tone(320,.15,'sawtooth',.07,80)},big:()=>{noise(.35,.28);tone(90,.4,'sawtooth',.1,40)},
 heal:()=>{tone(660,.12,'sine',.06);setTimeout(()=>tone(880,.15,'sine',.06),80)},cut:()=>{tone(220,.25,'sawtooth',.06,880)},chain:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.18,'square',.06),i*70))},
 en:()=>{tone(110,.25,'sawtooth',.09,60);noise(.15,.1)},win:()=>{[523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.08),i*110))},lose:()=>{[392,330,262,196].forEach((f,i)=>setTimeout(()=>tone(f,.3,'triangle',.07),i*160))},
 tap:()=>tone(520,.05,'square',.04),warn:()=>{tone(300,.3,'square',.07,600);setTimeout(()=>tone(300,.3,'square',.07,600),320)}};

/* ---------- 計算 ---------- */
function bv(u,k){return(u.buffs||[]).filter(b=>b.k===k).reduce((a,b)=>a+b.v,0)}
function has(u,k){return(u.buffs||[]).some(b=>b.k===k)}
function addBuff(u,k,v,t){u.buffs=u.buffs||[];const o=u.buffs.find(b=>b.k===k&&!b.alert);if(o){o.v=Math.max(o.v,v);o.t=Math.max(o.t,t)}else u.buffs.push({k,v,t})}
function elMul(a,d){return BEATS[a]===d?1.5:BEATS[d]===a?.8:1}
function dmgTo(B,u,mult,o={}){const e=B.en;let atk=u.atk*(1+bv(u,'atk'));const def=u.h.kaito?1:Math.max(.4,e.def*(1+bv(e,'def'))*(1-bv(e,'defdn')));
 const w=elMul(u.h.el,e.el)*(B.defs.crystal?1.2:1),crit=o.crit||Math.random()<.15;let d=atk*mult*R(.92,1.08)*w/def*(crit?1.5:1)*(e.stun?1.3:1);return{d:Math.round(d),crit,weak:elMul(u.h.el,e.el)>1}}
function pop(B,u,t,c,sz=16){const p=posOf(u);B.fx.push({k:'txt',x:p.x+R(-8,8),y:p.y-60,t,c,sz,a:0,life:1.2})}
function num(B,x,y,v,o){B.fx.push({k:'num',x:x+R(-30,30),y:y+R(-40,10),v,c:o.c||'#fff',sz:o.sz||26,a:0,life:1.1,crit:o.crit})}
function shake(B,s){B.shk=Math.max(B.shk,s)}
function stop(B,t){B.hs=Math.max(B.hs,t)}
function burst(B,x,y,c,n=14,sp=260){for(let i=0;i<n;i++){const a=R(0,Math.PI*2),v=R(.3,1)*sp;B.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,c,a:0,life:R(.4,.8),r:R(2,5)})}}
function hitEnemy(B,u,mult,o={}){Q(B,o.delay||0,()=>{});Q(B,o.small?.1:.18,()=>{lunge(u);const r=dmgTo(B,u,mult,o);dealEnemy(B,r.d,{crit:r.crit,weak:r.weak,big:o.big,u});if(o.tag)pop(B,u,o.tag,'#ffd27a',15)})}
function dealEnemy(B,d,o){const e=B.en;if(!e.alive)return;e.hp=Math.max(0,e.hp-d);B.dealt+=d;e.flash=.12;e.kick=o.big?26:o.crit?14:8;
 const p=posOf(e);num(B,p.x,p.y-40,d,{c:o.crit?'#ffe066':o.weak?'#ff9a5a':'#fff',sz:o.big?44:o.crit?32:26,crit:o.crit});
 if(o.weak&&!o.quiet)B.fx.push({k:'txt',x:p.x+50,y:p.y-120,t:'弱点！',c:'#ff9a5a',sz:15,a:0,life:.8});
 burst(B,p.x+R(-30,30),p.y-40,o.big?'#ffe8a0':'#fff',o.big?34:10,o.big?420:240);
 if(o.big){SFX.big();shake(B,16);stop(B,.12)}else if(o.crit){SFX.crit();shake(B,6);stop(B,.07)}else{SFX.hit();stop(B,.04)}
 // ひるみ：怒りの間にダメージを入れるとたまる
 if(e.rage&&!e.stun){e.brk+=d;if(e.brk>=e.mhp*.12){e.stun=1;e.rage=0;e.brk=0;e.cnt=e.cntMax;B.fx.push({k:'banner',t:'ひるんだ！',c:'#8fffd0',a:0,life:1.4});shake(B,12);stop(B,.15)}}
 if(B.st.lastStand&&e.hp<=e.mhp*.25&&!e.last&&e.hp>0){e.last=1;e.rage=1;e.cntMax=1;e.cnt=1;addBuff(e,'atk',.25,99);B.fx.push({k:'banner',t:'最後のあがき！ 毎ターン特殊技',c:'#ff5a3a',a:0,life:1.6})}
 if(e.hp<=e.mhp*.5&&!e.half){e.half=1;e.rage=1;e.cntMax=2;e.cnt=Math.min(e.cnt,2);B.fx.push({k:'banner',t:B.st.name+' が怒った！',c:'#ff7a6a',a:0,life:1.4})}
 if(e.hp<=0){e.alive=false}}
function heal(B,p,v){v=Math.round(v);p.hp=Math.min(p.mhp,p.hp+v);const q=posOf(p);num(B,q.x,q.y-30,v,{c:'#7dff9a',sz:22});SFX.heal();burst(B,q.x,q.y-20,'#9dffb0',8,120)}
function steal(B,u){const e=B.en;const i=(e.buffs||[]).findIndex(b=>b.k==='atk'||b.k==='def');if(i<0){pop(B,u,'盗むものがない…','#ccc');return}
 const b=e.buffs.splice(i,1)[0];B.party.forEach(p=>p.alive&&addBuff(p,b.k,b.k==='atk'?.3:.2,3));pop(B,e,b.k==='atk'?'攻撃アップを盗んだ！':'防御アップを盗んだ！','#d0b0ff',18);burst(B,posOf(e).x,posOf(e).y-60,'#c8a0ff',20,300);SFX.chain();if(!e.buffs.some(b=>b.alert))B.alert=0}
function breakAlert(B){const e=B.en;const n=(e.buffs||[]).length;e.buffs=[];B.alert=0;if(e.rage){e.rage=0;e.stun=1;e.cnt=e.cntMax}B.fx.push({k:'banner',t:n?'最強警戒を崩した！':'敵がひるんだ！',c:'#d0b0ff',a:0,life:1.6});shake(B,14)}
function lunge(u){u.lg=1}
function applyDefs(){if(B.defApplied)return;B.defApplied=1;const d=B.defs,e=B.en;
 if(B.start==='ambush'){addBuff(e,'defdn',.3,2);const p=posOf(e);Q(B,.1,()=>B.fx.push({k:'banner',t:'奇襲！ 寝起きのボスに先制！',c:'#8fffb0',a:0,life:1.4,big:1}));Q(B,.5,()=>{const v=Math.round(e.mhp*.12);dealEnemy(B,v,{big:1,crit:1})});Q(B,.3,()=>{})}
 if(B.start==='alert')Q(B,.1,()=>B.fx.push({k:'banner',t:'見つかっていた！ ボスは最強警戒',c:'#ff7a6a',a:0,life:1.4}));
 if(d.kennel){e.cntMax+=1;e.cnt+=1}
 if(d.gate)B.gateBlock=d.gate;
 if(d.tower){const p=posOf(e);for(let i=0;i<d.tower;i++)Q(B,.35,()=>{const v=Math.round(e.mhp*.05);dealEnemy(B,v,{crit:1});B.fx.push({k:'txt',x:p.x,y:p.y-170,t:'見張り台から先制！',c:'#ffe066',sz:17,a:0,life:1})});Q(B,.2,()=>{})}}
function Q(B,d,f){B.q.push({d,f,t:0,s:0})}

/* ---------- 位置 ---------- */
function posOf(u){if(u===B.en)return{x:W*.74,y:H*.56};const i=B.party.indexOf(u);return{x:W*.09+i*W*.065+(u.lg>0?Math.sin(u.lg*Math.PI)*90:0),y:H*.42+i*H*.085}}

/* ---------- はじめる ---------- */
function open(opts,onEnd){if(B)close();opts=opts||{};const st=STAGES[opts.stage]||STAGES.nushi;cb=onEnd||null;
 let base=(Array.isArray(opts.party)&&opts.party.length?opts.party:st.party).filter(id=>HEROES[id]).slice(0,4);if(!base.length)base=st.party.slice();
 const ids=(opts.kaito&&!base.includes('yoiboshi'))?['yoiboshi'].concat(base.slice(0,3)):base;
 const kaito=ids.some(id=>HEROES[id].kaito);
 const defs=opts.defs||{};
 B={defs,defT:0,st,stage:opts.stage||'nushi',kaito,turn:1,phase:'intro',pt:0,q:[],fx:[],ui:[],hs:0,shk:0,dealt:0,auto:!!opts.auto,fast:!!opts.fast,mute:!!opts.mute,alert:0,sel:-1,ouOn:true,
  party:ids.map(id=>{const h=HEROES[id],lv=Math.max(1,opts.lv||1),bo=opts.bonus||{},km=(opts.mul&&opts.mul[id])||1,mh=Math.round(h.hp*(1+.08*(lv-1))*(1+(bo.hp||0))*km),ma=Math.round(h.atk*(1+.08*(lv-1))*(1+(bo.atk||0))*km);return{id,h,name:h.name,hp:mh,mhp:mh,atk:ma,g:kaito&&h.kaito?50:0,alive:true,cd:[0,0],buffs:[],lg:0,hurt:0,seed:Math.random()*9}}),
  en:{name:st.name,el:st.el,hp:Math.round(st.hp*(opts.emul||1)),mhp:Math.round(st.hp*(opts.emul||1)),atk:Math.round(st.atk*(1+((opts.emul||1)-1)*.5)),def:st.def,alive:true,buffs:[],cnt:3,cntMax:3,rage:0,stun:0,brk:0,flash:0,kick:0,half:0}};
 B.start=opts.start||null;B.opts=opts;
 if(B.start==='alert'&&!kaito){B.alert=3;B.en.buffs.push({k:'atk',v:.4,t:99,alert:1},{k:'def',v:.4,t:99,alert:1});B.en.rage=1;B.en.cntMax=2;B.en.cnt=2}
 if(B.start==='ambush')B.party.forEach(p=>p.g=Math.max(p.g,50));
 if(kaito){// 予告状 → 最強警戒
  B.alert=3;B.en.buffs.push({k:'atk',v:.5,t:99,alert:1},{k:'def',v:.6,t:99,alert:1});B.en.rage=1;B.en.cntMax=2;B.en.cnt=2}
 cv=document.createElement('canvas');cv.id='battleCv';cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:99998;touch-action:none;background:#111;display:block;user-select:none;-webkit-user-select:none';
 document.body.appendChild(cv);X=cv.getContext('2d');cv.addEventListener('pointerdown',down);addEventListener('resize',resize);resize();last=performance.now();raf=requestAnimationFrame(loop)}
function close(){if(!B)return;cancelAnimationFrame(raf);removeEventListener('resize',resize);if(cv)cv.remove();cv=null;B=null}
function finish(){const r={mat:B.phase==='win'?Math.round((B.st.mat||0)*(B.kaito?1.5:1)):0,stars:B.stars||0,win:B.phase==='win',turns:B.turn,gold:B.phase==='win'?B.st.gold*(B.kaito?1.5:1):0,stage:B.stage,kaito:B.kaito,dealt:B.dealt};close();if(cb){const f=cb;cb=null;try{f(r)}catch(e){console.error(e)}}}
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR}

/* ---------- ターン ---------- */
function startTurn(keepSel){B.phase='cmd';if(!keepSel)B.sel=-1;if(B.auto)setTimeout(()=>{if(B&&B.phase==='cmd'&&B.auto)autoPlay()},B.fast?150:300)}
function useSkill(i,k){const u=B.party[i];if(!u.alive||u.cd[k]>0||B.phase!=='cmd')return;const s=u.h.sk[k];u.cd[k]=s.cd;B.phase='act';SFX.tap();
 Q(B,.05,()=>pop(B,u,s.n,'#fff',17));s.f(B,u);Q(B,.35,()=>{});Q(B,0,()=>{if(B.en.alive)startTurn(true);else win()})}
function attack(){if(B.phase!=='cmd')return;B.phase='act';B.sel=-1;SFX.tap();let chain=[],who=[];
 for(const u of B.party){if(!u.alive)continue;
  if(u.g>=100&&B.ouOn){const o=u.h.ou;Q(B,1.05,()=>{if(!B.en.alive)return;B.cut={u,t:0};SFX.cut()});Q(B,0,()=>{B.cut=null});
   Q(B,.25,()=>{if(!B.en.alive)return;lunge(u);u.g=0;const r=dmgTo(B,u,o.m,{});B.fx.push({k:'slash',c:EL[u.h.el].c,a:0,life:.45});dealEnemy(B,r.d,{big:1,weak:r.weak,crit:r.crit,u});chain.push(r.d);who.push(u);if(o.after)o.after(B,u)})}
  else{const hits=Math.random()<.25?2:1;for(let h=0;h<hits;h++)Q(B,h?.14:.22,()=>{if(!B.en.alive)return;lunge(u);const r=dmgTo(B,u,1,{});dealEnemy(B,r.d,{crit:r.crit,weak:r.weak,u,quiet:h>0});u.g=Math.min(100,u.g+(h?10:22))})}}
 // つなぎ技
 Q(B,.1,()=>{if(chain.length>=2&&B.en.alive){const n=chain.length,pr=who.find(a=>who.some(b=>b.id===a.h.pair)),mul=[0,0,.35,.6,.9][n]+(pr?.3:0);const d=Math.round(chain.reduce((a,b)=>a+b,0)*mul);
  B.fx.push({k:'banner',t:pr?`相棒つなぎ！ ${pr.name}×${HEROES[pr.h.pair].name}`:`つなぎ技 ${n}連！`,c:pr?'#ff9ad0':'#ffe066',a:0,life:1.4,big:1});SFX.chain();Q(B,.55,()=>{dealEnemy(B,d,{big:1,crit:1});B.party.forEach(p=>{if(p.alive)p.g=Math.min(100,p.g+(n>=3?15:8))})})}});
 Q(B,.35,()=>{if(!B.en.alive){win();return}enemyAct()})}
function enemyAct(){const e=B.en;
 if(e.stun){Q(B,.6,()=>{pop(B,e,'ひるんでいる…','#8fffd0',18);e.stun=0});Q(B,.3,endTurn);return}
 e.cnt--;const alive=B.party.filter(p=>p.alive);
 if(e.cnt<=0){e.cnt=e.cntMax;// 特殊技（全体）
  const nm=SPECIAL[B.st.kind][e.rage?1:0];
  Q(B,.1,()=>{B.fx.push({k:'banner',t:nm,c:'#ff6a5a',a:0,life:1.2});SFX.warn()});
  Q(B,.9,()=>{e.kick=-30;SFX.en();shake(B,14);stop(B,.1);for(const p of alive)hurt(p,e.atk*(e.rage?1.6:1.25)*R(.9,1.1)*(1+bv(e,'atk')-bv(e,'atkdn')))})}
 else{const tg=alive.find(p=>has(p,'taunt'))||alive[Math.floor(Math.random()*alive.length)];
  Q(B,.4,()=>{e.kick=-20;SFX.en();shake(B,5);hurt(tg,e.atk*(e.rage?1.3:1)*R(.9,1.15)*(1+bv(e,'atk')-bv(e,'atkdn')))})}
 Q(B,.45,endTurn)}
function hurt(p,d){if(!p.alive)return;if(B.gateBlock>0){B.gateBlock--;pop(B,p,'門番が受け止めた！','#8fd0ff',16);SFX.tap();return}if(has(p,'dodge')){p.buffs=p.buffs.filter(b=>b.k!=='dodge');pop(B,p,'かわした！','#c8b0ff');return}
 d=Math.round(d*(1-Math.min(.7,bv(p,'def')))*(1-bv(p,'guard')));p.hp=Math.max(0,p.hp-d);p.hurt=.4;p.g=Math.min(100,p.g+8);if(has(p,'counter')&&B.en.alive&&p.hp>0){const r=dmgTo(B,p,.8,{});Q(B,.15,()=>{lunge(p);pop(B,p,'反撃！','#8fd0ff');dealEnemy(B,r.d,{crit:r.crit,weak:r.weak,u:p})})}const q=posOf(p);num(B,q.x,q.y-30,d,{c:'#ff8a8a',sz:22});
 if(p.hp<=0){p.alive=false;pop(B,p,'たおれた…','#ff8a8a')}}
function endTurn(){const e=B.en;for(const u of[...B.party,e]){u.buffs=(u.buffs||[]).filter(b=>b.alert||--b.t>0)}for(const p of B.party)p.cd=p.cd.map(c=>Math.max(0,c-1));
 if(!B.party.some(p=>p.alive)){B.phase='lose';B.pt=0;SFX.lose();return}B.turn++;startTurn()}
function win(){if(B.phase==='win')return;B.phase='win';B.pt=0;B.q=[];SFX.win();B.fx.push({k:'banner',t:'勝利！',c:'#ffe066',a:0,life:2,big:1});const p=posOf(B.en);for(let i=0;i<5;i++)setTimeout(()=>{if(B)burst(B,p.x+R(-60,60),p.y-R(20,90),i%2?'#ffe066':'#fff',30,500)},i*120)}
function autoPlay(){// 回復が要る・使えるスキルがあれば使う、なければ攻撃
 const low=B.party.some(p=>p.alive&&p.hp<p.mhp*.6);
 for(let i=0;i<B.party.length;i++){const u=B.party[i];if(!u.alive)continue;for(let k=0;k<2;k++){if(u.cd[k]>0)continue;const s=u.h.sk[k];if((s.n==='ひだまりの歌'||s.n==='聖なる守り')&&!low)continue;if(s.n==='いただきます'&&!B.en.buffs.length)continue;useSkill(i,k);return}}
 attack()}

/* ---------- 入力 ---------- */
function down(e){ac();const x=e.clientX,y=e.clientY;for(let i=B.ui.length-1;i>=0;i--){const b=B.ui[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){b.f();return}}if(B.phase==='cmd')B.sel=-1}
function btn(x,y,w,h,t,f,o={}){B.ui.push({x,y,w,h,f});X.fillStyle=o.dis?'#555':o.bg||'#3a6ad0';X.strokeStyle='rgba(0,0,0,.6)';X.lineWidth=2;rr(x,y,w,h,10);X.fill();X.stroke();
 if(!o.dis){X.fillStyle='rgba(255,255,255,.18)';rr(x+2,y+2,w-4,h*.45,8);X.fill()}txt(t,x+w/2,y+h/2+1,o.sz||15,o.dis?'#aaa':'#fff','center',o.font)}
function rr(x,y,w,h,r){X.beginPath();X.roundRect(x,y,w,h,r)}
function txt(t,x,y,sz,c,al='center',f,stroke=true){X.font=`${sz}px ${f||FONT}`;X.textAlign=al;X.textBaseline='middle';if(stroke){X.lineWidth=Math.max(3,sz/5);X.strokeStyle='rgba(0,0,0,.75)';X.strokeText(t,x,y)}X.fillStyle=c;X.fillText(t,x,y)}

/* ---------- ループ ---------- */
function loop(t){if(!B)return;let dt=Math.min(.05,(t-last)/1000);last=t;raf=requestAnimationFrame(loop);
 if(B.fast)dt*=1.8;
 if(B.hs>0){B.hs-=dt;dt*=.05}
 B.pt+=dt;
 if(B.phase==='intro'&&B.pt>(B.kaito?3.2:B.stage==='raid'?3.4:1.4)){applyDefs();startTurn()}
 // 行動の列
 if(B.q.length){const c=B.q[0];if(!c.s){c.s=1;c.f()}c.t+=dt;if(c.t>=c.d)B.q.shift()}
 for(const u of B.party){if(u.lg>0)u.lg=Math.max(0,u.lg-dt*4.5);if(u.hurt>0)u.hurt-=dt}
 const e=B.en;if(e.flash>0)e.flash-=dt;e.kick*=Math.pow(.002,dt);
 for(let i=B.fx.length-1;i>=0;i--){const f=B.fx[i];f.a+=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=600*dt}if(f.a>=f.life)B.fx.splice(i,1)}
 if(B.cut)B.cut.t+=dt;B.shk*=Math.pow(.001,dt);
 draw(t/1000)}

/* ---------- 描画 ---------- */
function draw(T){X.setTransform(DPR,0,0,DPR,0,0);B.ui=[];
 const sx=(Math.random()-.5)*B.shk,sy=(Math.random()-.5)*B.shk;X.save();X.translate(sx,sy);
 drawBg(T);
 // 地面の影と並び
 const e=B.en,ep=posOf(e);drawEnemy(ep.x+e.kick,ep.y,T);
 B.party.forEach((u,i)=>{const p=posOf(u);drawChibi(u,p.x,p.y,T,1)});
 // エフェクト
 for(const f of B.fx){const k=f.a/f.life;
  if(f.k==='slash'){const p=posOf(B.en);X.save();X.globalAlpha=1-k;X.strokeStyle=f.c;X.lineCap='round';for(let i=0;i<3;i++){X.lineWidth=(14-i*4)*(1-k*.5);X.beginPath();X.moveTo(p.x-170+i*30,p.y-220+i*40);X.lineTo(p.x+150+i*20,p.y+10+i*25);X.stroke()}X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();X.moveTo(p.x-160,p.y-200);X.lineTo(p.x+150,p.y+20);X.stroke();X.restore();continue}
  if(f.k==='p'){X.globalAlpha=1-k;X.fillStyle=f.c;X.beginPath();X.arc(f.x,f.y,f.r,0,7);X.fill();X.globalAlpha=1}
  else if(f.k==='num'){const s=f.a<.08?1+(.08-f.a)*8:1;X.globalAlpha=k>.7?(1-k)/.3:1;txt(f.v.toLocaleString(),f.x,f.y-f.a*40,f.sz*s,f.c,'center',FONT);if(f.crit)txt('クリティカル',f.x,f.y-f.a*40-f.sz*.8,11,'#ffe066','center',FONT2);X.globalAlpha=1}
  else if(f.k==='txt'){X.globalAlpha=k>.7?(1-k)/.3:1;txt(f.t,f.x,f.y-f.a*30,f.sz,f.c,'center',FONT2);X.globalAlpha=1}}
 X.restore();
 for(const f of B.fx)if(f.k==='banner'){const k=f.a/f.life,s=f.a<.12?1.6-f.a*5:1;X.globalAlpha=k>.75?(1-k)/.25:1;X.fillStyle='rgba(0,0,0,.45)';X.fillRect(0,H*.3-28,W,56);txt(f.t,W/2,H*.3,(f.big?40:28)*s,f.c);X.globalAlpha=1}
 drawHud(T);
 if(B.cut)drawCut(B.cut,T);
 if(B.phase==='intro')drawIntro(T);
 if(B.phase==='win'&&B.pt>1.2)drawResult(true);
 if(B.phase==='lose'&&B.pt>.8)drawResult(false)}
function drawBg(T){const vil=B.st.bg==='village',night=B.st.bg==='night'||B.st.bg==='ash'||vil,ash=B.st.bg==='ash';const g=X.createLinearGradient(0,0,0,H);if(ash){g.addColorStop(0,'#3a1a14');g.addColorStop(.6,'#7a3a20');g.addColorStop(1,'#a85a30')}else if(vil){g.addColorStop(0,'#2a1a3a');g.addColorStop(.6,'#7a3a4a');g.addColorStop(1,'#c86a4a')}else if(night){g.addColorStop(0,'#141a3a');g.addColorStop(.6,'#2a2a4a');g.addColorStop(1,'#3a3040')}else{g.addColorStop(0,'#8fd0ff');g.addColorStop(.55,'#cfefff');g.addColorStop(1,'#b8d890')}
 X.fillStyle=g;X.fillRect(0,0,W,H);
 if(ash){X.fillStyle='#2a1410';for(let i=0;i<8;i++){const x=i*W/7-40,h=90+(i*53)%80;X.beginPath();X.moveTo(x,H*.52);X.lineTo(x+70,H*.52-h);X.lineTo(x+140,H*.52);X.fill()}X.fillStyle='rgba(255,140,60,.6)';for(let i=0;i<30;i++){const x=(i*97+T*20*((i%3)+1))%W,y=H-((i*71+T*40)%H);X.fillRect(x,y,2,2)}}
 else if(vil){X.fillStyle='#ff9a5a';X.beginPath();X.arc(W*.2,H*.42,40,0,7);X.fill();for(let i=0;i<7;i++){const x=i*W/6-20;X.fillStyle='#3a2430';X.fillRect(x,H*.36,W/8,H*.16);X.fillStyle='#5a2a2a';X.beginPath();X.moveTo(x-8,H*.36);X.lineTo(x+W/16,H*.28);X.lineTo(x+W/8+8,H*.36);X.fill();X.fillStyle='rgba(255,210,120,.8)';X.fillRect(x+W/20,H*.41,8,8)}}
 else if(night){X.fillStyle='rgba(255,255,230,.9)';for(let i=0;i<40;i++){const x=(i*137)%W,y=(i*53)%(H*.4);X.fillRect(x,y,1.5,1.5)}X.fillStyle='#fff6c8';X.beginPath();X.arc(W*.85,H*.14,22,0,7);X.fill();
  // 町の塀と門
  X.fillStyle='#232338';for(let i=0;i<9;i++){const x=i*W/8-20;X.fillRect(x,H*.32-((i*37)%40),W/9,H*.2)}X.fillStyle='#3a3a52';X.fillRect(0,H*.48,W,H*.06)}
 else{X.fillStyle='#6aa05a';for(let i=0;i<14;i++){const x=i*W/12-30,h=60+(i*41)%50;X.beginPath();X.moveTo(x,H*.52);X.lineTo(x+40,H*.52-h);X.lineTo(x+80,H*.52);X.fill()}X.fillStyle='#4f8a3a';for(let i=0;i<10;i++){const x=i*W/9-10,h=40+(i*29)%40;X.beginPath();X.arc(x,H*.52,h,Math.PI,0);X.fill()}}
 const gg=X.createLinearGradient(0,H*.5,0,H);gg.addColorStop(0,ash?'#5a3a2a':night?'#4a4258':'#9ccf6a');gg.addColorStop(1,ash?'#3a2418':night?'#2a2434':'#6aa040');X.fillStyle=gg;X.fillRect(0,H*.5,W,H*.5)
 if(B.alert){X.fillStyle=`rgba(255,40,40,${.08+.05*Math.sin(T*4)})`;X.fillRect(0,0,W,H)}}
function drawChibi(u,x,y,T,sc){const h=u.h,bob=Math.sin(T*3+u.seed)*2,dead=!u.alive;X.save();X.translate(x+(u.hurt>0?Math.sin(u.hurt*60)*4:0),y);X.scale(sc,sc);
 X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(0,0,22,7,0,0,7);X.fill();
 if(dead){X.globalAlpha=.55;X.rotate(-Math.PI/2);X.translate(-10,-6)}
 const yb=dead?0:bob;
 // 足・体
 X.fillStyle='#3a2a1a';X.fillRect(-9,-14+yb*0,7,14);X.fillRect(2,-14,7,14);
 X.fillStyle=h.col;X.strokeStyle='#2a1a10';X.lineWidth=2;rr(-14,-40+yb,28,28,8);X.fill();X.stroke();
 // 武器
 X.save();X.translate(14,-28+yb);X.rotate(u.lg>0?-.9+u.lg*1.6:.3);X.lineCap='round';
 if(h.role==='剣'){X.strokeStyle='#ddd';X.lineWidth=5;X.beginPath();X.moveTo(0,0);X.lineTo(30,-6);X.stroke();X.strokeStyle='#7a4a1a';X.lineWidth=5;X.beginPath();X.moveTo(-4,1);X.lineTo(3,-1);X.stroke()}
 else if(h.role==='盾'){X.fillStyle='#9aa0b0';X.strokeStyle='#333';rr(-2,-14,18,28,6);X.fill();X.stroke()}
 else if(h.role==='弓'){X.strokeStyle='#8a5a2a';X.lineWidth=3;X.beginPath();X.arc(6,0,16,-1.2,1.2);X.stroke();X.strokeStyle='#eee';X.lineWidth=1;X.beginPath();X.moveTo(6+16*Math.cos(-1.2),16*Math.sin(-1.2));X.lineTo(6+16*Math.cos(1.2),16*Math.sin(1.2));X.stroke()}
 else if(h.role==='回復'){X.strokeStyle='#8a6a3a';X.lineWidth=3;X.beginPath();X.moveTo(0,10);X.lineTo(10,-24);X.stroke();X.fillStyle='#9dffb0';X.beginPath();X.arc(10,-26,5,0,7);X.fill()}
 else if(h.role==='槍'){X.strokeStyle='#8a6a3a';X.lineWidth=4;X.beginPath();X.moveTo(-10,4);X.lineTo(40,-10);X.stroke();X.fillStyle='#cfe8ff';X.beginPath();X.moveTo(40,-16);X.lineTo(52,-13);X.lineTo(41,-5);X.fill()}
 else if(h.role==='支援'){X.strokeStyle='#d8c070';X.lineWidth=3;X.beginPath();X.moveTo(0,10);X.lineTo(10,-24);X.stroke();X.strokeStyle='#ffe066';X.lineWidth=2;X.beginPath();X.arc(10,-28,7,0,7);X.stroke();X.fillStyle='#ffe066';X.beginPath();X.arc(10,-20,3,0,7);X.fill()}
 else if(h.role==='魔法'){X.strokeStyle='#5a3a1a';X.lineWidth=3;X.beginPath();X.moveTo(0,6);X.lineTo(16,-18);X.stroke();X.fillStyle='#9dffb0';X.beginPath();X.arc(17,-20,5+Math.sin(T*6)*1.5,0,7);X.fill()}
 else{X.strokeStyle='#e8e0ff';X.lineWidth=3;X.beginPath();X.moveTo(0,0);X.lineTo(20,-4);X.stroke()}
 X.restore();
 // 頭
 X.fillStyle='#ffe0c4';X.strokeStyle='#2a1a10';X.lineWidth=2;X.beginPath();X.arc(0,-56+yb,17,0,7);X.fill();X.stroke();
 X.fillStyle=h.hair;X.beginPath();X.arc(0,-60+yb,17,Math.PI*1.05,Math.PI*-.05);X.fill();
 if(h.kaito){X.fillStyle='#e8c860';X.beginPath();X.moveTo(-18,-66+yb);X.lineTo(0,-84+yb);X.lineTo(18,-66+yb);X.fill();X.fillStyle='rgba(240,240,255,.9)';X.beginPath();X.ellipse(6,-56+yb,9,6,0,0,7);X.fill()}
 X.fillStyle='#222';if(u.hurt>0){X.fillRect(-7,-56+yb,5,2);X.fillRect(3,-56+yb,5,2)}else{X.fillRect(-6,-58+yb,3,5);X.fillRect(4,-58+yb,3,5)}
 X.restore()}
function drawEnemy(x,y,T){const e=B.en,k=B.st.kind,br=Math.sin(T*2)*3;X.save();X.translate(x,y);const es=Math.min(1,H/(k==='golem'?470:k==='dragon'?540:420));X.scale(es,es);
 X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(0,8,130,26,0,0,7);X.fill();
 if(!e.alive){X.globalAlpha=Math.max(0,1-B.pt*1.2);X.translate(0,B.pt*30)}
 if(e.rage&&e.alive){for(let i=0;i<6;i++){const a=T*3+i;X.fillStyle=`rgba(255,60,40,${.15+.1*Math.sin(a)})`;X.beginPath();X.arc(Math.cos(a)*90,-90+Math.sin(a*1.3)*40,30,0,7);X.fill()}}
 if(k==='pack'){for(const[ox,oy,sc]of[[-90,-30,.75],[70,-20,.8],[-10,10,1]]){X.save();X.translate(ox,oy+br*(sc));X.scale(sc,sc);const c=e.flash>0?'#9a90b0':'#4a4458';X.fillStyle=c;X.strokeStyle='#1a1424';X.lineWidth=4;X.beginPath();X.ellipse(0,-60,80,42,0,0,7);X.fill();X.stroke();
  X.beginPath();X.moveTo(70,-60);X.quadraticCurveTo(140,-90,130,-40);X.fill();X.stroke();X.beginPath();X.moveTo(-60,-80);X.lineTo(-130,-90);X.lineTo(-150,-60);X.lineTo(-100,-45);X.closePath();X.fill();X.stroke();
  X.beginPath();X.moveTo(-90,-90);X.lineTo(-80,-125);X.lineTo(-68,-88);X.fill();X.stroke();X.fillStyle=e.rage?'#ff3a20':'#ffe066';X.beginPath();X.arc(-112,-74,5,0,7);X.fill();X.fillStyle='#2a2430';for(const lx of[-50,-20,30,55])X.fillRect(lx,-25,12,26);X.restore()}}
 else if(k==='slime'){const sq=1+Math.sin(T*4)*.05;X.save();X.scale(1/sq,sq);X.fillStyle=e.flash>0?'#bfe4ff':'#4aa8e8';X.strokeStyle='#1a4a7a';X.lineWidth=4;X.beginPath();X.moveTo(-120,0);X.quadraticCurveTo(-130,-150,0,-170);X.quadraticCurveTo(130,-150,120,0);X.closePath();X.fill();X.stroke();X.fillStyle='rgba(255,255,255,.5)';X.beginPath();X.ellipse(-50,-120,24,14,-.5,0,7);X.fill();X.fillStyle='#1a2a4a';X.beginPath();X.arc(-35,-80,10,0,7);X.arc(25,-80,10,0,7);X.fill();X.strokeStyle='#1a2a4a';X.lineWidth=3;X.beginPath();X.arc(-5,-55,14,.2,Math.PI-.2);X.stroke();if(e.rage){X.fillStyle='#e8f';X.fillRect(-50,-104,30,5);X.fillRect(10,-104,30,5)}X.restore()}
 else if(k==='dragon'){const wf=Math.sin(T*3)*.3;X.fillStyle=e.flash>0?'#e0b0a0':'#6a4a4a';X.strokeStyle='#2a1414';X.lineWidth=4;
  for(const sd of[-1,1]){X.save();X.translate(sd*30,-150+br);X.rotate(sd*(-.5+wf));X.beginPath();X.moveTo(0,0);X.lineTo(sd*150,-90);X.lineTo(sd*170,10);X.lineTo(sd*110,-10);X.lineTo(sd*90,30);X.lineTo(sd*50,0);X.closePath();X.fillStyle=e.flash>0?'#d0a090':'#8a3a2a';X.fill();X.stroke();X.restore()}
  X.fillStyle=e.flash>0?'#e0b0a0':'#6a4a4a';X.beginPath();X.ellipse(10,-90+br,100,70,0,0,7);X.fill();X.stroke();X.beginPath();X.moveTo(-60,-120+br);X.quadraticCurveTo(-120,-190,-150,-180+br);X.lineTo(-170,-150+br);X.quadraticCurveTo(-110,-150,-70,-90+br);X.fill();X.stroke();
  X.fillStyle=e.rage?'#ff3a20':'#ffcc40';X.beginPath();X.arc(-150,-172+br,6,0,7);X.fill();X.fillStyle='#e8d8c0';X.beginPath();X.moveTo(-140,-195+br);X.lineTo(-128,-222+br);X.lineTo(-130,-190+br);X.fill();
  X.fillStyle='#3a2a2a';X.fillRect(-40,-30,24,32);X.fillRect(50,-30,24,32);if(e.rage){X.fillStyle=`rgba(255,120,40,${.5+.3*Math.sin(T*10)})`;X.beginPath();X.arc(-176,-154+br,10+Math.sin(T*12)*3,0,7);X.fill()}}
 else if(k==='beast'){X.fillStyle=e.flash>0?'#b8d890':'#5a7a3a';X.strokeStyle='#22301a';X.lineWidth=4;X.beginPath();X.ellipse(0,-80+br,120,84,0,0,7);X.fill();X.stroke();
  X.fillStyle=e.flash>0?'#cfe8a8':'#7aa04a';for(let i=0;i<7;i++){X.beginPath();X.arc(-90+i*30,-150+br+Math.sin(i)*8,20,0,7);X.fill()}
  X.fillStyle='#e8e0c8';X.strokeStyle='#22301a';X.lineWidth=3;X.beginPath();X.moveTo(-70,-90+br);X.quadraticCurveTo(-120,-100,-118,-150);X.quadraticCurveTo(-90,-110,-50,-100+br);X.fill();X.stroke();
  X.beginPath();X.moveTo(-40,-60+br);X.quadraticCurveTo(-80,-40,-88,-70);X.quadraticCurveTo(-60,-60,-30,-70+br);X.fill();X.stroke();
  X.fillStyle=e.rage?'#ff4030':'#ffe066';X.beginPath();X.arc(-60,-110+br,9,0,7);X.arc(-25,-112+br,9,0,7);X.fill();
  X.fillStyle='#3a4a2a';X.fillRect(-70,-10,26,14);X.fillRect(40,-10,26,14)}
 else{X.fillStyle=e.flash>0?'#b0b0c4':'#6a6a7a';X.strokeStyle='#1a1a2a';X.lineWidth=4;
  rr(-80,-170+br,160,150,14);X.fill();X.stroke();rr(-50,-220+br,100,60,10);X.fill();X.stroke();
  rr(-130,-150+br,46,110,12);X.fill();X.stroke();rr(84,-150+br,46,110,12);X.fill();X.stroke();
  X.strokeStyle='#4a4a5a';X.lineWidth=2;for(let i=0;i<4;i++){X.beginPath();X.moveTo(-80,-140+i*32+br);X.lineTo(80,-140+i*32+br);X.stroke()}
  X.fillStyle='#8a6a3a';rr(-30,-110+br,60,70,6);X.fill();X.fillStyle='#e8c860';X.beginPath();X.arc(18,-76+br,5,0,7);X.fill();
  X.fillStyle=e.rage?'#ff4030':'#7ae8ff';X.fillRect(-34,-200+br,20,10);X.fillRect(14,-200+br,20,10)}
 if(e.stun&&e.alive){for(let i=0;i<3;i++){const a=T*4+i*2.1;txt('★',Math.cos(a)*50,-190+Math.sin(a)*12,18,'#ffe066')}}
 X.restore()}
function drawCut(c,T){const k=c.t/1.05,u=c.u,a=k<.15?k/.15:k>.85?(1-k)/.15:1;X.save();X.globalAlpha=Math.max(0,a);X.fillStyle='rgba(0,0,0,.55)';X.fillRect(0,0,W,H);
 const off=(1-Math.min(1,k/.15))*W*.6;X.translate(off,0);X.fillStyle=u.h.col;X.beginPath();X.moveTo(0,H*.28);X.lineTo(W,H*.18);X.lineTo(W,H*.72);X.lineTo(0,H*.82);X.fill();
 X.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<8;i++){const yy=((i*61+T*900)%(H*.6))+H*.2;X.fillRect(0,yy,W,3)}
 // 立ち絵の代わり：大きいミニキャラ（絵が届いたら差し替え）
 drawChibi({...u,lg:0,hurt:0,alive:true},W*.26,H*.86,T,3.1);
 txt(u.h.ou.n,W*.62,H*.42,Math.min(48,W*.055),'#fff');txt('「'+u.h.ou.line+'」',W*.62,H*.58,18,'#ffe8b0','center',FONT2);
 X.restore()}
function bar(x,y,w,h,v,c,bg='rgba(0,0,0,.55)'){X.fillStyle=bg;rr(x,y,w,h,h/2);X.fill();X.fillStyle=c;rr(x,y,Math.max(h,w*CL(v,0,1)),h,h/2);X.fill()}
function drawHud(T){const e=B.en;
 // 敵の名前・HP・行動までの◆
 const bw=Math.min(420,W*.5),bx=W-bw-16;txt(e.name,bx,20,15,'#fff','left',FONT2);txt(EL[e.el].n,bx+e.name.length*16+14,20,13,EL[e.el].c,'left',FONT2);
 bar(bx,32,bw,12,e.hp/e.mhp,e.rage?'#ff5a3a':'#ff9a3a');txt(Math.ceil(e.hp/e.mhp*100)+'%',bx+bw-4,38,11,'#fff','right',FONT2);
 let cs='';for(let i=0;i<e.cntMax;i++)cs+=i<e.cntMax-e.cnt?'◆':'◇';txt('特殊技まで '+cs+'　次：'+SPECIAL[B.st.kind][e.rage?1:0],bx,56,12,e.rage?'#ff8a7a':'#ffe0a0','left',FONT2);
 if(e.buffs.length){txt(e.buffs.map(b=>(b.k==='atk'?'攻↑':b.k==='def'?'防↑':'防↓')).join(' '),bx+bw,56,12,'#ffb0b0','right',FONT2)}
 if(B.alert)txt('最強警戒',bx-12,38,16,'#ff6a5a','right');
 txt('ターン '+B.turn,16,20,14,'#fff','left');
 // 仲間のカード
 const n=B.party.length,cw=Math.min(150,(W-200)/n-6),ch=64,cy=H-ch-8;
 B.party.forEach((u,i)=>{const x=10+i*(cw+6);const sel=B.sel===i;X.fillStyle=u.alive?(sel?'#4a3a1a':'rgba(20,16,30,.85)'):'rgba(60,60,60,.85)';X.strokeStyle=u.g>=100?'#ffe066':sel?'#ffd27a':'rgba(255,255,255,.35)';X.lineWidth=u.g>=100?3:2;rr(x,cy,cw,ch,10);X.fill();X.stroke();
  txt(u.name,x+8,cy+14,13,'#fff','left',FONT2);txt(u.h.role+'・'+EL[u.h.el].n,x+cw-6,cy+14,10,EL[u.h.el].c,'right',FONT2);
  bar(x+8,cy+26,cw-16,8,u.hp/u.mhp,u.hp<u.mhp*.3?'#ff6a5a':'#6ad06a');txt(u.hp.toLocaleString(),x+cw-8,cy+38,9,'#ddd','right',FONT2,false);
  bar(x+8,cy+46,cw-16,7,u.g/100,u.g>=100?`hsl(${(T*200)%360},90%,65%)`:'#ffd23f');txt(u.g>=100?'必殺技OK':Math.floor(u.g)+'%',x+8,cy+58,9,u.g>=100?'#ffe066':'#ccc','left',FONT2,false);
  if(u.buffs.length)txt(u.buffs.map(b=>({atk:'攻↑',def:'防↑',taunt:'かばう',guard:'',dodge:'回避'}[b.k]||'')).join(''),x+cw-8,cy+58,9,'#8fd0ff','right',FONT2,false);
  if(B.phase==='cmd'&&u.alive)B.ui.push({x,y:cy,w:cw,h:ch,f:()=>{B.sel=B.sel===i?-1:i;SFX.tap()}})});
 // スキルの吹き出し
 if(B.sel>=0&&B.phase==='cmd'){const u=B.party[B.sel],x=10+B.sel*(cw+6),w=Math.max(cw,210),bx2=Math.min(x,W-w-10),by=cy-118;X.fillStyle='rgba(20,16,30,.95)';X.strokeStyle='#ffd27a';X.lineWidth=2;rr(bx2,by,w,110,10);X.fill();X.stroke();
  u.h.sk.forEach((s,k)=>{const dis=u.cd[k]>0;btn(bx2+8,by+8+k*50,w-16,44,'',()=>useSkill(B.sel,k),{dis,bg:'#5a4ab0'});txt(s.n+(dis?`（あと${u.cd[k]}）`:''),bx2+16,by+22+k*50,14,dis?'#aaa':'#fff','left',FONT2);txt(s.d,bx2+16,by+40+k*50,10,dis?'#888':'#ddd','left',FONT2,false)})}
 // 右下：攻撃・オート・速さ
 const ax=W-176,ay=H-80;if(B.phase==='cmd'){btn(ax,ay,160,70,'攻撃',attack,{bg:'#d04a2a',sz:26});
  const p=.5+.5*Math.sin(T*5);X.strokeStyle=`rgba(255,230,120,${p})`;X.lineWidth=3;rr(ax-3,ay-3,166,76,12);X.stroke()}
 else if(B.phase==='act'){X.fillStyle='rgba(0,0,0,.4)';rr(ax,ay,160,70,10);X.fill();txt('……',ax+80,ay+35,20,'#ccc')}
 btn(W-176,ay-42,76,34,B.auto?'オート中':'オート',()=>{B.auto=!B.auto;if(B.auto&&B.phase==='cmd')autoPlay()},{bg:B.auto?'#2a9a5a':'#444',sz:12,font:FONT2});
 btn(W-94,ay-42,78,34,B.fast?'×2 速い':'×1',()=>{B.fast=!B.fast},{bg:B.fast?'#2a7ad0':'#444',sz:12,font:FONT2});
 btn(W-176,ay-80,160,32,B.ouOn?'必殺技：使う':'必殺技：ためる',()=>{B.ouOn=!B.ouOn},{bg:B.ouOn?'#b08a2a':'#444',sz:12,font:FONT2});
 btn(12,32,64,28,'にげる',()=>{if(B.phase==='cmd'||B.phase==='intro'){B.phase='lose';B.pt=1;B.fled=1}},{bg:'#444',sz:12,font:FONT2})}
function drawIntro(T){const k=B.pt;if(B.kaito){X.fillStyle=`rgba(0,0,0,${Math.min(.75,k*1.5)})`;X.fillRect(0,0,W,H);
  if(k<2.2){const s=Math.min(1,k*2.2),w=Math.min(420,W*.6),h=190;X.save();X.translate(W/2,H/2);X.rotate(-.05+(1-s)*.4);X.scale(s,s);X.fillStyle='#f4ead2';X.strokeStyle='#7a5a2a';X.lineWidth=3;rr(-w/2,-h/2,w,h,6);X.fill();X.stroke();
   txt('予告状',0,-h/2+30,26,'#2a1a3a');txt('今宵、'+B.st.name+'の守りを',0,-6,16,'#2a1a3a','center',FONT2,false);txt('いただきに参上する。',0,20,16,'#2a1a3a','center',FONT2,false);txt('―― ヨイボシ',w/2-20,h/2-24,14,'#4a2a6a','right',FONT2,false);X.restore()}
  else{const a=Math.min(1,(k-2.2)*3);X.globalAlpha=a;txt('敵は最初から 最強警戒！',W/2,H*.42,32,'#ff6a5a');txt('攻撃↑・防御↑・怒り状態　（怪盗は防御を無視して突破できる）',W/2,H*.56,15,'#ffe0c0','center',FONT2);X.globalAlpha=1}
  if(k>2.15&&!B.warned){B.warned=1;SFX.warn();shake(B,10)}}
 else if(B.stage==='raid'){X.fillStyle=`rgba(40,0,0,${Math.min(.6,k*1.2)})`;X.fillRect(0,0,W,H);txt('迎撃戦：村を守れ！',W/2,H*.24,30,'#ff8a6a');
  const d=B.defs,L=[];if(d.tower)L.push(`🔭 見張り台×${d.tower}：先制攻撃`);if(d.crystal)L.push('🔮 見張りの水晶：弱点が見える（与えるダメージ+20%）');if(d.kennel)L.push('🐕 番犬小屋：群れを足止め（特殊技が遅れる）');if(d.gate)L.push(`🛡️ 門番×${d.gate}：最初の攻撃を受け止める`);if(!L.length)L.push('村の守りがない…（訓練場の横に見張り台や水晶を置くと手伝ってくれる）');
  L.forEach((t,i)=>{const a=CL((k-.4-i*.35)*3,0,1);X.globalAlpha=a;txt(t,W/2,H*.38+i*30,15,'#fff','center',FONT2);X.globalAlpha=1})}
 else{X.globalAlpha=Math.max(0,1-Math.max(0,k-1)*3);txt('BATTLE START',W/2,H*.4,Math.min(52,W*.07)*(k<.2?1.5-k*2.5:1),'#ffe066');X.globalAlpha=1}}
function drawResult(win){X.fillStyle='rgba(0,0,0,.6)';X.fillRect(0,0,W,H);const w=Math.min(440,W*.7),h=230,x=W/2-w/2,y=H/2-h/2;X.fillStyle=win?'#2a3a20':'#3a2028';X.strokeStyle=win?'#ffe066':'#ff9a9a';X.lineWidth=3;rr(x,y,w,h,16);X.fill();X.stroke();
 if(win){const st=1+(B.turn<=8?1:0)+(B.party.every(p=>p.alive)?1:0);B.stars=st;txt('勝利！',W/2,y+36,32,'#ffe066');txt('★'.repeat(st)+'☆'.repeat(3-st),W/2,y+72,24,'#ffd84a','center',FONT2);
  txt(`${B.turn}ターン　与えたダメージ ${B.dealt.toLocaleString()}`,W/2,y+106,14,'#fff','center',FONT2);txt(`お金 ${Math.round(B.st.gold*(B.kaito?1.5:1)/10000)}万G　素材 ${Math.round((B.st.mat||0)*(B.kaito?1.5:1))}${B.kaito?'（予告状ボーナス×1.5）':''}`,W/2,y+132,14,'#ffe27a','center',FONT2);
  txt('★1 勝利／★2 8ターン以内／★3 だれも倒れない',W/2,y+156,11,'#ccc','center',FONT2,false)}
 else{txt(B.fled?'にげた…':'全滅……',W/2,y+50,30,'#ffb0b0');txt('スキルで守りを固めてから、必殺技を重ねてみよう',W/2,y+100,14,'#fff','center',FONT2)}
 btn(W/2-150,y+h-56,140,42,'もう一回',()=>{const o=Object.assign({},B.opts,{auto:B.auto,fast:B.fast}),f=cb;cb=null;close();open(o,f)},{bg:'#6a5ab0',font:FONT2});
 btn(W/2+10,y+h-56,140,42,'村へもどる',finish,{bg:'#3a6ad0',font:FONT2})}

return{open,close,STAGES,HEROES,_s:()=>B}})();
