'use strict';
/* ===== キングダムレイド v2 仲間（nakama.js）12/21〜 =====
   仲間募集（ガチャ）・限界突破・きずな・仲間図鑑。village.js の後に読む。
   セーブ：S.gems / S.own / S.lb{id:0-4} / S.bond{id:pt} / S.pity / S.pulls / S.firstClr{stage:1}
   仲間になる道は2つ：①戦い・村の条件（village.js の JOIN）②仲間募集。どちらでも同じ子が来る。 */
const NK={COST1:30,COST10:300,RATE:{SSR:3,SR:17,R:80},PITY:80,LBMAX:4,BONDLV:[0,2,5,9,14,20],data:null};
fetch('chars.json').then(r=>r.json()).then(d=>{NK.data={};(d.characters||[]).forEach(c=>NK.data[c.id]=c)}).catch(()=>{});
function nkH(){return typeof Battle!=='undefined'?Battle.HEROES:{}}
function bondLv(id){const p=(S.bond||{})[id]||0;let l=0;NK.BONDLV.forEach((t,i)=>{if(p>=t)l=i});return l}
function bondNext(id){const l=bondLv(id);return l>=5?null:NK.BONDLV[l+1]-((S.bond||{})[id]||0)}
// 戦闘に渡す強さの倍率：限界突破1段+5%、きずな1Lv+2%
function nkMul(){const o={};for(const id of S.own||[]){o[id]=1+.05*((S.lb||{})[id]||0)+.02*bondLv(id)}return o}
const NK_RC={SSR:'#d6a012',SR:'#9a5ad0',R:'#3a8ad0'};
function rarTag(r){return`<span style="background:${NK_RC[r]};color:#fff;border-radius:6px;padding:0 6px;font-size:11px;font-weight:800">${r}</span>`}

/* ---------- 勝ったとき（village.js から呼ぶ） ---------- */
function nakamaWin(r,party,stage){S.bond=S.bond||{};S.firstClr=S.firstClr||{};let gem=10+(stage==='raid'?10:0),first=0;
 if(!S.firstClr[stage]){S.firstClr[stage]=1;gem+=50;first=1}
 S.gems=(S.gems||0)+gem;const ups=[];
 for(const id of party){const b=bondLv(id);S.bond[id]=(S.bond[id]||0)+(stage==='raid'?2:1);if(bondLv(id)>b)ups.push(id)}
 save();if(typeof hud==='function')hud();
 setTimeout(()=>toast(`💎${gem}${first?'（はじめて勝った おまけ+50）':''}`,'ok'),700);
 if(ups.length)setTimeout(()=>{const H=nkH();toast(ups.map(id=>`${H[id].name}とのきずな Lv${bondLv(id)}！ 図鑑で新しいお話が見られる`).join('　'),'ok')},2300)}

/* ---------- 仲間募集 ---------- */
function pull1(floorSR){const x=Math.random()*100;let r=x<NK.RATE.SSR?'SSR':x<NK.RATE.SSR+NK.RATE.SR?'SR':'R';if(floorSR&&r==='R')r='SR';
 const ids=Object.keys(nkH()).filter(id=>nkH()[id].rar===r);return ids[Math.floor(Math.random()*ids.length)]}
function grant(id){S.own=S.own||[];S.lb=S.lb||{};if(!S.own.includes(id)){S.own.push(id);return'new'}
 if((S.lb[id]||0)<NK.LBMAX){S.lb[id]=(S.lb[id]||0)+1;return'lb'+S.lb[id]}S.gems+=10;return'gem'}
function doPull(n){const cost=n===10?NK.COST10:NK.COST1;if((S.gems||0)<cost){toast('💎が足りません。戦って勝つともらえます','bad');return}
 S.gems-=cost;S.pity=S.pity||0;S.pulls=(S.pulls||0)+n;const res=[];
 for(let i=0;i<n;i++){const id=pull1(n===10&&i===9&&!res.some(x=>nkH()[x.id].rar!=='R'));S.pity++;res.push({id,kind:grant(id)})}
 if(res.some(x=>nkH()[x.id].rar==='SSR'))S.pity=0;save();if(typeof hud==='function')hud();sfx('ok');showPull(res)}
function showPull(res){const H=nkH();const best=res.some(x=>H[x.id].rar==='SSR')?'SSR':res.some(x=>H[x.id].rar==='SR')?'SR':'R';
 openModal(best==='SSR'?'🌟 すごい人が来た！':'仲間募集の結果',`<div class="qb">${res.map(x=>{const h=H[x.id];const k=x.kind==='new'?'<b style="color:#c72d1c">NEW！</b>':x.kind.startsWith('lb')?`限界突破 ${x.kind.slice(2)}段`:'💎+10';
  return`<div class="chrow" style="flex:1 1 150px;margin:0;border-color:${NK_RC[h.rar]};border-width:3px">${rarTag(h.rar)} <b>${h.name}</b><br><small>${h.role}・${elN(h.el)}　${k}</small></div>`}).join('')}</div>
 ${res.some(x=>x.kind==='new')?`<p class="note">${res.filter(x=>x.kind==='new').map(x=>{const c=NK.data&&NK.data[x.id];return c?`${H[x.id].name}「${c.lines.home}」`:''}).join('<br>')}</p>`:''}
 <div class="qb"><button class="btn" id="gAgain">もう一度</button><button class="btn y" id="gParty">パーティを組む</button></div>`);
 $('gAgain').onclick=()=>openGacha();$('gParty').onclick=()=>{closeModal();openParty()}}
function openGacha(){const H=nkH(),ids=Object.keys(H);const left=NK.PITY-(S.pity||0);
 const by=r=>ids.filter(id=>H[id].rar===r);
 openModal('🌟 仲間募集',`<div class="note">💎 <b>${S.gems||0}</b>　　1回 💎${NK.COST1}／10回 💎${NK.COST10}（10回は SR 以上が1人かならず来る）<br>
 同じ子が来たら<b>限界突破</b>（1段ごとに攻撃・HP+5%、4段まで）。4段のあとは💎10が戻る。<br>
 SSR が出ないまま ${NK.PITY} 回で、<b>好きな SSR を1人選べる</b>（あと <b>${Math.max(0,left)}</b> 回）。<br>
 戦いや村の条件でも仲間になる（募集しなくても全員そろう）。💎は勝つたびにもらえる。</div>
 <div class="qb"><button class="btn" id="g1">1回 💎${NK.COST1}</button><button class="btn y" id="g10">10回 💎${NK.COST10}</button>${left<=0?'<button class="btn r" id="gPick">🌟 SSRを選ぶ</button>':''}</div>
 <details style="margin-top:8px"><summary>出る確率（1回あたり）</summary><p class="note">${['SSR','SR','R'].map(r=>`${rarTag(r)} ${NK.RATE[r]}%：${by(r).map(id=>`${H[id].name}（${(NK.RATE[r]/by(r).length).toFixed(2)}%）`).join('、')}`).join('<br>')}</p></details>`);
 $('g1').onclick=()=>doPull(1);$('g10').onclick=()=>doPull(10);
 const pk=$('gPick');if(pk)pk.onclick=()=>{openModal('🌟 SSRを1人選ぶ',`<div class="qb">${by('SSR').map(id=>`<button class="btn y" data-pk="${id}">${H[id].name}<br><small>${H[id].role}・${elN(H[id].el)}</small></button>`).join('')}</div>`);
  $('mB').querySelectorAll('[data-pk]').forEach(e=>e.onclick=()=>{const id=e.dataset.pk;const k=grant(id);S.pity=0;save();hud();sfx('ok');showPull([{id,kind:k}])})}}

/* ---------- 仲間図鑑 ---------- */
function openZukan(){const H=nkH(),ids=Object.keys(H),own=S.own||[];
 openModal('📘 仲間図鑑',`<div class="note">きずなは、パーティに入れて勝つと深まる（迎撃戦は2倍）。きずなが上がると、その子の「ひとりの物語」が1話ずつ読める。きずな1Lvごとに攻撃・HP+2%。</div>
 <div class="qb">${ids.map(id=>{const h=H[id];if(!own.includes(id))return`<button class="btn dis" data-zl="${id}">？？？<br><small>${rarTag(h.rar)}</small></button>`;
  const lb=(S.lb||{})[id]||0;return`<button class="btn" data-z="${id}">${h.name} ${rarTag(h.rar)}<br><small>きずな Lv${bondLv(id)}${lb?`　突破${lb}`:''}</small></button>`}).join('')}</div>
 <div class="qb"><button class="btn y" id="zG">🌟 仲間募集</button></div>`);
 $('mB').querySelectorAll('[data-z]').forEach(e=>e.onclick=()=>openChar(e.dataset.z));
 $('mB').querySelectorAll('[data-zl]').forEach(e=>e.onclick=()=>{const j=typeof JOIN!=='undefined'&&JOIN[e.dataset.zl];toast(j?`条件：${j.why}（仲間募集でも来る）`:'仲間募集で会えるかも','bad')});
 $('zG').onclick=openGacha}
function openChar(id){const H=nkH(),h=H[id],c=NK.data&&NK.data[id],bl=bondLv(id),nx=bondNext(id),lb=(S.lb||{})[id]||0,esc=s=>String(s||'').replace(/</g,'&lt;');
 if(!c){toast('読みこみ中…もう一度タップしてね','bad');return}
 const pair=H[h.pair];
 openModal(`${esc(c.name)} ${rarTag(h.rar)}`,`<div class="note"><b>${esc(c.catch)}</b><br>${h.role}・${elN(h.el)}属性　${c.age}歳　誕生日 ${esc(c.birthday)}　相棒：${pair?pair.name:'-'}<br>
 きずな Lv${bl}${nx?`（あと${nx}勝で次）`:'（最大）'}　限界突破 ${'◆'.repeat(lb)}${'◇'.repeat(NK.LBMAX-lb)}　強さ ×${nkMul()[id].toFixed(2)}</div>
 <div class="chrow">「${esc(c.lines.home)}」</div>
 ${typeof SSK!=='undefined'&&SSK[id]?`<div class="chrow"><b>🕶 潜入の得意</b>：${SSK[id][1]}${typeof SKILLS_DESC!=='undefined'?'':''}</div>`:''}
 <div class="chrow"><b>人となり</b>：${esc(c.personality.visible)}${bl>=3?`<br><b>本当は</b>：${esc(c.personality.hidden)}`:'<br><small>🔒 きずな Lv3 で、この子の本当の顔がわかる</small>'}</div>
 <div class="chrow"><b>好き</b>：${esc(c.likes)}　<b>苦手</b>：${esc(c.dislikes)}<br><b>口ぐせ</b>：${c.phrases.map(p=>'「'+esc(p)+'」').join('')}${bl>=5?`<br><b>夢</b>：${esc(c.dream)}`:''}</div>
 <div class="chrow"><b>ひとりの物語</b><br>${c.story.map((s,i)=>i<bl?`第${i+1}話　${esc(s)}${typeof bondScene==='function'?` <button class="btn y" style="padding:2px 8px;font-size:12px" data-bs="${i+1}">▶ 見る${(S.bseen||{})['b_'+id+'_'+(i+1)]?'':' 🆕'}</button>`:''}`:`<span style="opacity:.6">第${i+1}話　🔒 きずな Lv${i+1}</span>`).join('<br>')}</div>
 <div class="chrow"><b>スキル</b>：${h.sk.map(s=>`${s.n}（${s.d}）`).join('／')}<br><b>必殺技</b>：${h.ou.n}「${esc(h.ou.line)}」</div>
 <div class="qb"><button class="btn" id="cBack">図鑑へ</button></div>`);
 $('mB').querySelectorAll('[data-bs]').forEach(e=>e.onclick=()=>{closeModal();bondScene(id,+e.dataset.bs,()=>openChar(id))});
 $('cBack').onclick=openZukan}
