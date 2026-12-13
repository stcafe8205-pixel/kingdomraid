'use strict';
/* ===== 画面・カメラ ===== */
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1,zMin=.4,zMax=2.2;
const cam={x:0,y:N*TH/2,z:1};
let mode='home',sel=null,ghost=null,moving=null,BT=null,shake=0,T=0,lastF=performance.now(),grassPat=null;
const parts=[],floats=[],flys=[],deco=[];
function fitZ(){return Math.min(W/(N*TW),H/(N*TH))}
let ROT=false;
function lx(e){return ROT?e.clientY:e.clientX}function ly(e){return ROT?innerWidth-e.clientX:e.clientY}
function applyRot(){const iw=innerWidth,ih=innerHeight;ROT=ih>iw;const de=document.documentElement,bs=document.body.style;de.classList.toggle('rot',ROT);
 if(ROT){bs.width=ih+'px';bs.height=iw+'px';bs.transform=`translateX(${iw}px) rotate(90deg)`}else{bs.width='';bs.height='';bs.transform=''}
 de.classList.toggle('short',(ROT?iw:ih)<=420)}
function resize(){applyRot();W=ROT?innerHeight:innerWidth;H=ROT?innerWidth:innerHeight;DPR=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);zMin=fitZ()*.9;zMax=2.2;cam.z=clamp(cam.z,zMin,zMax);clampCam()}
function clampCam(){cam.x=clamp(cam.x,-N*TW*.5,N*TW*.5);cam.y=clamp(cam.y,-20,N*TH+20)}
const s2w=(sx,sy)=>[(sx-W/2)/cam.z+cam.x,(sy-H/2)/cam.z+cam.y];
const w2g=(wx,wy)=>[(wx/(TW/2)+wy/(TH/2))/2,(wy/(TH/2)-wx/(TW/2))/2];
function s2g(sx,sy,z=0){const[wx,wy]=s2w(sx,sy);return w2g(wx,wy+z)}
function g2s(gx,gy,z=0){const[wx,wy]=P(gx,gy,z);return[(wx-cam.x)*cam.z+W/2,(wy-cam.y)*cam.z+H/2]}
function lookAt(gx,gy,z){const[wx,wy]=P(gx,gy,0);cam.x=wx;cam.y=wy;if(z)cam.z=clamp(z,zMin,zMax);clampCam()}

/* ===== 音 ===== */
let AC=null;const lastS={};
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='sine',v=.15,f2,delay=0){const a=ac();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.05)}
function noise(d,v=.2,fr=1000,type='lowpass',delay=0){const a=ac();if(!a)return;const len=Math.max(1,Math.floor(a.sampleRate*d)),buf=a.createBuffer(1,len,a.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len)**2;const s=a.createBufferSource();s.buffer=buf;const f=a.createBiquadFilter();f.type=type;f.frequency.value=fr;const g=a.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(a.destination);s.start(a.currentTime+delay)}
function sfx(n){if(!S||!S.sound)return;const t=performance.now();if(lastS[n]&&t-lastS[n]<50)return;lastS[n]=t;try{switch(n){
 case'tap':tone(660,.06,'triangle',.08);break;case'coin':tone(1320,.08,'square',.04);tone(1760,.14,'square',.04,null,.07);break;
 case'build':noise(.07,.3,2500,'bandpass');noise(.07,.3,2500,'bandpass',.16);break;
 case'done':[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.09,null,i*.08));break;
 case'deploy':tone(320,.08,'square',.05,640);break;case'hit':noise(.06,.2,2800,'highpass');break;case'arrow':noise(.1,.1,4500,'bandpass');break;
 case'cannon':noise(.3,.45,500);tone(95,.25,'sine',.28,40);break;case'boom':noise(.6,.6,600);tone(70,.45,'sine',.35,30);break;
 case'crash':noise(.5,.4,900);tone(130,.3,'triangle',.14,50);break;case'die':tone(520,.25,'sawtooth',.04,160);break;
 case'fire':noise(.25,.15,1200,'bandpass');tone(220,.2,'sawtooth',.05,420);break;
 case'win':[523,659,784,1047,1319].forEach((f,i)=>tone(f,.32,'triangle',.1,null,i*.12));break;case'lose':[392,330,262].forEach((f,i)=>tone(f,.4,'triangle',.1,null,i*.22));break;
 case'gem':[1568,2093,2637].forEach((f,i)=>tone(f,.16,'sine',.07,null,i*.06));break;case'star':tone(880,.18,'triangle',.13,1760);break;case'err':tone(170,.16,'square',.06);break}}catch(e){}}

/* ===== 村（ホーム） ===== */
const HT={hq:[0,84,86,90,108,160],goldmine:52,manawell:64,goldvault:48,manatank:74,hut:44,barracks:56,camp:32,cannon:32,archertower:132,mortar:42,wall:24,lab:64,spellhouse:124,altar:86,bomb:12,bigbomb:18};
const htOf=b=>{const h=HT[b.t];return Array.isArray(h)?h[Math.max(1,b.lv)]:h};
function occMap(list,skip){const o=new Int32Array(N*N);for(const b of list){if(b===skip||b.dead)continue;const s=B[b.t].s;for(let i=b.x;i<b.x+s;i++)for(let j=b.y;j<b.y+s;j++)if(i>=0&&j>=0&&i<N&&j<N)o[j*N+i]=b.id}return o}
function canPlace(t,x,y,skip){const s=B[t].s;if(x<0||y<0||x+s>N||y+s>N)return false;const o=occMap(S.blds,skip);for(const ob of S.obs||[])for(let i=ob.x;i<ob.x+ob.s;i++)for(let j=ob.y;j<ob.y+ob.s;j++)if(i<N&&j<N)o[j*N+i]=-1;for(let i=x;i<x+s;i++)for(let j=y;j<y+s;j++)if(o[j*N+i])return false;return true}
function pickObs(sx,sy){for(const z of[0,10,20,30,40]){const[gx,gy]=s2g(sx,sy,z);for(const o of S.obs)if(gx>=o.x&&gx<o.x+o.s&&gy>=o.y&&gy<o.y+o.s)return o}return null}
let selO=null;
function removeObs(o){const d=OBS[o.t];payRes(d.res,d.cost,()=>{S.obs=S.obs.filter(x=>x!==o);S.obsCut=(S.obsCut||0)+1;passAdd(3,'obs');const g=ri(0,6);gainGem(g);burst(o.x+o.s/2,o.y+o.s/2,o.t==='rock'?'#8d877c':o.t==='stump'?'#9a6a3a':o.t==='mush'?'#e0483b':'#3b8f3a',18,10);smoke(o.x+o.s/2,o.y+o.s/2,6,5,'#cfc');sfx('crash');if(g){floatAt(o.x+o.s/2,o.y+o.s/2,30,'+'+g+' 竜晶石','#ff8aa0');setTimeout(()=>sfx('gem'),200)}selO=null;hideSel();save()})}
function homeWallAt(gx,gy){return S.blds.some(b=>b.t==='wall'&&b.x===gx&&b.y===gy)}
function pickB(sx,sy,list){let best=null,bk=-1;for(const b of list){if(b.dead)continue;const s=B[b.t].s,h=htOf(b);for(let z=0;z<=h;z+=6){const[gx,gy]=s2g(sx,sy,z);if(gx>=b.x&&gx<b.x+s&&gy>=b.y&&gy<b.y+s){const k=b.x+b.y+s;if(k>bk){bk=k;best=b}break}}}return best}
function findSpot(t){const s=B[t].s;let[gx,gy]=s2g(W/2,H/2);gx=Math.round(gx-s/2);gy=Math.round(gy-s/2);for(let r=0;r<N;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;if(canPlace(t,gx+i,gy+j))return[gx+i,gy+j]}return null}

function select(b){sel=b?b.id:null;moving=null;if(b)showSel(b);else hideSel()}
const selB=()=>sel&&S.blds.find(b=>b.id===sel);

function collect(b,silent){const d=B[b.t],r=d.prod;if(!r||b.lv<1)return;const n=Math.floor(b.st);if(n<1)return;const got=gain(r,n);if(got>0)passAdd(1,'col');
 if(got<=0){if(!silent){toast((r==='gold'?'金庫':'マナタンク')+'がいっぱいです。強化するとたくさんためられます','bad');sfx('err')}return}
 b.st-=got;floatAt(b.x+d.s/2,b.y+d.s/2,htOf(b)+10,'+'+fmt(got),r==='gold'?'#ffd23f':'#7fdcff');flyRes(b,r);sfx('coin');updateHUD()}

function payRes(res,amt,cb){if(res==='gem'){if(!hasGem(amt))return;spendGem(amt);sfx('gem');cb();return}
 if(amt>capOf(res)){toast((res==='gold'?'金庫':'マナタンク')+'の容量が足りません。先に強化しましょう','bad');sfx('err');return}
 if(S[res]>=amt){S[res]-=amt;cb();updateHUD();return}
 const short=amt-S[res],g=gemR(short);
 confirmBox(`${res==='gold'?'ゴールド':'マナ'}が <b>${fmt(short)}</b> 足りません。<br>竜晶石 <b>${g}</b> 個で補いますか？`,g,()=>{spendGem(g);S[res]=0;sfx('gem');cb();updateHUD()})}
function needBuilder(cb){if(busyN()<builders()){cb();return}
 const list=S.blds.filter(b=>b.up).sort((a,c)=>a.up-c.up),b=list[0];if(!b){const h=S.hero,g=gemT(h.up-now());confirmBox(`職人が全員仕事中です。<br>竜晶石 <b>${g}</b> 個で剣王ガルドの強化を今すぐ終わらせますか？`,g,()=>{spendGem(g);h.up=now()-.01;tick();cb()});return}const g=gemT(b.up-now());
 confirmBox(`職人が全員仕事中です。<br>竜晶石 <b>${g}</b> 個で「${B[b.t].n}」の工事を今すぐ終わらせますか？`,g,()=>{finishNow(b,true);cb()})}
function finishNow(b,quiet){const g=gemT(b.up-now());spendGem(g);b.up=now()-.01;tick();if(!quiet)sfx('gem');updateHUD();const sb=selB();if(sb)showSel(sb)}

function startPlace(t){closeModal();select(null);const d=B[t],lim=LIM[t][hqLv()];if(countOf(t)>=lim){toast('これ以上建てられません','bad');return}
 const sp=findSpot(t);if(!sp){toast('空いている場所がありません','bad');return}
 ghost={t,x:sp[0],y:sp[1],lv:1,id:-1,up:0,st:0};lookAt(sp[0]+d.s/2,sp[1]+d.s/2);showPlace(true);sfx('tap')}
function confirmPlace(){if(!ghost)return;const t=ghost.t,d=B[t];if(!canPlace(t,ghost.x,ghost.y)){toast('ここには建てられません','bad');sfx('err');return}
 if(countOf(t)>=LIM[t][hqLv()]){endPlace();return}
 const go=()=>{const tm=d.time?d.time[1]:0;const b={id:S.nid++,t,x:ghost.x,y:ghost.y,lv:tm?0:1,up:tm?now()+tm:0,from:tm?now():0,st:0};S.blds.push(b);sfx('build');burst(b.x+d.s/2,b.y+d.s/2,'#d8b06a',10);save();
  if(t==='wall'&&countOf('wall')<LIM.wall[hqLv()]){for(const[i,j]of[[1,0],[0,1],[-1,0],[0,-1]])if(canPlace('wall',b.x+i,b.y+j)){ghost.x=b.x+i;ghost.y=b.y+j;updateHUD();return}}
  endPlace();if(tm)select(b);updateHUD()};
 const cost=t==='hut'?HUT_GEM[countOf('hut')+1]||2000:d.cost[1],res=t==='hut'?'gem':d.res;
 if(t==='hut'||!d.time||!d.time[1])payRes(res,cost,go);else needBuilder(()=>payRes(res,cost,go))}
function endPlace(){ghost=null;showPlace(false)}
function startUpgrade(b){const d=B[b.t],nl=b.lv+1;if(nl>maxLvOf(b.t)){toast(b.t==='hq'?'最大レベルです':`本陣をLv${nl}にすると強化できます`,'bad');return}
 needBuilder(()=>payRes(d.res,d.cost[nl],()=>{closeModal();const tm=d.time[nl];if(!tm){b.lv=nl;sfx('done');burst(b.x+.5,b.y+.5,'#ffd23f',8)}else{b.up=now()+tm;b.from=now();sfx('build')}save();showSel(b);updateHUD()}))}

/* 兵の訓練 */
function trainAdd(k){const d=TR[k];if(barracksLv()<d.unlock){toast(`兵舎Lv${d.unlock}で解放されます`,'bad');return}
 if(armySpace()+queueSpace()+d.space>campCap()){toast('待機所がいっぱいです','bad');sfx('err');return}
 payRes('mana',d.cost,()=>{S.queue.push(k);if(S.queue.length===1)S.trainEnd=now()+d.time;sfx('tap');refreshTrain()})}
function trainRemove(i){const k=S.queue[i];if(!k)return;S.queue.splice(i,1);gain('mana',TR[k].cost);if(i===0)S.trainEnd=S.queue.length?now()+TR[S.queue[0]].time:0;sfx('tap');refreshTrain();updateHUD()}
function trainLeft(){if(!S.queue.length)return 0;let s=Math.max(0,S.trainEnd-now());for(let i=1;i<S.queue.length;i++)s+=TR[S.queue[i]].time;return s}
function trainFinish(){const g=gemT(trainLeft());spendGem(g);for(const k of S.queue)S.army[k]=(S.army[k]||0)+1;S.queue=[];S.trainEnd=0;sfx('gem');refreshTrain()}

/* 時間の進み */
function tick(){const t=now(),dt=clamp(t-S.last,0,86400*14);S.last=t;
 for(const b of S.blds){if(b.up&&t>=b.up){b.lv++;b.up=0;b.from=0;passAdd(5,'bld');if(mode==='home'){toast(`${B[b.t].n}が Lv${b.lv} になりました！`,'ok');sfx('done');burst(b.x+B[b.t].s/2,b.y+B[b.t].s/2,'#ffe27a',22)}if(sel===b.id)showSel(b)}
  const d=B[b.t];if(d.prod&&b.lv>0&&!b.up)b.st=Math.min(d.store[b.lv],b.st+d.rate[b.lv]*dt)}
 tickExtra(t,dt);
 let g=0;while(S.queue.length&&g++<500){if(!S.trainEnd)S.trainEnd=t+TR[S.queue[0]].time;if(t<S.trainEnd)break;const k=S.queue.shift();S.army[k]=(S.army[k]||0)+1;S.trainEnd=S.queue.length?S.trainEnd+TR[S.queue[0]].time:0}}

function tickExtra(t,dt){
 if(S.res&&t>=S.res.end){S.tl[S.res.k]=S.res.lv;S.resDone=(S.resDone||0)+1;if(mode==='home'){toast(`研究完了！${TR[S.res.k].n}が Lv${S.res.lv} になりました`,'ok');sfx('done')}S.res=null;if(typeof refreshLab==='function')refreshLab()}
 let g=0;while(S.sq.length&&g++<200){if(!S.sEnd)S.sEnd=t+SP[S.sq[0]].time;if(t<S.sEnd)break;const k=S.sq.shift();S.spells[k]=(S.spells[k]||0)+1;S.sEnd=S.sq.length?S.sEnd+SP[S.sq[0]].time:0}
 if(!S.hero&&S.blds.some(b=>b.t==='altar'&&b.lv>0)){S.hero={lv:1,hp:1,up:0,from:0};if(mode==='home'){toast('英雄「剣王ガルド」が祭壇にやってきた！','ok');sfx('win')}}
 if(S.hero){if(S.hero.up&&t>=S.hero.up){S.hero.lv++;S.hero.up=0;S.hero.from=0;S.hero.hp=1;if(mode==='home'){toast(`剣王ガルドが Lv${S.hero.lv} になりました！`,'ok');sfx('done')}}
  if(!S.hero.up&&S.hero.hp<1&&mode==='home')S.hero.hp=Math.min(1,S.hero.hp+dt/HERO.regen)}
 if(t-(S.obsT||t)>600&&S.obs.length<14){S.obsT=t;for(let k=0;k<60;k++){const tp=pick(['tree','rock','bush','bush','stump','mush']),z=OBS[tp].s,x=ri(0,N-z),y=ri(0,N-z);if(canPlace('wall',x,y)&&(z===1||canPlace('hut',x,y))){S.obs.push({id:S.nid++,t:tp,x,y,s:z});break}}}
}
const spellCap=()=>{const b=S.blds.find(x=>x.t==='spellhouse'&&x.lv>0);return b?B.spellhouse.space[b.lv]:0};
const spellLv=()=>{const b=S.blds.find(x=>x.t==='spellhouse');return b?b.lv:0};
const labB=()=>S.blds.find(x=>x.t==='lab');
const spellCount=()=>SPK.reduce((a,k)=>a+(S.spells[k]||0),0);
function spellAdd(k){const d=SP[k];if(spellLv()<d.unlock){toast(`呪文工房Lv${d.unlock}で解放されます`,'bad');return}if(spellCount()+S.sq.length+1>spellCap()){toast('呪文はこれ以上持てません','bad');sfx('err');return}
 payRes('mana',d.cost,()=>{S.sq.push(k);if(S.sq.length===1)S.sEnd=now()+d.time;sfx('tap');refreshTrain()})}
function spellRemove(i){const k=S.sq[i];if(!k)return;S.sq.splice(i,1);gain('mana',SP[k].cost);if(i===0)S.sEnd=S.sq.length?now()+SP[S.sq[0]].time:0;sfx('tap');refreshTrain();updateHUD()}
function spellLeft(){if(!S.sq.length)return 0;let s=Math.max(0,S.sEnd-now());for(let i=1;i<S.sq.length;i++)s+=SP[S.sq[i]].time;return s}
function spellFinish(){const g=gemT(spellLeft());spendGem(g);for(const k of S.sq)S.spells[k]=(S.spells[k]||0)+1;S.sq=[];S.sEnd=0;sfx('gem');refreshTrain()}
function startResearch(k){const lb=labB();if(!lb||lb.lv<1){toast('研究所がありません','bad');return}if(lb.up){toast('研究所の工事中は研究できません','bad');return}if(S.res){toast('研究は1つずつです','bad');return}
 const nl=tlv(k)+1;if(nl>Math.min(5,lb.lv+1)){toast('研究所のレベルを上げると研究できます','bad');return}if(barracksLv()<TR[k].unlock){toast('まだ解放されていない兵です','bad');return}
 payRes('mana',rcost(k,nl),()=>{S.res={k,lv:nl,end:now()+rtime(nl),from:now()};sfx('build');save();refreshLab()})}
function finishResearch(){if(!S.res)return;const g=gemT(S.res.end-now());confirmBox(`竜晶石 <b>${g}</b> 個で研究を今すぐ終わらせますか？`,g,()=>{spendGem(g);S.res.end=now()-.01;tick();sfx('gem');refreshLab()})}
function heroUpgrade(){const h=S.hero;if(!h)return;const nl=h.lv+1;if(nl>10){toast('最大レベルです','bad');return}if(nl>heroMax()){toast(`本陣をLv${Math.ceil(nl/2)}にすると強化できます`,'bad');return}if(h.up)return;
 needBuilder(()=>payRes('mana',HERO.cost[nl],()=>{h.up=now()+HERO.time(nl);h.from=now();sfx('build');save();openHero();updateHUD()}))}
function heroHealNow(){const h=S.hero;const left=(1-h.hp)*HERO.regen,g=gemT(left);confirmBox(`竜晶石 <b>${g}</b> 個で剣王ガルドを今すぐ回復しますか？`,g,()=>{spendGem(g);h.hp=1;sfx('gem');openHero()})}
function heroFinishNow(){const h=S.hero;const g=gemT(h.up-now());confirmBox(`竜晶石 <b>${g}</b> 個で強化を今すぐ終わらせますか？`,g,()=>{spendGem(g);h.up=now()-.01;tick();sfx('gem');openHero()})}

/* ===== BGM ===== */
const MUS={st:0,sub:0,on:false};
const MEL_H=[0,2,4,7,4,2,4,-1,5,4,2,0,2,-1,-1,-1,0,2,4,7,9,7,4,-1,5,4,2,4,0,-1,-1,-1],SC_H=[262,294,330,349,392,440,494,523,587,659];
const MEL_B=[0,-1,3,-1,4,3,0,-1,5,-1,4,3,0,-1,-1,-1],SC_B=[220,247,262,294,330,349,392,440];
function musicTick(){if(!AC||!S||!S.music||document.hidden)return;const bat=mode==='battle';MUS.sub++;if(MUS.sub%(bat?2:3))return;const st=MUS.st++;
 if(!bat){const n=MEL_H[st%32];if(n>=0)tone(SC_H[n],.32,'triangle',.032);if(st%8===0)tone([131,175,196,165][(st/8|0)%4],.9,'sine',.05);if(st%4===2)tone(SC_H[(st/4|0)%5]*2,.12,'sine',.012)}
 else{const n=MEL_B[st%16];if(n>=0)tone(SC_B[n],.16,'square',.018);if(st%4===0){tone(70,.18,'sine',.12,40)}if(st%8===4)noise(.08,.06,1800,'bandpass');if(st%2===1)noise(.03,.025,7000,'highpass');if(st%16===0)tone(110,.5,'sawtooth',.03)}}
setInterval(musicTick,75);

/* ===== 演出 ===== */
function burst(gx,gy,col,n=12,z=10){for(let i=0;i<n;i++)parts.push({gx,gy,z,vx:rnd(-2,2),vy:rnd(-2,2),vz:rnd(60,180),life:rnd(.5,1),max:1,col,sz:rnd(2,5),g:1})}
function smoke(gx,gy,z=10,n=6,col='#bbb'){for(let i=0;i<n;i++)parts.push({gx:gx+rnd(-.4,.4),gy:gy+rnd(-.4,.4),z,vx:rnd(-.2,.2),vy:rnd(-.2,.2),vz:rnd(15,40),life:rnd(.8,1.5),max:1.5,col,sz:rnd(6,12),smoke:1})}
function floatAt(gx,gy,z,txt,col){floats.push({gx,gy,z,txt,col,life:1.3})}
function flyRes(b,r){const el=document.getElementById(r==='gold'?'gold':r==='mana'?'mana':'gems');if(!el)return;const rc=el.getBoundingClientRect(),[sx,sy]=g2s(b.x+B[b.t].s/2,b.y+B[b.t].s/2,htOf(b));for(let i=0;i<8;i++)flys.push({x0:sx+rnd(-14,14),y0:sy+rnd(-10,10),x1:ROT?rc.top+14:rc.left+14,y1:ROT?innerWidth-rc.right+14:rc.top+14,t:-i*.04,dur:.6,r})}
function updParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}p.gx+=p.vx*dt;p.gy+=p.vy*dt;p.z+=p.vz*dt;if(p.g){p.vz-=420*dt;if(p.z<0){p.z=0;p.vz*=-.3;p.vx*=.6;p.vy*=.6}}if(p.smoke)p.sz+=dt*10}
 for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.life-=dt;f.z+=dt*30;if(f.life<=0)floats.splice(i,1)}
 for(let i=flys.length-1;i>=0;i--){const f=flys[i];f.t+=dt;if(f.t>=f.dur)flys.splice(i,1)}}

/* ===== 戦闘 ===== */
const FACE={sword:-1,archer:1,golem:1,bomber:1,mage:-1,hero:-1,witch:1};const isAir=u=>!!(TR[u.k]&&TR[u.k].air);
const isTrap=b=>!!B[b.t].trap;
function unitStats(k,lv){if(k==='hero')return{hp:HERO.hp(lv),dmg:HERO.dmg(lv),spd:HERO.spd,range:HERO.range,atk:HERO.atk,tg:'any',space:0,h:HERO.h};const d=TR[k],m=tmul(lv);return{hp:Math.round(d.hp*m),dmg:d.dmg*m,wall:d.wall?d.wall*m:0,spd:d.spd,range:d.range,atk:d.atk,tg:d.tg,space:d.space,splash:d.splash,h:d.h}}
function prepBase(bl){for(const b of bl){const d=B[b.t];b.max=b.hp=d.hp[Math.max(1,b.lv)]||250;b.dead=false;b.cd=rnd(0,1);if(b.ang==null)b.ang=rnd(-3,3);b.recoil=0;b.lg=b.lg||0;b.lm=b.lm||0;b.gg=0;b.gm=0;b.armed=isTrap(b);b.fuse=0;b.shown=false}}
function genBase(L){const bl=[];let id=1;const occ=new Int32Array(N*N);
 const free=(x,y,s,m=0)=>{if(x-m<1||y-m<1||x+s+m>N-1||y+s+m>N-1)return false;for(let i=x-m;i<x+s+m;i++)for(let j=y-m;j<y+s+m;j++)if(occ[j*N+i])return false;return true};
 const put=(t,x,y,lv)=>{const s=B[t].s,b={id:id++,t,x,y,lv:Math.min(lv,B[t].max||5)};for(let i=x;i<x+s;i++)for(let j=y;j<y+s;j++)occ[j*N+i]=b.id;bl.push(b);return b};
 const blv=()=>clamp(L-(Math.random()<.45?1:0)-(Math.random()<.15?1:0),1,5);
 const ox=ri(12,14),oy=ri(12,14);put('hq',ox,oy,L);const cx=ox+2,cy=oy+2;
 const core=[];for(const t of['cannon','archertower','mortar','goldvault','manatank','spellhouse'])for(let i=0;i<LIM[t][L];i++)core.push(t);core.sort(()=>Math.random()-.5);
 for(const t of core){const s=B[t].s;for(let k=0;k<200;k++){const a=rnd(0,6.283),r=rnd(3.6,5.2+core.length*.25),x=Math.round(cx+Math.cos(a)*r-s/2),y=Math.round(cy+Math.sin(a)*r-s/2);if(free(x,y,s,0)){put(t,x,y,blv());break}}}
 let x0=99,y0=99,x1=0,y1=0;for(const b of bl){const s=B[b.t].s;x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+s);y1=Math.max(y1,b.y+s)}
 const mk=(a,b_,c,d)=>{const r=[];for(let i=a;i<=c;i++){r.push([i,b_]);r.push([i,d])}for(let j=b_+1;j<d;j++){r.push([a,j]);r.push([c,j])}return r};
 let ring=mk(x0-1,y0-1,x1,y1);if(ring.length>LIM.wall[L]||x0-1<1||y0-1<1||x1>N-2||y1>N-2){ring=mk(ox-1,oy-1,ox+4,oy+4);x0=ox;y0=oy;x1=ox+4;y1=oy+4}
 const wlv=blv();for(const[i,j]of ring)if(i>=1&&j>=1&&i<N-1&&j<N-1&&!occ[j*N+i])put('wall',i,j,wlv);
 for(const t of['bomb','bigbomb'])for(let n=0;n<LIM[t][L];n++){const s=B[t].s;for(let k=0;k<200;k++){const x=ri(x0-3,x1+2),y=ri(y0-3,y1+2);if(free(x,y,s,0)){put(t,x,y,blv());break}}}
 const out=[];for(const t of['goldmine','manawell','barracks','camp','lab','altar'])for(let i=0;i<LIM[t][L];i++)out.push(t);out.push('hut','hut');if(L>=3)out.push('hut');
 for(const t of out){const s=B[t].s;for(let k=0;k<400;k++){const x=ri(1,N-1-s),y=ri(1,N-1-s);if(x+s>=x0-1&&x<=x1+1&&y+s>=y0-1&&y<=y1+1)continue;if(free(x,y,s,1)){put(t,x,y,blv());break}}}
 for(const b of bl){const d=B[b.t];b.lg=0;b.lm=0;if(b.t==='hq'){b.lg=b.lm=Math.round(250*L*rnd(.8,1.2))}
  if(b.t==='goldvault')b.lg=Math.round(d.cap[b.lv]*rnd(.12,.3));if(b.t==='manatank')b.lm=Math.round(d.cap[b.lv]*rnd(.12,.3));
  if(b.t==='goldmine')b.lg=Math.round(d.store[b.lv]*rnd(.25,.6));if(b.t==='manawell')b.lm=Math.round(d.store[b.lv]*rnd(.25,.6))}
 prepBase(bl);return bl}
function baseBT(o){BT=Object.assign({started:false,scout:30,t:180,clock:0,troops:[],tombs:[],proj:[],zones:[],bolts:[],strikes:[],avail:{},spAvail:{},heroAvail:0,heroU:null,heroUsed:false,sel:null,got:{gold:0,mana:0},tot:{gold:0,mana:0},pct:0,stars:0,hq:false,over:false,endIn:0,fields:new Map(),flash:0,deployed:0,hold:null,uid:1,waves:[],dh:null},o);
 for(const b of BT.base){BT.tot.gold+=b.lg;BT.tot.mana+=b.lm}rebuildGrid();
 const forb=new Uint8Array(N*N);for(const b of BT.base){if(isTrap(b))continue;const s=B[b.t].s;for(let i=b.x-1;i<b.x+s+1;i++)for(let j=b.y-1;j<b.y+s+1;j++)if(i>=0&&j>=0&&i<N&&j<N)forb[j*N+i]=1}BT.forb=forb}
function newBattle(){let L=hqLv();if(L>1&&Math.random()<.3)L--;baseBT({side:'atk',L,name:pick(ENEMY_NAMES),base:genBase(L)});
 for(const k of TRK)BT.avail[k]=S.army[k]||0;for(const k of SPK)BT.spAvail[k]=S.spells[k]||0;
 BT.heroAvail=S.hero&&!S.hero.up&&S.hero.hp>.05?1:0;BT.sel=BT.heroAvail&&!TRK.some(k=>BT.avail[k]>0)?'hero':TRK.find(k=>BT.avail[k]>0)||null}
function newDefense(){const L=clamp(hqLv()+(Math.random()<.3?-1:0),1,5);const base=S.blds.filter(b=>b.lv>0).map(b=>({id:b.id,t:b.t,x:b.x,y:b.y,lv:b.lv,ang:.5}));
 const lootFrac=.2,gs=S.gold*lootFrac,ms=S.mana*lootFrac;const gv=base.filter(b=>b.t==='goldvault'||b.t==='hq'),mv=base.filter(b=>b.t==='manatank'||b.t==='hq');
 for(const b of gv)b.lg=Math.floor(gs/gv.length);for(const b of mv)b.lm=Math.floor(ms/mv.length);
 for(const b of base){const o=S.blds.find(x=>x.id===b.id);if(b.t==='goldmine')b.lg=Math.floor(o.st*.5);if(b.t==='manawell')b.lm=Math.floor(o.st*.5)}
 prepBase(base);baseBT({side:'def',L,name:pick(ENEMY_NAMES),base,started:true,scout:0});
 const cap=[0,12,18,26,34,42][L],opts=TRK.filter(k=>TR[k].unlock<=L);let used=0;const army=[];let guard=0;
 while(used<cap&&guard++<200){const k=pick(opts.concat(['sword','sword','archer'].filter(q=>opts.includes(q))));if(used+TR[k].space>cap)continue;army.push(k);used+=TR[k].space}
 const pts=[];for(let n=0;n<3;n++){for(let g=0;g<200;g++){const side=ri(0,3),v=rnd(1,N-1),gx=side===0?rnd(.5,2):side===1?rnd(N-2,N-.5):v,gy=side===2?rnd(.5,2):side===3?rnd(N-2,N-.5):v;const i=Math.floor(gx),j=Math.floor(gy);if(!BT.forb[j*N+i]){pts.push([gx,gy]);break}}}
 if(!pts.length)pts.push([1,1]);const tlvE=clamp(L-1,1,5);army.sort(()=>Math.random()-.5);army.forEach((k,i)=>{const p=pts[i%pts.length];BT.waves.push({at:1+i*.35+Math.floor(i/pts.length)*.2,k,lv:tlvE,gx:p[0]+rnd(-.6,.6),gy:p[1]+rnd(-.6,.6)})});BT.waves.sort((a,b)=>a.at-b.at);
 const al=S.blds.find(b=>b.t==='altar'&&b.lv>0);if(al&&S.hero&&!S.hero.up&&S.hero.hp>.05){const mx=HERO.hp(S.hero.lv);BT.dh={gx:al.x+1.5,gy:al.y+1.5,home:[al.x+1.5,al.y+1.5],hp:mx*S.hero.hp,max:mx,dmg:HERO.dmg(S.hero.lv),cd:0,flip:true,anim:0,state:'idle',lunge:0}}}
function rebuildGrid(){BT.occ=new Int32Array(N*N);BT.wm=new Int32Array(N*N);BT.byId={};for(const b of BT.base){BT.byId[b.id]=b;if(b.dead||isTrap(b))continue;const s=B[b.t].s;for(let i=b.x;i<b.x+s;i++)for(let j=b.y;j<b.y+s;j++)(b.t==='wall'?BT.wm:BT.occ)[j*N+i]=b.id}}
function rectD(px,py,b){const s=B[b.t].s,dx=Math.max(b.x-px,0,px-(b.x+s)),dy=Math.max(b.y-py,0,py-(b.y+s));return Math.hypot(dx,dy)}
function heapPush(h,v,i){h.push([v,i]);let c=h.length-1;while(c>0){const p=(c-1)>>1;if(h[p][0]<=h[c][0])break;[h[p],h[c]]=[h[c],h[p]];c=p}}
function heapPop(h){const top=h[0],last=h.pop();if(h.length){h[0]=last;let c=0;for(;;){const l=c*2+1,r=l+1;let m=c;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===c)break;[h[m],h[c]]=[h[c],h[m]];c=m}}return top}
const NB=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function field(b,range,wc){const key=b.id+':'+range+':'+wc;let f=BT.fields.get(key);if(f)return f;f=new Float32Array(N*N).fill(1e9);const h=[];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=BT.occ[j*N+i];if(o&&o!==b.id)continue;if(rectD(i+.5,j+.5,b)<=range+.3){f[j*N+i]=0;heapPush(h,0,j*N+i)}}
 while(h.length){const[v,c]=heapPop(h);if(v>f[c])continue;const ci=c%N,cj=(c/N)|0,add=BT.wm[c]?wc:0;
  for(const[di,dj,st]of NB){const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=N||nj>=N)continue;const n=nj*N+ni;if(BT.occ[n])continue;if(di&&dj&&(BT.occ[cj*N+ni]||BT.occ[nj*N+ci]||BT.wm[cj*N+ni]||BT.wm[nj*N+ci]))continue;const nv=v+st+add;if(nv<f[n]){f[n]=nv;heapPush(h,nv,n)}}}
 BT.fields.set(key,f);return f}
const targetable=b=>!b.dead&&b.t!=='wall'&&!isTrap(b);
function chooseT(u){let c=BT.base.filter(targetable);if(u.tg==='def'){const df=c.filter(b=>B[b.t].def&&!isTrap(b));if(df.length)c=df}let best=null,bd=1e9;for(const b of c){const dd=rectD(u.gx,u.gy,b);if(dd<bd){bd=dd;best=b}}return best}
function spawnU(k,lv,gx,gy){const s=unitStats(k,lv);const u=Object.assign({id:BT.uid++,k,lv,gx,gy,max:s.hp,cd:rnd(.2,.6),tgt:null,wall:null,flip:false,anim:rnd(0,6),state:'walk',ox:rnd(-.25,.25),oy:rnd(-.25,.25),lunge:0,rageT:0},s);BT.troops.push(u);smoke(gx,gy,0,4,'#fff');sfx('deploy');return u}
function deploy(gx,gy){const k=BT.sel;if(!k||BT.over||BT.side!=='atk')return false;
 if(k.startsWith('sp:'))return castSpell(k.slice(3),gx,gy);
 const i=Math.floor(gx),j=Math.floor(gy);if(i<0||j<0||i>=N||j>=N||BT.forb[j*N+i]){BT.flash=1.4;sfx('err');return false}
 if(k==='hero'){if(!BT.heroAvail)return false;BT.heroAvail=0;const u=spawnU('hero',S.hero.lv,gx,gy);u.hp=u.max*S.hero.hp;BT.heroU=u;sfx('star')}
 else{if(!(BT.avail[k]>0)){toast('この兵はもういません','bad');return false}BT.avail[k]--;S.army[k]=Math.max(0,(S.army[k]||0)-1);const u=spawnU(k,tlv(k),gx+rnd(-.15,.15),gy+rnd(-.15,.15));u.hp=u.max}
 if(!BT.started){BT.started=true;BT.t=180;battleStarted()}BT.deployed++;
 if(k==='hero'||BT.avail[k]<=0){const nx=TRK.find(q=>BT.avail[q]>0)||(BT.heroAvail?'hero':null);if(nx)BT.sel=nx}refreshTroopBar();return true}
function castSpell(k,gx,gy){if(!(BT.spAvail[k]>0)){toast('この呪文はもうありません','bad');return false}BT.spAvail[k]--;S.spells[k]=Math.max(0,(S.spells[k]||0)-1);S.spellUse=(S.spellUse||0)+1;const d=SP[k];
 if(k==='light'){for(let n=0;n<3;n++)BT.strikes.push({at:BT.clock+n*.35,gx:gx+rnd(-.5,.5),gy:gy+rnd(-.5,.5)})}else BT.zones.push({k,gx,gy,r:d.r,t:d.dur,dur:d.dur});
 if(!BT.started){BT.started=true;BT.t=180;battleStarted()}BT.deployed++;sfx(k==='light'?'boom':'gem');BT.hold=null;
 if(BT.spAvail[k]<=0){BT.sel=TRK.find(q=>BT.avail[q]>0)||(BT.heroAvail?'hero':null)}refreshTroopBar();return true}
function heroAbility(){const u=BT&&BT.heroU;if(!u||u.hp<=0||BT.heroUsed)return;BT.heroUsed=true;u.hp=Math.min(u.max,u.hp+u.max*.4);u.rageT=6;for(let n=0;n<4;n++){const a=n*1.57;const s=spawnU('sword',tlv('sword'),u.gx+Math.cos(a)*.6,u.gy+Math.sin(a)*.6);s.hp=s.max}
 for(let i=0;i<30;i++)parts.push({gx:u.gx,gy:u.gy,z:30,vx:rnd(-2.5,2.5),vy:rnd(-2.5,2.5),vz:rnd(40,160),life:.8,max:.8,col:pick(['#ffd23f','#fff3b0','#ff8a3d']),sz:rnd(3,6),g:1});shake=Math.max(shake,8);sfx('win');refreshTroopBar()}
function inZone(u,k){for(const z of BT.zones)if(z.k===k&&Math.hypot(u.gx-z.gx,u.gy-z.gy)<=z.r)return true;return false}
function moveTo(u,tx,ty,dt){const dx=tx-u.gx,dy=ty-u.gy,dd=Math.hypot(dx,dy);if(dd<.001)return;const sp=u.spd*(u.boost?SP.rage.spdb:1);const st=Math.min(dd,sp*dt);u.gx+=dx/dd*st;u.gy+=dy/dd*st;u.state='walk';const sdx=dx-dy;if(Math.abs(sdx)>.01)u.flip=(sdx<0)!==(FACE[u.k]<0)}
function faceToP(u,x,y){const sdx=(x-u.gx)-(y-u.gy);if(Math.abs(sdx)>.05)u.flip=(sdx<0)!==(FACE[u.k]<0)}
function faceTo(u,b){const[x,y]=bcenter(b);faceToP(u,x,y)}
function updTroop(u,dt){u.cd-=dt;u.anim+=dt;u.lunge=Math.max(0,u.lunge-dt*4);if(u.rageT>0)u.rageT-=dt;u.boost=u.rageT>0||inZone(u,'rage');
 const dh=BT.dh;if(dh&&dh.hp>0&&u.k!=='bomber'&&Math.hypot(dh.gx-u.gx,dh.gy-u.gy)<=u.range+.35){u.state='atk';faceToP(u,dh.gx,dh.gy);if(u.cd<=0){u.cd=u.atk;u.lunge=1;const dm=u.dmg*u.atk*(u.boost?SP.rage.boost:1);if(u.k==='archer'||u.k==='mage'||u.k==='witch'){BT.proj.push({ty:u.k==='mage'?'fire':u.k==='witch'?'magic':'arrow',x:u.gx,y:u.gy,z:24,sx:u.gx,sy:u.gy,sz:24,tgt:dh,tx:dh.gx,ty:dh.gy,tz:20,t:0,dur:.3,dmg:dm,own:'t',hero:1})}else hurtDH(dm)}return}
 if(!u.tgt||u.tgt.dead){u.tgt=chooseT(u);u.wall=null}if(!u.tgt){u.state='idle';return}
 if(isAir(u)){const tg=u.tgt;if(rectD(u.gx,u.gy,tg)<=u.range){u.state='atk';faceTo(u,tg);if(u.cd<=0){u.cd=u.atk;attack(u,tg)}}else{const[cx,cy]=bcenter(tg);moveTo(u,cx,cy,dt)}return}
 if(u.wall&&u.wall.dead)u.wall=null;const tg=u.wall||u.tgt;
 if(rectD(u.gx,u.gy,tg)<=u.range){u.state='atk';faceTo(u,tg);if(u.cd<=0){u.cd=u.atk;attack(u,tg)}return}
 if(u.wall){const s=B[tg.t].s;moveTo(u,tg.x+s/2,tg.y+s/2,dt);return}
 const f=field(u.tgt,u.range,u.k==='bomber'?1.2:u.range>2?30:9),ci=Math.floor(u.gx),cj=Math.floor(u.gy);
 if(ci<0||cj<0||ci>=N||cj>=N){const s=B[tg.t].s;moveTo(u,tg.x+s/2,tg.y+s/2,dt);return}
 const cur=f[cj*N+ci];if(cur===0||cur>=1e9){const s=B[tg.t].s;moveTo(u,clamp(u.gx,tg.x,tg.x+s),clamp(u.gy,tg.y,tg.y+s),dt);return}
 let bn=-1,bv=cur;for(const[di,dj,st]of NB){const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=N||nj>=N)continue;const n=nj*N+ni;if(BT.occ[n])continue;if(di&&dj&&(BT.occ[cj*N+ni]||BT.occ[nj*N+ci]||BT.wm[cj*N+ni]||BT.wm[nj*N+ci]))continue;const v=f[n]+st*.01;if(v<bv){bv=v;bn=n}}
 if(bn<0){const s=B[tg.t].s;moveTo(u,tg.x+s/2,tg.y+s/2,dt);return}
 if(BT.wm[bn]){u.wall=BT.byId[BT.wm[bn]];return}
 moveTo(u,bn%N+.5+u.ox,((bn/N)|0)+.5+u.oy,dt)}
function bcenter(b){const s=B[b.t].s;return[b.x+s/2,b.y+s/2]}
function attack(u,tg){const[tx,ty]=bcenter(tg);u.lunge=1;const dm=u.dmg*u.atk*(u.boost?SP.rage.boost:1);
 if(u.k==='archer'){BT.proj.push({ty:'arrow',x:u.gx,y:u.gy,z:24,sx:u.gx,sy:u.gy,sz:24,tgt:tg,tx,ty,tz:16,t:0,dur:.28,dmg:dm,own:'t'});sfx('arrow');return}
 if(u.k==='witch'){BT.proj.push({ty:'magic',x:u.gx,y:u.gy,z:58,sx:u.gx,sy:u.gy,sz:58,tgt:tg,tx,ty,tz:16,t:0,dur:.35,dmg:dm,own:'t'});sfx('arrow');return}
 if(u.k==='mage'){BT.proj.push({ty:'fire',x:u.gx,y:u.gy,z:30,sx:u.gx,sy:u.gy,sz:30,tgt:tg,tx,ty,tz:14,t:0,dur:.45,dmg:dm,splash:u.splash,own:'t'});sfx('fire');return}
 if(u.k==='bomber'){explode(u.gx,u.gy,u.splash,u.dmg,u.wall);u.hp=0;killT(u,true);return}
 dmgB(tg,dm);const[hx,hy]=[clamp(u.gx,tg.x,tg.x+B[tg.t].s),clamp(u.gy,tg.y,tg.y+B[tg.t].s)];burst(hx,hy,u.boost?'#e0a0ff':'#fff3b0',u.k==='golem'||u.k==='hero'?10:4,14);
 if(u.k==='golem'||u.k==='hero'){shake=Math.max(shake,4);sfx('crash')}else sfx('hit')}
function explode(gx,gy,r,dmg,wd){for(const b of BT.base){if(b.dead||isTrap(b))continue;if(rectD(gx,gy,b)<=r)dmgB(b,b.t==='wall'?wd:dmg)}
 for(let i=0;i<22;i++)parts.push({gx,gy,z:6,vx:rnd(-3,3),vy:rnd(-3,3),vz:rnd(80,240),life:rnd(.4,.9),max:.9,col:pick(['#ff7a1a','#ffd23f','#ff3d1a']),sz:rnd(3,7),g:1});smoke(gx,gy,8,10,'#777');shake=Math.max(shake,9);sfx('boom')}
function dmgB(b,amt){if(b.dead||BT.over||isTrap(b))return;const real=Math.min(b.hp,amt);b.hp-=amt;b.hit=.15;
 if(b.lg){const g=b.lg*real/b.max;BT.got.gold+=g;b.gg+=g}if(b.lm){const m=b.lm*real/b.max;BT.got.mana+=m;b.gm+=m}
 if((b.lg||b.lm)&&Math.random()<.35){const[cx,cy]=bcenter(b);parts.push({gx:cx,gy:cy,z:20,vx:rnd(-1,1),vy:rnd(-1,1),vz:rnd(100,160),life:.7,max:.7,col:b.lg?'#ffd23f':'#58c9ff',sz:3.5,g:1})}
 if(b.hp<=0)destroyB(b)}
function destroyB(b){b.dead=true;b.hp=0;const[cx,cy]=bcenter(b),s=B[b.t].s;burst(cx,cy,'#9a8a70',s*6,15);burst(cx,cy,'#6b4420',s*3,15);smoke(cx,cy,10,s*3,'#999');shake=Math.max(shake,b.t==='wall'?2:4+s);sfx(b.t==='wall'?'hit':'crash');
 if(b.gg>=1)floatAt(cx,cy,40,(BT.side==='def'?'-':'+')+fmt(b.gg),'#ffd23f');if(b.gm>=1)floatAt(cx,cy,60,(BT.side==='def'?'-':'+')+fmt(b.gm),'#7fdcff');
 rebuildGrid();BT.fields.clear();if(b.t==='wall')return;
 const all=BT.base.filter(x=>x.t!=='wall'&&!isTrap(x)),dead=all.filter(x=>x.dead).length;BT.pct=Math.floor(dead/all.length*100);
 if(b.t==='hq')BT.hq=true;const st=(BT.pct>=50?1:0)+(BT.hq?1:0)+(BT.pct>=100?1:0);if(st>BT.stars){BT.stars=st;sfx('star');refreshStars(true)}
 if(BT.pct>=100)BT.endIn=1.2;updateBattleHUD()}
function killT(u,silent){u.hp=0;BT.tombs.push({gx:u.gx,gy:u.gy,life:4});if(u===BT.heroU)refreshTroopBar();if(!silent){smoke(u.gx,u.gy,6,4,'#ddd');sfx('die')}}
function updTrap(b,dt){if(!b.armed||b.dead)return;const d=B[b.t],[cx,cy]=bcenter(b);
 if(b.fuse>0){b.fuse-=dt;if(b.fuse<=0){b.dead=true;b.armed=false;for(const u of BT.troops)if(u.hp>0&&!isAir(u)&&Math.hypot(u.gx-cx,u.gy-cy)<=d.splash)hurtT(u,d.dmg[b.lv]);explodeFx(cx,cy);if(b.t==='bigbomb'){explodeFx(cx+.5,cy);shake=Math.max(shake,12)}}return}
 for(const u of BT.troops)if(u.hp>0&&!isAir(u)&&Math.hypot(u.gx-cx,u.gy-cy)<=d.s/2+.5){b.fuse=.45;b.shown=true;sfx('err');break}}
function updDef(b,dt){const d=B[b.t];b.cd-=dt;b.recoil=Math.max(0,b.recoil-dt*3);const[cx,cy]=bcenter(b);let best=null,bd=1e9;
 for(const u of BT.troops){if(u.hp<=0||(isAir(u)&&b.t!=='archertower'))continue;const dd=Math.hypot(u.gx-cx,u.gy-cy);if(dd<=d.range&&dd>=d.min&&dd<bd){bd=dd;best=u}}
 if(!best)return;const[ax,ay]=P(cx,cy),[bx,by]=P(best.gx,best.gy),want=Math.atan2((by-ay)*2,bx-ax);let da=want-b.ang;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;b.ang+=clamp(da,-dt*6,dt*6);
 if(b.cd>0)return;b.cd=d.rate;const dm=d.dmg[b.lv];
 if(b.t==='cannon'){BT.proj.push({ty:'ball',sx:cx,sy:cy,sz:30,x:cx,y:cy,z:30,tgt:best,tx:best.gx,ty:best.gy,tz:12,t:0,dur:Math.max(.12,bd/16),dmg:dm,own:'d'});b.recoil=1;smoke(cx,cy,30,2,'#ccc');sfx('cannon')}
 if(b.t==='archertower'){BT.proj.push({ty:'arrow',sx:cx,sy:cy,sz:96,x:cx,y:cy,z:96,tgt:best,tx:best.gx,ty:best.gy,tz:isAir(best)?60:16,t:0,dur:Math.max(.15,bd/18),dmg:dm,own:'d'});sfx('arrow')}
 if(b.t==='mortar'){BT.proj.push({ty:'shell',sx:cx,sy:cy,sz:40,x:cx,y:cy,z:40,tgt:null,tx:best.gx,ty:best.gy,tz:0,t:0,dur:1.5,dmg:dm,splash:d.splash,own:'d',arc:150});b.recoil=1;sfx('cannon')}}
function hurtDH(d){const h=BT.dh;if(!h||h.hp<=0)return;h.hp-=d;h.hit=.12;if(h.hp<=0){h.hp=0;BT.tombs.push({gx:h.gx,gy:h.gy,life:6});smoke(h.gx,h.gy,8,8,'#ddd');sfx('die')}}
function updDH(dt){const h=BT.dh;if(!h||h.hp<=0)return;h.cd-=dt;h.anim+=dt;h.lunge=Math.max(0,h.lunge-dt*4);if(h.hit)h.hit=Math.max(0,h.hit-dt);let best=null,bd=1e9;
 for(const u of BT.troops){if(u.hp<=0||isAir(u))continue;const dd=Math.hypot(u.gx-h.gx,u.gy-h.gy),dh=Math.hypot(u.gx-h.home[0],u.gy-h.home[1]);if(dh<=7&&dd<bd){bd=dd;best=u}}
 const mv=(tx,ty)=>{const dx=tx-h.gx,dy=ty-h.gy,dd=Math.hypot(dx,dy);if(dd<.05){h.state='idle';return}const st=Math.min(dd,HERO.spd*dt);h.gx+=dx/dd*st;h.gy+=dy/dd*st;h.state='walk';const sdx=dx-dy;if(Math.abs(sdx)>.01)h.flip=sdx>=0};
 if(!best){mv(h.home[0],h.home[1]);return}
 if(bd<=HERO.range+.3){h.state='atk';h.flip=(best.gx-h.gx)-(best.gy-h.gy)>=0;if(h.cd<=0){h.cd=HERO.atk;h.lunge=1;hurtT(best,h.dmg);burst(best.gx,best.gy,'#fff3b0',5,16);sfx('hit')}}else mv(best.gx,best.gy)}
function updProj(dt){for(let i=BT.proj.length-1;i>=0;i--){const p=BT.proj[i];p.t+=dt;
 if(p.tgt&&p.tgt.hp>0&&(p.own==='d'||p.hero)){p.tx=p.tgt.gx;p.ty=p.tgt.gy}
 const k=Math.min(1,p.t/p.dur);p.px=p.x;p.py=p.y;p.pz=p.z;p.x=p.sx+(p.tx-p.sx)*k;p.y=p.sy+(p.ty-p.sy)*k;p.z=p.sz+(p.tz-p.sz)*k+(p.arc?Math.sin(Math.PI*k)*p.arc:p.ty==='arrow'?Math.sin(Math.PI*k)*12:0);
 if(p.ty==='magic'&&Math.random()<.7)parts.push({gx:p.x,gy:p.y,z:p.z,vx:rnd(-.3,.3),vy:rnd(-.3,.3),vz:0,life:.35,max:.35,col:pick(['#d9a8ff','#fff3a0']),sz:3});
 if(p.ty==='fire'&&Math.random()<.6)parts.push({gx:p.x,gy:p.y,z:p.z,vx:0,vy:0,vz:10,life:.3,max:.3,col:'#ffa21a',sz:4});
 if(k<1)continue;BT.proj.splice(i,1);
 if(p.hero){hurtDH(p.dmg);continue}
 if(p.own==='t'){if(p.ty==='fire'){for(const b of BT.base)if(!b.dead&&!isTrap(b)&&rectD(p.tx,p.ty,b)<=p.splash)dmgB(b,p.dmg);for(let j=0;j<12;j++)parts.push({gx:p.tx,gy:p.ty,z:14,vx:rnd(-2,2),vy:rnd(-2,2),vz:rnd(40,140),life:.5,max:.5,col:pick(['#ff7a1a','#ffd23f']),sz:rnd(3,6),g:1});sfx('hit')}else if(p.tgt&&!p.tgt.dead){dmgB(p.tgt,p.dmg);burst(p.tx,p.ty,'#fff3b0',2,14)}continue}
 if(p.ty==='shell'){for(const u of BT.troops)if(u.hp>0&&Math.hypot(u.gx-p.tx,u.gy-p.ty)<=p.splash)hurtT(u,p.dmg);explodeFx(p.tx,p.ty)}
 else if(p.tgt&&p.tgt.hp>0){hurtT(p.tgt,p.dmg);burst(p.tgt.gx,p.tgt.gy,'#fff',3,16)}}}
function explodeFx(gx,gy){for(let i=0;i<14;i++)parts.push({gx,gy,z:4,vx:rnd(-2.5,2.5),vy:rnd(-2.5,2.5),vz:rnd(60,180),life:rnd(.3,.7),max:.7,col:pick(['#ff7a1a','#ffd23f','#5a4a3a']),sz:rnd(3,6),g:1});smoke(gx,gy,4,5,'#888');shake=Math.max(shake,4);sfx('boom')}
function hurtT(u,dmg){u.hp-=dmg;u.hit=.12;if(u.hp<=0)killT(u)}
function updBattle(dt){if(!BT)return;BT.flash=Math.max(0,BT.flash-dt);if(BT.over)return;BT.clock+=dt;
 if(!BT.started){BT.scout-=dt;if(BT.scout<=0){BT.started=true;battleStarted()}}else BT.t-=dt;
 while(BT.waves.length&&BT.waves[0].at<=BT.clock){const w=BT.waves.shift();const u=spawnU(w.k,w.lv,w.gx,w.gy);u.hp=u.max}
 if(BT.hold){BT.hold.t-=dt;if(BT.hold.t<=0){BT.hold.t=.11;if(!deploy(BT.hold.gx+rnd(-.3,.3),BT.hold.gy+rnd(-.3,.3)))BT.hold=null}}
 for(let i=BT.strikes.length-1;i>=0;i--){const s=BT.strikes[i];if(BT.clock<s.at)continue;BT.strikes.splice(i,1);BT.bolts.push({gx:s.gx,gy:s.gy,life:.3,seed:Math.random()});for(const b of BT.base)if(!b.dead&&!isTrap(b)&&rectD(s.gx,s.gy,b)<=SP.light.r)dmgB(b,b.t==='wall'?SP.light.dmg*.3:SP.light.dmg);burst(s.gx,s.gy,'#bfeaff',10,8);shake=Math.max(shake,7);sfx('boom')}
 for(let i=BT.bolts.length-1;i>=0;i--){BT.bolts[i].life-=dt;if(BT.bolts[i].life<=0)BT.bolts.splice(i,1)}
 for(let i=BT.zones.length-1;i>=0;i--){const z=BT.zones[i];z.t-=dt;if(z.t<=0){BT.zones.splice(i,1);continue}if(z.k==='heal')for(const u of BT.troops)if(u.hp>0&&Math.hypot(u.gx-z.gx,u.gy-z.gy)<=z.r)u.hp=Math.min(u.max,u.hp+SP.heal.heal*dt)}
 for(const u of BT.troops)if(u.hp>0){updTroop(u,dt);if(u.hit)u.hit=Math.max(0,u.hit-dt)}
 updDH(dt);
 const al=BT.troops.filter(u=>u.hp>0);for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){const a=al[i],b=al[j],dx=b.gx-a.gx,dy=b.gy-a.gy,dd=Math.hypot(dx,dy),m=(a.space>=4||b.space>=4||!a.space||!b.space)?.55:.3;if(dd<m&&dd>.0001){const p=(m-dd)*.5*Math.min(1,dt*10);a.gx-=dx/dd*p;a.gy-=dy/dd*p;b.gx+=dx/dd*p;b.gy+=dy/dd*p}}
 for(const b of BT.base){if(b.hit)b.hit=Math.max(0,b.hit-dt);if(b.dead)continue;if(isTrap(b))updTrap(b,dt);else if(B[b.t].def)updDef(b,dt)}
 updProj(dt);for(let i=BT.tombs.length-1;i>=0;i--){BT.tombs[i].life-=dt;if(BT.tombs[i].life<=0)BT.tombs.splice(i,1)}
 BT.troops=BT.troops.filter(u=>u.hp>0||u===BT.heroU);
 if(BT.endIn>0){BT.endIn-=dt;if(BT.endIn<=0)endBattle();return}
 if(BT.started&&BT.t<=0){endBattle();return}
 const alive=BT.troops.some(u=>u.hp>0);
 if(BT.side==='def'){if(!BT.waves.length&&!alive&&!BT.proj.length)BT.endIn=1;return}
 if(BT.started&&BT.deployed>0&&!alive&&!TRK.some(k=>BT.avail[k]>0)&&!BT.heroAvail&&!BT.proj.length&&!BT.strikes.length)BT.endIn=1}
function endBattle(){if(BT.over)return;BT.over=true;BT.hold=null;
 if(BT.side==='def'){const lg=Math.min(S.gold,Math.floor(BT.got.gold)),lm=Math.min(S.mana,Math.floor(BT.got.mana));S.gold-=lg;S.mana-=lm;
  for(const b of BT.base){if(b.t==='goldmine'||b.t==='manawell'){const o=S.blds.find(x=>x.id===b.id);if(o)o.st=Math.max(0,o.st-(b.gg+b.gm))}}
  const win=BT.stars===0,dt=win?ri(4,9):-[0,6,12,18][BT.stars];S.trophies=Math.max(0,S.trophies+dt);if(win)S.defWins=(S.defWins||0)+1;
  if(BT.dh&&S.hero)S.hero.hp=clamp(BT.dh.hp/BT.dh.max,0,1);
  S.log.unshift({at:Date.now(),name:BT.name,stars:BT.stars,pct:BT.pct,gold:lg,mana:lm,tro:dt});S.log=S.log.slice(0,10);save();if(!BT.fast)sfx(win?'win':'lose');
  const r={def:1,win,stars:BT.stars,pct:BT.pct,gold:lg,mana:lm,tro:dt,name:BT.name};if(BT.fast)showResult(r);else setTimeout(()=>showResult(r),500);return}
 const g=gain('gold',Math.floor(BT.got.gold)),m=gain('mana',Math.floor(BT.got.mana));S.lootG=(S.lootG||0)+g;
 if(BT.heroU&&S.hero)S.hero.hp=clamp(BT.heroU.hp/BT.heroU.max,0,1);
 const win=BT.stars>0,dt=win?[0,8,16,26][BT.stars]+ri(0,6):-ri(5,10);S.trophies=Math.max(0,S.trophies+dt);S.attacks++;if(win)S.wins++;passAdd(10+5*BT.stars,'atk');if(BT.stars===3)S.st3=(S.st3||0)+1;save();sfx(win?'win':'lose');
 setTimeout(()=>showResult({win,stars:BT.stars,pct:BT.pct,gold:g,mana:m,tro:dt}),500)}
function canAttack(){return armySpace()>0||(S.hero&&!S.hero.up&&S.hero.hp>.05)}
function goBattle(){guideHide();if(!canAttack()){toast('兵がいません。先に兵を訓練しましょう','bad');sfx('err');openTrain();return}
 fade(()=>{select(null);endPlace();mode='battle';newBattle();lookAt(N/2,N/2,fitZ()*1.3);showBattleHUD()})}
function nextBase(){const c=[0,50,75,110,170,250][hqLv()];if(S.gold<c){toast('ゴールドが足りません','bad');sfx('err');return}S.gold-=c;fade(()=>{newBattle();lookAt(N/2,N/2,fitZ()*1.3);showBattleHUD()})}
function goHome(){fade(()=>{mode='home';BT=null;parts.length=0;lookAt(15,15,fitZ()*2);showHomeHUD();updateHUD();save()})}
function watchDefense(){guideHide();S.pendingRaid=false;fade(()=>{closeModal();select(null);endPlace();mode='battle';newDefense();lookAt(15,15,fitZ()*1.5);showBattleHUD()})}
function skipDefense(){S.pendingRaid=false;if(!BT||BT.side!=='def'){select(null);endPlace();mode='battle';newDefense()}BT.fast=true;const snd=S.sound;S.sound=false;let n=0;while(!BT.over&&n++<6000)updBattle(.05);if(!BT.over)endBattle();S.sound=snd;parts.length=0;floats.length=0;shake=0}
function checkRaid(){if(!S||mode!=='home'||S.pendingRaid)return;const away=now()-(S.lastSeen||now());if(away>180&&Math.random()<.75)S.pendingRaid=true;if(S.pendingRaid)setTimeout(raidNotice,700)}

/* ===== 入力 ===== */
const ptr=new Map();let gs=null;
cv.addEventListener('pointerdown',e=>{ac();cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:lx(e),y:ly(e)});
 if(ptr.size===2){const[a,b]=[...ptr.values()];gs={type:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y),z0:cam.z,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,cx:cam.x,cy:cam.y};if(BT)BT.hold=null;return}
 gs={type:'tap',sx:lx(e),sy:ly(e),cx:cam.x,cy:cam.y,t:performance.now()};
 if(mode==='home'){const tgt=ghost||(selB());if(tgt){const[gx,gy]=s2g(lx(e),ly(e),8),s=B[tgt.t].s;const hit=ghost?(gx>=ghost.x-.5&&gx<ghost.x+s+.5&&gy>=ghost.y-.5&&gy<ghost.y+s+.5):pickB(lx(e),ly(e),[tgt])===tgt;if(hit){gs.type='dragB';gs.b=tgt;gs.ox=gx-tgt.x;gs.oy=gy-tgt.y;gs.x0=tgt.x;gs.y0=tgt.y}}}
 if(mode==='battle'&&BT&&!BT.over){const[gx,gy]=s2g(lx(e),ly(e));gs.holdT=setTimeout(()=>{if(gs&&gs.type==='tap'){gs.type='hold';deploy(gx,gy);BT.hold={gx,gy,t:.11}}},260)}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;p.x=lx(e);p.y=ly(e);if(!gs)return;
 if(gs.type==='pinch'&&ptr.size>=2){const[a,b]=[...ptr.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;const[wx,wy]=[(gs.mx-W/2)/gs.z0+gs.cx,(gs.my-H/2)/gs.z0+gs.cy];cam.z=clamp(gs.z0*d/gs.d0,zMin,zMax);cam.x=wx-(mx-W/2)/cam.z;cam.y=wy-(my-H/2)/cam.z;clampCam();return}
 const dx=lx(e)-gs.sx,dy=ly(e)-gs.sy;
 if(gs.type==='dragB'){const[gx,gy]=s2g(lx(e),ly(e),8),s=B[gs.b.t].s,nx=clamp(Math.round(gx-gs.ox),0,N-s),ny=clamp(Math.round(gy-gs.oy),0,N-s);if(nx!==gs.b.x||ny!==gs.b.y){gs.b.x=nx;gs.b.y=ny;gs.moved=true;sfx('tap')}return}
 if(gs.type==='tap'&&Math.hypot(dx,dy)>8){gs.type='pan';clearTimeout(gs.holdT)}
 if(gs.type==='pan'){cam.x=gs.cx-dx/cam.z;cam.y=gs.cy-dy/cam.z;clampCam()}});
function pEnd(e){const had=ptr.delete(e.pointerId);if(!gs||!had)return;clearTimeout(gs.holdT);
 if(gs.type==='pinch'){if(ptr.size===0)gs=null;return}
 if(gs.type==='dragB'){const b=gs.b;if(b!==ghost){if(!canPlace(b.t,b.x,b.y,b)){b.x=gs.x0;b.y=gs.y0;if(gs.moved){toast('そこには置けません','bad');sfx('err')}}else if(gs.moved){save();sfx('build')}}else if(!gs.moved&&performance.now()-gs.t<300){}
  if(!gs.moved&&b!==ghost)tapHome(lx(e),ly(e));gs=null;return}
 if(gs.type==='tap'){if(mode==='home')tapHome(lx(e),ly(e));else if(BT&&!BT.over){const[gx,gy]=s2g(lx(e),ly(e));deploy(gx,gy)}}
 if(BT)BT.hold=null;gs=null}
cv.addEventListener('pointerup',pEnd);cv.addEventListener('pointercancel',pEnd);
cv.addEventListener('wheel',e=>{e.preventDefault();const[wx,wy]=s2w(lx(e),ly(e));cam.z=clamp(cam.z*Math.exp(-e.deltaY*.0015),zMin,zMax);cam.x=wx-(lx(e)-W/2)/cam.z;cam.y=wy-(ly(e)-H/2)/cam.z;clampCam()},{passive:false});
function tapHome(sx,sy){if(ghost){const[gx,gy]=s2g(sx,sy),s=B[ghost.t].s;ghost.x=clamp(Math.round(gx-s/2),0,N-s);ghost.y=clamp(Math.round(gy-s/2),0,N-s);sfx('tap');return}
 const b=pickB(sx,sy,S.blds);if(b){selO=null;if(B[b.t].prod&&b.lv>0&&b.st>=1)collect(b);if(sel===b.id){select(null);return}select(b);sfx('tap')}else{const o=pickObs(sx,sy);select(null);if(o&&selO!==o){selO=o;showSelObs(o);sfx('tap')}else{selO=null}}}

/* ===== 描画 ===== */
function makeDeco(){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<260;i++){const gx=-9+r()*(N+18),gy=-9+r()*(N+18);if(gx>-1.2&&gx<N+1.2&&gy>-1.2&&gy<N+1.2)continue;deco.push({gx,gy,k:r(),bush:r()<.25})}}
const RUB={};
function render(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#2c5a20';ctx.fillRect(0,0,W,H);
 const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;ctx.setTransform(DPR*cam.z,0,0,DPR*cam.z,DPR*(W/2-cam.x*cam.z+sx),DPR*(H/2-cam.y*cam.z+sy));X=ctx;
 const E=14;poly([P(-E,-E),P(N+E,-E),P(N+E,N+E),P(-E,N+E)],grassPat||'#5aa83c');poly([P(-E,-E),P(N+E,-E),P(N+E,N+E),P(-E,N+E)],'rgba(15,45,5,.38)');
 poly([P(0,0),P(N,0),P(N,N),P(0,N)],grassPat||'#6cbd45');
 const bat=mode==='battle'&&BT;
 if(!bat){X.save();X.globalAlpha=.06;for(let j=0;j<N;j++)for(let i=(j%2);i<N;i+=2)poly([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],'#000');X.restore()}
 poly([P(0,0),P(N,0),P(N,N),P(0,N)],null,'rgba(255,255,210,.35)',2);
 if(ghost||moving||(gs&&gs.type==='dragB')){X.strokeStyle='rgba(255,255,255,.16)';X.lineWidth=1;X.beginPath();for(let i=0;i<=N;i++){X.moveTo(...P(i,0));X.lineTo(...P(i,N));X.moveTo(...P(0,i));X.lineTo(...P(N,i))}X.stroke()}
 if(bat&&!BT.over)drawZone();
 const list=[];
 for(const d of deco)list.push({k:d.gx+d.gy,f:()=>d.bush?bush(d.gx,d.gy,d.k):tree(d.gx,d.gy,d.k)});
 if(!bat)for(const o of S.obs)list.push({k:o.x+o.y+o.s,f:()=>{if(selO===o)selRing(o,false);drawObs(o,T)}});
 if(bat)drawZones();
 const blds=bat?BT.base:S.blds,wm=bat?(gx,gy)=>{const i=gy*N+gx;return gx>=0&&gy>=0&&gx<N&&gy<N&&BT.wm[i]>0}:homeWallAt;
 const army=[];if(!bat){for(const k of TRK)for(let i=0;i<(S.army[k]||0);i++)army.push(k)}let campIdx=0;const camps=S.blds.filter(b=>b.t==='camp'&&b.lv>0);
 const dragging=gs&&gs.type==='dragB'?gs.b:null;
 for(const b of blds){const s=B[b.t].s;let o={t:T,wm,ang:b.ang,recoil:b.recoil};
  if(B[b.t].prod)o.full=b.lv?b.st/B[b.t].store[b.lv]:0;if(B[b.t].capOf&&!bat)o.full=S[B[b.t].capOf]/capOf(B[b.t].capOf);if(B[b.t].capOf&&bat)o.full=.3+.7*(1-(b.gg+b.gm)/Math.max(1,b.lg+b.lm));
  if(b.t==='camp'&&!bat){const ci=camps.indexOf(b);if(ci>=0){const per=Math.ceil(army.length/camps.length);o.army=army.slice(ci*per,ci*per+per)}}
  if(b.t==='altar'&&!bat)o.hero=S.hero;if(isTrap(b)){if(bat&&(b.dead||(BT.side==='atk'&&!b.shown)))continue;if(bat&&b.fuse>0&&Math.sin(T*40)>0)continue}
  if(bat&&b.dead)o.rubble=1;const lift=(!bat&&sel===b.id)||b===dragging;
  list.push({k:b.x+b.y+s-(b.t==='wall'?.5:0),f:()=>{if(lift){selRing(b,dragging===b&&!canPlace(b.t,b.x,b.y,b));X.save();X.translate(0,-3-Math.abs(Math.sin(T*5))*2)}if(b.hit&&!b.dead){X.save();X.translate(rnd(-1.5,1.5),rnd(-1,1))}drawB(b,o);if(b.hit&&!b.dead)X.restore();if(lift)X.restore()}})}
 if(ghost){const ok=canPlace(ghost.t,ghost.x,ghost.y);list.push({k:999,f:()=>{selRing(ghost,!ok);X.save();X.globalAlpha=.82;drawB(ghost,{t:T,wm:homeWallAt,noScaf:1});X.restore()}})}
 if(bat){for(const u of BT.troops)list.push({k:u.gx+u.gy+(isAir(u)?100:0),f:()=>drawTroop(u)});if(BT.dh&&BT.dh.hp>0)list.push({k:BT.dh.gx+BT.dh.gy,f:()=>drawDH(BT.dh)});for(const tb of BT.tombs)list.push({k:tb.gx+tb.gy,f:()=>drawTomb(tb)})}
 list.sort((a,b)=>a.k-b.k);for(const it of list)it.f();
 if(!bat)homeOverlay();else battleOverlay();
 for(const p of parts){const[x,y]=P(p.gx,p.gy,p.z);X.globalAlpha=clamp(p.life/p.max,0,1)*(p.smoke?.5:1);X.fillStyle=p.col;X.beginPath();X.arc(x,y,p.sz,0,7);X.fill()}X.globalAlpha=1;
 X.textAlign='center';for(const f of floats){const[x,y]=P(f.gx,f.gy,f.z);X.globalAlpha=clamp(f.life,0,1);X.font='800 17px "Dela Gothic One",sans-serif';X.lineWidth=4;X.strokeStyle='#000';X.strokeText(f.txt,x,y);X.fillStyle=f.col;X.fillText(f.txt,x,y)}X.globalAlpha=1;
 ctx.setTransform(DPR,0,0,DPR,0,0);for(const f of flys){if(f.t<0)continue;const k=f.t/f.dur,e=k*k,x=f.x0+(f.x1-f.x0)*e,y=f.y0+(f.y1-f.y0)*e-Math.sin(Math.PI*k)*60;miniIcon(f.r,x,y,9)}}
function miniIcon(r,x,y,s){const im=IMG['i_'+(r==='gems'?'gem':r)];if(im&&im.complete&&im.naturalWidth){const w=s*2.6,h=w*im.naturalHeight/im.naturalWidth;X.drawImage(im,x-w/2,y-h/2,w,h);return}if(r==='gold'){X.fillStyle='#b86f00';X.beginPath();X.ellipse(x,y+2,s,s*.75,0,0,7);X.fill();X.fillStyle='#ffd23f';X.beginPath();X.ellipse(x,y,s,s*.75,0,0,7);X.fill();X.strokeStyle='#6b3d00';X.lineWidth=1.2;X.stroke()}
 else{X.fillStyle='#3fb4ff';X.beginPath();X.moveTo(x,y-s*1.2);X.quadraticCurveTo(x+s*.9,y,x+s*.8,y+s*.3);X.arc(x,y+s*.3,s*.8,0,Math.PI);X.quadraticCurveTo(x-s*.9,y,x,y-s*1.2);X.fill();X.strokeStyle='#0b3570';X.lineWidth=1.2;X.stroke()}}
function selRing(b,bad){const s=b.s||B[b.t].s,a=.55+.35*Math.sin(T*6);poly([P(b.x,b.y),P(b.x+s,b.y),P(b.x+s,b.y+s),P(b.x,b.y+s)],bad?`rgba(232,72,59,${a*.6})`:`rgba(120,255,90,${a*.35})`,bad?'#ff6a5a':'#fff',2.5);
 if(b===ghost||(gs&&gs.b===b)){const[x,y]=P(b.x+s/2,b.y+s/2);X.fillStyle='rgba(255,255,255,.9)';for(const[dx,dy]of[[1,.5],[-1,.5],[1,-.5],[-1,-.5]]){const ax=x+dx*(s*TW/2+14)*.62,ay=y+dy*(s*TH+14)*.62;X.beginPath();X.moveTo(ax+dx*10,ay+dy*10);X.lineTo(ax-dy*12,ay+dx*6);X.lineTo(ax+dy*12,ay-dx*6);X.closePath();X.fill()}}}
function homeOverlay(){X.textAlign='center';for(const b of S.blds){const d=B[b.t],s=d.s,[x,y]=P(b.x+s/2,b.y+s/2,htOf(b)+14);
 if(b.up){const tot=b.up-b.from,k=clamp(1-(b.up-now())/Math.max(1,tot),0,1);X.fillStyle='rgba(0,0,0,.6)';X.fillRect(x-36,y-2,72,12);X.fillStyle='#62d33f';X.fillRect(x-34,y,68*k,8);X.font='800 12px "M PLUS Rounded 1c",sans-serif';X.lineWidth=3;X.strokeStyle='#000';const tx=fmtTs(b.up-now());X.strokeText(tx,x,y-5);X.fillStyle='#fff';X.fillText(tx,x,y-5)}
 else if(d.prod&&b.lv>0&&b.st>=Math.max(10,d.store[b.lv]*.05)){const by=y-8+Math.sin(T*3+b.id)*3,full=b.st>=d.store[b.lv];X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x+1,by+3,16,16,0,0,7);X.fill();X.fillStyle=full?'#fff1b8':'#fff';X.strokeStyle='#333';X.lineWidth=2;X.beginPath();X.arc(x,by,15,0,7);X.fill();X.stroke();X.beginPath();X.moveTo(x-5,by+13);X.lineTo(x,by+20);X.lineTo(x+5,by+13);X.fill();miniIcon(d.prod,x,by+1,8)}}
 for(const b of S.blds)if(b.t==='barracks'&&S.queue.length&&!b.up){const[x,y]=P(b.x+1.5,b.y+1.5,62);X.save();X.translate(x,y);X.rotate(T*3);X.strokeStyle='#ffd23f';X.lineWidth=3;X.beginPath();X.arc(0,0,8,0,4.5);X.stroke();X.restore()}}
function drawZone(){const f=BT.forb,a=BT.flash>0?Math.min(1,BT.flash):0;if(!BT.started&&!a){X.fillStyle='rgba(255,255,255,.07)';for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(f[j*N+i])poly([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],X.fillStyle)}if(a>0){X.fillStyle=`rgba(255,40,30,${.28*a})`;for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(f[j*N+i])poly([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],X.fillStyle)}
 X.strokeStyle=a>0?`rgba(255,80,60,${.5+.5*a})`:BT.started?'rgba(255,255,255,.18)':'rgba(255,255,255,.5)';X.lineWidth=1.6;X.setLineDash([5,4]);X.beginPath();
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(!f[j*N+i])continue;if(i===0||!f[j*N+i-1]){X.moveTo(...P(i,j));X.lineTo(...P(i,j+1))}if(i===N-1||!f[j*N+i+1]){X.moveTo(...P(i+1,j));X.lineTo(...P(i+1,j+1))}if(j===0||!f[(j-1)*N+i]){X.moveTo(...P(i,j));X.lineTo(...P(i+1,j))}if(j===N-1||!f[(j+1)*N+i]){X.moveTo(...P(i,j+1));X.lineTo(...P(i+1,j+1))}}X.stroke();X.setLineDash([])}
function drawTroop(u){if(u.hp<=0)return;const d=u.k==='hero'?HERO:TR[u.k],[x,y]=P(u.gx,u.gy,0),walk=u.state==='walk',bob=walk?Math.abs(Math.sin(u.anim*(u.k==='golem'?6:11)))*(u.k==='golem'?2:4):0,h=d.h*(u.k==='golem'?1:1)*.95;
 const air=isAir(u)?44+Math.sin(u.anim*3+u.id)*5:0;X.fillStyle=air?'rgba(0,0,0,.18)':'rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y,h*(air?.2:.28),h*(air?.08:.11),0,0,7);X.fill();
 const lx=u.lunge*(u.flip?-1:1)*(FACE[u.k])*-5*0+0;const sq=1+(u.lunge>.6?.06:0);X.save();X.translate(x+(u.lunge?(u.flip===(FACE[u.k]<0)?1:-1)*u.lunge*4:0),y-bob-air);X.scale(1/sq,sq);
 if(u.boost)glow(0,-h*.45,h*.6,'rgba(200,90,255,.55)');if(u.k==='hero')drawHero(0,0,h,u.flip,1,T);else sprite(d.img,0,0,h,u.flip);if(u.hit&&u.k!=='hero'){X.globalCompositeOperation='lighter';X.globalAlpha=.5;sprite(d.img,0,0,h,u.flip,.5);X.globalCompositeOperation='source-over';X.globalAlpha=1}X.restore();
 if(u.k==='bomber'){const[fx,fy]=[x+(u.flip?-1:1)*h*.3,y-h*.62-bob];glow(fx,fy,8+Math.random()*4,'rgba(255,220,120,.9)')}
 if(u.hp<u.max||u.k==='hero')hpBar(x,y-h-8-air,u.k==='hero'?40:24,u.hp/u.max,u.k==='hero'?'#ffd23f':BT.side==='def'?'#e8483b':'#62d33f')}
function drawDH(h){const[x,y]=P(h.gx,h.gy,0),bob=h.state==='walk'?Math.abs(Math.sin(h.anim*10))*3:0;X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y,22,8,0,0,7);X.fill();X.save();X.translate(x+(h.lunge?(h.flip?1:-1)*h.lunge*4:0),y-bob);drawHero(0,0,HERO.h,h.flip,1,T);X.restore();hpBar(x,y-HERO.h-10,40,h.hp/h.max,'#ffd23f')}
function drawZones(){for(const z of BT.zones){const[x,y]=P(z.gx,z.gy),rx=z.r*TW*R2,ry=z.r*TH*R2,a=Math.min(1,z.t)*(.75+.25*Math.sin(T*6)),c=z.k==='heal'?'120,240,90':'200,90,255';X.fillStyle=`rgba(${c},${.18*a})`;X.strokeStyle=`rgba(${c},${.8*a})`;X.lineWidth=3;X.beginPath();X.ellipse(x,y,rx,ry,0,0,7);X.fill();X.stroke();
  for(let i=0;i<3;i++){const k=(T*.8+i/3)%1;X.strokeStyle=`rgba(${c},${.6*(1-k)*a})`;X.lineWidth=2;X.beginPath();X.ellipse(x,y,rx*k,ry*k,0,0,7);X.stroke()}if(Math.random()<.4)parts.push({gx:z.gx+rnd(-z.r,z.r)*.7,gy:z.gy+rnd(-z.r,z.r)*.7,z:2,vx:0,vy:0,vz:rnd(30,60),life:.8,max:.8,col:z.k==='heal'?'#b8ff9a':'#e2b0ff',sz:2.5})}}
function drawTomb(tb){const[x,y]=P(tb.gx,tb.gy);X.globalAlpha=Math.min(1,tb.life);X.fillStyle='#9aa0a6';X.strokeStyle='#444';X.lineWidth=1.2;X.beginPath();X.moveTo(x-6,y);X.lineTo(x-6,y-10);X.arc(x,y-10,6,Math.PI,0);X.lineTo(x+6,y);X.closePath();X.fill();X.stroke();X.strokeStyle='#555';X.beginPath();X.moveTo(x,y-14);X.lineTo(x,y-5);X.moveTo(x-3,y-11);X.lineTo(x+3,y-11);X.stroke();X.globalAlpha=1}
function battleOverlay(){for(const b of BT.bolts){const[x,y]=P(b.gx,b.gy,0);X.save();X.globalAlpha=Math.min(1,b.life*4);X.strokeStyle='#e8fbff';X.lineWidth=4;X.shadowColor='#7fd0ff';X.shadowBlur=14;X.beginPath();let cx=x+(b.seed-.5)*40,cy=y-420;X.moveTo(cx,cy);for(let i=1;i<=8;i++){cx=x+(i<8?(Math.sin(b.seed*50+i*7)*22):0);cy=y-420+i*52.5;X.lineTo(cx,cy)}X.stroke();X.restore();glow(x,y,50,'rgba(160,220,255,.9)')}
for(const b of BT.base){if(b.dead||b.hp>=b.max||isTrap(b))continue;const s=B[b.t].s,[x,y]=P(b.x+s/2,b.y+s/2,htOf(b)+8);hpBar(x,y,b.t==='wall'?20:44,b.hp/b.max)}
 for(const p of BT.proj){const[x,y]=P(p.x,p.y,p.z);
  if(p.ty==='arrow'){const[px,py]=P(p.px??p.sx,p.py??p.sy,p.pz??p.sz),a=Math.atan2(y-py,x-px);X.save();X.translate(x,y);X.rotate(a);X.strokeStyle='#5a3416';X.lineWidth=2;X.beginPath();X.moveTo(-12,0);X.lineTo(4,0);X.stroke();X.fillStyle='#ddd';X.beginPath();X.moveTo(7,0);X.lineTo(2,-3);X.lineTo(2,3);X.fill();X.fillStyle='#e8483b';X.fillRect(-13,-2,4,4);X.restore()}
  else if(p.ty==='magic'){glow(x,y,16,'rgba(190,120,255,.95)');X.fillStyle='#fff6a0';X.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2+T*8,r=i%2?3:7;X.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}X.fill()}
  else if(p.ty==='fire'){glow(x,y,18,'rgba(255,140,30,.9)');X.fillStyle='#fff1a0';X.beginPath();X.arc(x,y,5,0,7);X.fill()}
  else{const[gx,gy]=P(p.x,p.y,0);X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(gx,gy,6,3,0,0,7);X.fill();X.fillStyle='#1a1a1e';X.beginPath();X.arc(x,y,p.ty==='shell'?7:5,0,7);X.fill();X.fillStyle='rgba(255,255,255,.4)';X.beginPath();X.arc(x-2,y-2,2,0,7);X.fill();if(p.ty==='shell')glow(x,y,10,'rgba(255,120,40,.5)')}}}

/* ===== ループ ===== */
let tickAcc=0,uiAcc=0,saveAcc=0;
function loop(ts){const dt=Math.min(.05,Math.max(0,(ts-lastF)/1000));lastF=ts;T+=dt;
 tickAcc+=dt;if(tickAcc>.25){tickAcc=0;tick()}
 if(mode==='battle')updBattle(dt);updParts(dt);shake=Math.max(0,shake-dt*28);
 try{render()}catch(e){console.error(e)}
 uiAcc+=dt;if(uiAcc>.2){uiAcc=0;uiFrame()}saveAcc+=dt;if(saveAcc>3){saveAcc=0;save()}
 requestAnimationFrame(loop)}

/* ===== 起動 ===== */
function loadImgs(cb){const L=[['sword','a/sword.webp'],['archer','a/archer.webp'],['golem','a/golem.webp'],['bomber','a/bomber.webp'],['mage','a/mage.webp'],['witch','a/witch.webp'],['guide','a/guide.webp'],['grass','a/grass.webp'],['b_manawell','a/manawell.webp'],['b_goldvault','a/goldvault.webp'],['b_goldmine','a/goldmine.webp'],['b_hut','a/hut.webp'],['b_wall','a/wall.webp'],['b_rubble','a/rubble.webp'],['b_manatank','a/manatank.webp'],['b_camp','a/camp.webp'],['b_barracks','a/barracks.webp'],['b_archertower','a/archertower.webp'],['b_mortar','a/mortar.webp'],['b_hq1','a/hq1.webp'],['b_hq2','a/hq2.webp'],['b_goldvault2','a/goldvault2.webp'],['i_gold','a/i_gold.webp'],['i_mana','a/i_mana.webp'],['i_gem','a/i_gem.webp'],['o_rock','a/o_rock.webp'],['o_bush','a/o_bush.webp'],['o_stump','a/o_stump.webp'],['o_mush','a/o_mush.webp'],['b_barracks_n','a/barracks_n.webp'],['b_camp_n','a/camp_n.webp'],['b_goldmine_n','a/goldmine_n.webp'],['b_manawell_n','a/manawell_n.webp'],['b_goldvault_n','a/goldvault_n.webp'],['b_manatank_n','a/manatank_n.webp'],['b_hut_n','a/hut_n.webp'],['b_archertower_n','a/archertower_n.webp'],['b_mortar_n','a/mortar_n.webp'],['b_hq1_n','a/hq1_n.webp'],['b_hq2_n','a/hq2_n.webp'],['b_goldvault2_n','a/goldvault2_n.webp']];let n=0;const bar=document.getElementById('loadBar');
 for(const[k,src]of L){const im=new Image();im.onload=im.onerror=()=>{IMG[k]=im.naturalWidth?im:null;n++;bar.style.width=(n/L.length*100)+'%';if(n===L.length)cb()};im.src=src}}
function boot(){S=load();resize();makeDeco();tick();
 loadImgs(()=>{if(IMG.grass){grassPat=ctx.createPattern(IMG.grass,'repeat');try{grassPat.setTransform(new DOMMatrix().scale(.62))}catch(e){}}
  initUI();lookAt(15,15,fitZ()*2);showHomeHUD();updateHUD();const ld=document.getElementById('load');ld.style.transition='opacity .4s';ld.style.opacity=0;setTimeout(()=>ld.remove(),450);
  initDaily();initPass();initStoryUI();const bootFlow=()=>{checkRaid();if(!S.hello){S.hello=1;setTimeout(()=>guideSay('はじめまして、王さま！看板娘のミアです。<br>建物をタップすると強化できますよ。兵がそろったら左下の「攻撃」へ！',10000),700)}else if(!S.pendingRaid&&!document.querySelector('#mod.on,#mod[style*="flex"]')){if(dlyCan())setTimeout(()=>openDaily(()=>setTimeout(guideHello,300)),700);else setTimeout(guideHello,900)}};if(!stSeen().seen.ch0){const first=!S.hello;setTimeout(()=>playStory('ch0',()=>{if(first){S.hello=1;save();checkRaid()}else bootFlow()}),400)}else bootFlow();requestAnimationFrame(loop);cloudInit(()=>{tick();select(null);endPlace();if(mode==='home'){updateHUD()}toast('クラウドのセーブを読みこみました','ok')})})}
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else{tick();checkRaid()}});
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden&&CL.ready){CL.t=0;cloudSave(JSON.stringify(S),true)}});
boot();
