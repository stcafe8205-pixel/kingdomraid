'use strict';
/* ===== 画面（ボタン・パネル） ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RN={gold:'ゴールド',mana:'マナ',gem:'竜晶石'};
function toast(msg,cls=''){const t=$('toast');const d=document.createElement('div');d.className='ts t '+cls;d.innerHTML=msg;t.appendChild(d);while(t.children.length>3)t.firstChild.remove();setTimeout(()=>{d.style.transition='opacity .3s';d.style.opacity=0;setTimeout(()=>d.remove(),300)},2200)}
let modalClose=null;
function openModal(title,body,onClose,wide){const m=$('mod');m.innerHTML=`<div class="pn"${wide?'':''}><h2>${title}</h2><button class="x" id="mX" aria-label="閉じる">✕</button><div class="pb" id="mB">${body}</div></div>`;m.style.display='flex';modalClose=onClose||null;$('mX').onclick=closeModal;m.onpointerdown=e=>{if(e.target===m)closeModal()}}
function closeModal(){const m=$('mod');if(m.style.display==='none')return;m.style.display='none';m.innerHTML='';const f=modalClose;modalClose=null;if(f)f()}
function confirmBox(html,gems,yes){const prev=$('mod').style.display==='flex'?$('mod').innerHTML:null;
 const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)';
 box.innerHTML=`<div class="pn" style="width:min(440px,92vw)"><h2>確認</h2><div class="pb" style="text-align:center;font-size:16px;line-height:1.7">${html}<div style="display:flex;gap:10px;justify-content:center;margin-top:14px"><button class="btn r" data-n>やめる</button><button class="btn p" data-y>${gems!=null?IC.gem+' '+fmt(gems):'OK'}</button></div></div></div>`;
 document.body.appendChild(box);box.querySelector('[data-n]').onclick=()=>box.remove();box.querySelector('[data-y]').onclick=()=>{if(gems!=null&&!hasGem(gems))return;box.remove();yes()};sfx('tap')}
function fade(mid){let f=$('fade');if(!f){f=document.createElement('div');f.id='fade';f.style.cssText='position:fixed;inset:0;z-index:50;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(circle at 30% 40%,#fff 0 18%,transparent 19%),radial-gradient(circle at 70% 60%,#f2f2f2 0 22%,transparent 23%),radial-gradient(circle at 50% 50%,#e9edf2,#cfd8e2)';document.body.appendChild(f)}
 f.style.pointerEvents='auto';f.style.opacity=1;setTimeout(()=>{mid();setTimeout(()=>{f.style.opacity=0;f.style.pointerEvents='none'},80)},380)}

/* --- ホームのHUD --- */
function initUI(){$('guide').onclick=guideHide;$('icTrophy').innerHTML=IC.trophy;document.querySelector('#gold .ic').innerHTML=IC.gold;document.querySelector('#mana .ic').innerHTML=IC.mana;document.querySelector('#gems .ic').innerHTML=IC.gem;
 $('btnAttack').innerHTML=IC.sword+'攻撃';$('btnArmy').innerHTML=IC.helm+'兵';$('btnShop').innerHTML=IC.shop+'ショップ';$('btnGem').innerHTML=IC.gem+'竜晶石';$('btnSet').innerHTML=IC.gear;
 $('btnAttack').onclick=()=>{sfx('tap');goBattle()};$('btnArmy').onclick=()=>{sfx('tap');openTrain()};$('btnShop').onclick=()=>{sfx('tap');openShop('res')};$('btnGem').onclick=$('gemPlus').onclick=()=>{sfx('tap');openShop('gem')};$('btnSet').onclick=()=>{sfx('tap');openSettings()};
 $('plYes').onclick=()=>confirmPlace();$('plNo').onclick=()=>{endPlace();sfx('tap')};
 $('btnMis').innerHTML=IC.scroll+'<span id="misBadge" class="badge t">0</span>';$('btnLog').innerHTML=IC.shield;$('btnMis').onclick=()=>{sfx('tap');openMissions()};$('btnLog').onclick=()=>{sfx('tap');openLog()};
 $('btnEnd').onclick=()=>{sfx('tap');if(!BT)return;if(BT.side==='def'){if(!BT.over)skipDefense();return}if(!BT.started){goHome();return}confirmBox('攻撃を終了しますか？<br>ここまでの結果で終わります。',null,()=>endBattle())};
 $('btnNext').onclick=()=>{sfx('tap');nextBase()};
 document.addEventListener('pointerdown',()=>ac(),{once:true})}
function updateHUD(){if(!S)return;$('lvbadge').textContent=hqLv();$('trophy').textContent=fmt(S.trophies);
 for(const r of['gold','mana']){const c=capOf(r),el=$(r);el.querySelector('.v').textContent=fmt(S[r]);el.querySelector('.cap').textContent='最大 '+fmt(c);el.querySelector('i').style.width=clamp(S[r]/c*100,0,100)+'%'}
 $('builders').innerHTML=IC.hammer+` 職人 ${builders()-busyN()}/${builders()}`}
function showHomeHUD(){$('home').style.display='';$('bh').style.display='none';hideSel();$('place').style.display='none'}
function showPlace(on){$('place').style.display=on?'flex':'none';$('home').querySelectorAll('#bl,#br').forEach(e=>e.style.display=on?'none':'');if(on)hideSel()}

/* --- 選んだ建物のボタン --- */
function showSel(b){const d=B[b.t],el=$('sel');$('bl').style.display='none';$('br').style.display='none';
 $('selName').innerHTML=esc(d.n)+(b.lv?` <span style="font-size:15px">Lv${b.lv}</span>`:' <span style="font-size:15px">建設中</span>');
 const bt=[];bt.push(`<button class="ab" data-a="info">${IC.info}情報</button>`);
 if(b.up){const g=gemT(b.up-now());bt.push(`<button class="ab p" data-a="fin">${IC.clock}今すぐ完了<span class="c">${IC.gem}<b data-gem>${g}</b></span></button>`)}
 else if(b.t!=='hut'&&!(d.max===1)){const nl=b.lv+1,mx=maxLvOf(b.t);if(b.lv<5){const can=nl<=mx;bt.push(`<button class="ab g${can?'':' dis'}" data-a="up">${IC.up}${can?'レベルアップ':'本陣Lv'+nl+'が必要'}${can?`<span class="c">${IC[d.res]}${fmt(d.cost[nl])}</span>`:''}</button>`)}}
 if(d.prod&&b.lv>0)bt.push(`<button class="ab" data-a="col">${IC[d.prod]}回収<span class="c">${fmt(Math.floor(b.st))}</span></button>`);
 if(b.t==='barracks'||b.t==='camp')bt.push(`<button class="ab" data-a="train">${IC.train}兵の訓練</button>`);
 if(b.t==='spellhouse'&&b.lv>0)bt.push(`<button class="ab" data-a="spell">${IC.sp_rage}呪文を作る</button>`);
 if(b.t==='lab'&&b.lv>0)bt.push(`<button class="ab g" data-a="lab">${IC.flask}研究</button>`);
 if(b.t==='altar'&&b.lv>0&&S.hero)bt.push(`<button class="ab g" data-a="hero">${IC.crown}剣王ガルド</button>`);
 bt.push(`<button class="ab" data-a="move">${IC.move}動かす</button>`);
 $('selBtns').innerHTML=bt.join('');el.style.display='flex';
 $('selBtns').onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;sfx('tap');const k=a.dataset.a;
  if(k==='info')openInfoB(b,false);if(k==='up'){if(a.classList.contains('dis')){toast(`本陣をLv${b.lv+1}にすると強化できます`,'bad');return}openInfoB(b,true)}
  if(k==='fin'){const g=gemT(b.up-now());confirmBox(`竜晶石 <b>${g}</b> 個で今すぐ完了しますか？`,g,()=>finishNow(b))}
  if(k==='col'){collect(b);showSel(b)}if(k==='train')openTrain('troop');if(k==='spell')openTrain('spell');if(k==='lab')openLab();if(k==='hero')openHero();if(k==='move')toast('建物を押したまま動かすと移動できます')}}
function showSelObs(o){const d=OBS[o.t];$('bl').style.display='none';$('br').style.display='none';$('selName').textContent=d.n;
 $('selBtns').innerHTML=`<button class="ab g" data-a="cut">${IC.hammer}撤去する<span class="c">${IC[d.res]}${fmt(d.cost)}</span></button>`;$('sel').style.display='flex';
 $('selBtns').onclick=e=>{if(e.target.closest('[data-a]')){sfx('tap');removeObs(o)}}}
function hideSel(){$('sel').style.display='none';if(!ghost){$('bl').style.display='';$('br').style.display=''}}

/* --- 建物の情報・レベルアップ --- */
function statRows(t,lv,nx){const d=B[t],r=[];const v=(a)=>a&&a[lv]!=null?a[lv]:null,w=(a)=>nx&&a&&a[lv+1]!=null?a[lv+1]:null;
 const row=(ic,label,cur,nxt,unit='')=>{r.push(`<div class="r">${ic}<span>${label}</span><span><b>${cur}${unit}</b>${nxt!=null&&nxt!==cur?` <span class="nx">→ ${nxt}${unit}</span>`:''}</span></div>`)};
 row(IC.up,'体力',fmt(v(d.hp)||0),w(d.hp)!=null?fmt(w(d.hp)):null);
 if(d.prod){row(IC[d.prod],'1時間の生産量',fmt(v(d.rate)*3600),w(d.rate)!=null?fmt(w(d.rate)*3600):null);row(IC[d.prod],'ためられる量',fmt(v(d.store)),w(d.store)!=null?fmt(w(d.store)):null)}
 if(d.capOf)row(IC[d.capOf],'保管できる量',fmt(v(d.cap)),w(d.cap)!=null?fmt(w(d.cap)):null);
 if(t==='hq'){row(IC.gold,'保管できる量',fmt(v(d.cap)),w(d.cap)!=null?fmt(w(d.cap)):null)}
 if(t==='camp')row(IC.helm,'兵を置ける数',v(d.space),w(d.space));
 if(d.def){row(IC.sword,d.shot==='shell'?'1発のダメージ':'毎秒ダメージ',d.shot==='shell'?v(d.dmg):Math.round(v(d.dmg)/d.rate),w(d.dmg)!=null?(d.shot==='shell'?w(d.dmg):Math.round(w(d.dmg)/d.rate)):null);row(IC.info,'射程',(d.min?d.min+'〜':'')+d.range+'マス');row(IC.info,'攻撃対象',d.tgt+'・'+d.kind)}
 if(t==='barracks'){const k=TRK.find(q=>TR[q].unlock===lv+1);if(nx&&k)row(IC.helm,'次に解放',TR[k].n)}
 return r.join('')}
function openInfoB(b,up){const d=B[b.t],lv=Math.max(1,b.lv),nl=b.lv+1;const c=thumb(b.t,up?nl:lv,170,150);
 let foot='';if(up){foot=`<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px"><span class="cap">${IC.clock} ${d.time[nl]?fmtT(d.time[nl]):'すぐ完了'}</span><button class="btn" id="doUp">${IC[d.res]} ${fmt(d.cost[nl])} でレベルアップ</button></div>`}
 else if(b.t==='hq'||b.lv<maxLvOf(b.t)){}
 openModal(`${esc(d.n)}（${up?'Lv'+b.lv+' → Lv'+nl:'Lv'+lv}）`,`<div class="info"><div class="pic" id="ip"></div><div><div class="st">${statRows(b.t,lv,up)}</div><p class="desc">${esc(d.d)}</p>${b.t==='hq'&&up?`<p class="desc"><b>本陣Lv${nl}で増えるもの：</b>${hqUnlocks(nl)}</p>`:''}${foot}</div></div>`);
 $('ip').appendChild(c);if(up)$('doUp').onclick=()=>startUpgrade(b)}
function hqUnlocks(L){const r=[];for(const t in LIM){const a=LIM[t][L]-LIM[t][L-1];if(a>0)r.push(`${B[t].n}＋${a}`)}r.push('全施設の最大レベル '+L);return r.join('、')}

/* --- ショップ --- */
let shopTab='res';
function openShop(tab){shopTab=tab||shopTab;const tabs=[['gem','竜晶石'],['res','資源'],['army','軍'],['def','防衛']];
 openModal('ショップ',`<div class="tabs" style="padding:0 0 0">${tabs.map(([k,n])=>`<button class="tab${k===shopTab?' on':''}" data-t="${k}">${n}</button>`).join('')}</div><div id="shopBody" style="background:#fff7e3;border:2px solid var(--panb);border-radius:0 12px 12px 12px;padding:10px"></div>`);
 $('mB').querySelector('.tabs').onclick=e=>{const t=e.target.closest('[data-t]');if(!t)return;sfx('tap');shopTab=t.dataset.t;openShop(shopTab)};
 if(shopTab==='gem'){renderGemShop();return}
 const L=hqLv(),items=Object.keys(B).filter(t=>B[t].cat===shopTab&&t!=='hq');const body=$('shopBody');body.innerHTML=`<div class="row" id="shopRow"></div><div class="note">本陣のレベルを上げると、建てられる数が増えます（今は本陣Lv${L}）。</div>`;
 const row=$('shopRow');for(const t of items){const d=B[t],n=countOf(t),lim=LIM[t][L],nextL=[1,2,3,4,5].find(l=>LIM[t][l]>n);const hut=t==='hut',cost=hut?(HUT_GEM[n+1]||2000):d.cost[1],res=hut?'gem':d.res,can=n<lim,af=res==='gem'||S[res]>=cost;
  const el=document.createElement('div');el.className='card'+(can?'':' lock');el.innerHTML=`<div class="nm">${esc(d.n)}</div><div class="sm">建てた数 ${n}/${lim}${!hut&&d.time&&d.time[1]?' ・ '+IC.clock+fmtT(d.time[1]):''}</div><div class="cost${af?'':' no'}">${IC[res]} ${fmt(cost)}</div>${can?'':`<div class="lockt">${nextL?'本陣Lv'+nextL+'で増える':'これ以上建てられません'}</div>`}`;
  el.insertBefore(thumb(t,1),el.firstChild);el.onclick=()=>{if(!can){toast(nextL?`本陣をLv${nextL}にすると建てられます`:'これ以上建てられません','bad');sfx('err');return}startPlace(t)};row.appendChild(el)}}
function renderGemShop(){const body=$('shopBody'),yen=Math.round(S.gemSpent*YEN_PER_GEM);
 body.innerHTML=`<div class="stat"><span>持っている竜晶石 <b>${S.dev?'∞':fmt(S.gems)}</b></span><span>使った数 <b>${fmt(S.gemSpent)}</b> 個（約 <b>¥${fmt(yen)}</b> 相当）</span><span>想定の課金額 <b>¥${fmt(S.yen)}</b></span><span>広告視聴 <b>${S.ads}</b> 回</span></div>
 <div class="gems" id="packs"></div>
 <h3 style="margin:14px 0 6px">資源を竜晶石で買う</h3><div class="gems" id="resBuy"></div>
 <div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn y" id="watchAd">${IC.ad} 広告を見て竜晶石を5個もらう</button><span class="note">今日あと <b>${adLeft()}</b> 回</span><span class="note">値段は想定です。実際のお金は動きません。</span></div>`;
 $('packs').innerHTML=PACKS.map((p,i)=>`<div class="gp" data-p="${i}">${p.tag?`<span class="tag">${p.tag}</span>`:'<span class="tag" style="visibility:hidden">-</span>'}${gemPile(i)}<div class="n">${fmt(p.n)} 個</div><div class="yen">¥${fmt(p.y)}</div></div>`).join('');
 const rb=[];for(const r of['gold','mana']){const c=capOf(r);for(const[lab,f]of[['10%',.1],['50%',.5],['満タン',1]]){const amt=Math.max(0,Math.floor(f===1?c-S[r]:c*f));const ok=amt>0&&S[r]+amt<=c;rb.push(`<div class="gp" data-r="${r}" data-a="${amt}" style="${ok?'':'opacity:.5'}">${IC[r].replace('class="i"','class="i" style="width:44px;height:44px"')}<div class="n" style="color:#3a2512">${RN[r]} ${lab}</div><div style="font-size:13px">+${fmt(amt)}</div><div class="yen" style="background:linear-gradient(#ff9aae,#d93a5a)">${IC.gem} ${gemR(amt)}</div></div>`)}}
 $('resBuy').innerHTML=rb.join('');
 $('packs').onclick=e=>{const p=e.target.closest('[data-p]');if(!p)return;buyGem(PACKS[+p.dataset.p],renderGemShop)};
 $('resBuy').onclick=e=>{const p=e.target.closest('[data-r]');if(!p)return;const r=p.dataset.r,a=+p.dataset.a;if(a<=0||S[r]+a>capOf(r)){toast('もういっぱいです','bad');return}const g=gemR(a);confirmBox(`竜晶石 <b>${g}</b> 個で ${RN[r]} を ${fmt(a)} 買いますか？`,g,()=>{spendGem(g);gain(r,a);sfx('coin');updateHUD();save();renderGemShop()})};
 $('watchAd').onclick=()=>playAd(5)}
function gemPile(i){const n=Math.min(6,i+1);let s='<svg viewBox="0 0 120 64" style="width:120px;height:64px">';for(let k=0;k<n;k++){const x=60+(k-(n-1)/2)*15,y=34-(k%2)*10;s+=`<g transform="translate(${x-19} ${y-22}) scale(1.2)">${IC.gem.replace(/^<svg[^>]*>/,'').replace('</svg>','')}</g>`}return s+'</svg>'}
/* ===== 広告と購入の差し込み口（アプリ版ではここを AdMob / ストア課金に差し替える） ===== */
const AD_MAX=8;
function adDay(){if(!S.adDay||S.adDay.d!==dToday())S.adDay={d:dToday(),n:0};return S.adDay}
function adLeft(){return Math.max(0,AD_MAX-adDay().n)}
function adShow(onDone){if(adLeft()<=0){toast('今日の広告はここまで。また明日！','bad');sfx('err');return false}
 if(window.KR_NATIVE&&KR_NATIVE.showRewardAd){KR_NATIVE.showRewardAd(ok=>{if(ok){adDay().n++;S.ads++;onDone();save()}});return true}
 const a=$('ad');a.style.display='flex';let c=3;$('adCd').textContent=`あと ${c} 秒（試作なので3秒）`;sfx('tap');const iv=setInterval(()=>{c--;if(c>0){$('adCd').textContent=`あと ${c} 秒（試作なので3秒）`;return}clearInterval(iv);a.style.display='none';adDay().n++;S.ads++;onDone();save()},1000);return true}
function buyGem(pk,onDone){if(window.KR_NATIVE&&KR_NATIVE.buy){KR_NATIVE.buy(pk.id||('gems_'+pk.n),ok=>{if(ok){S.yen+=pk.y;gainGem(pk.n);save();onDone&&onDone()}});return}
 confirmBox(`竜晶石 ${fmt(pk.n)} 個を <b>¥${fmt(pk.y)}</b> で購入しますか？<br><span style="font-size:12px">（想定の購入画面です。実際のお金は動きません）</span>`,null,()=>{S.yen+=pk.y;gainGem(pk.n);sfx('gem');toast(`竜晶石 ${fmt(pk.n)} 個を購入しました（想定）`,'ok');save();onDone&&onDone()})}
function playAd(n){adShow(()=>{gainGem(n);sfx('gem');toast(`広告を見て竜晶石を ${n} 個もらいました`,'ok');if($('shopBody'))renderGemShop()})}

/* --- 兵の訓練 --- */
let trainTab='troop';
function openTrain(tab){trainTab=tab||trainTab;if(trainTab==='spell'&&!spellCap()){trainTab='troop'}
 const tabs=`<div class="tabs" style="padding:0 0 6px"><button class="tab${trainTab==='troop'?' on':''}" data-t="troop">兵</button><button class="tab${trainTab==='spell'?' on':''}" data-t="spell">呪文${spellCap()?'':'（呪文工房が必要）'}</button></div>`;
 openModal(trainTab==='troop'?'兵の訓練':'呪文づくり',tabs+`<div class="armyrow"><span class="cap" id="tCap"></span><span id="tLeft" class="cap" style="font-size:15px"></span><button class="btn p" id="tFin" style="display:none"></button></div>
 <div class="q" id="tQ"></div><div class="note" style="margin:4px 0 6px">作っている途中のものをタップすると取り消せます（マナは戻ります）</div><div class="row" id="tRow"></div><div class="q" id="tArmy" style="min-height:0"></div>`);
 $('mB').querySelector('.tabs').onclick=e=>{const t=e.target.closest('[data-t]');if(!t)return;if(t.dataset.t==='spell'&&!spellCap()){toast('呪文工房を建てると呪文が作れます','bad');sfx('err');return}sfx('tap');openTrain(t.dataset.t)};
 const row=$('tRow');
 if(trainTab==='troop'){const bl=barracksLv();for(const k of TRK){const d=TR[k],lock=bl<d.unlock;const el=document.createElement('div');el.className='card'+(lock?' lock':'');
  el.innerHTML=`<img src="a/${d.img}.webp" alt=""><div class="nm">${esc(d.n)} <span style="font-size:12px;color:#7a5230">Lv${tlv(k)}</span></div><div class="sm">${IC.helm} ${d.space} ・ ${IC.clock}${fmtT(d.time)}</div><div class="cost">${IC.mana} ${fmt(d.cost)}</div>${lock?`<div class="lockt">兵舎Lv${d.unlock}で解放</div>`:''}<button class="ib" aria-label="情報" style="position:absolute;right:4px;top:4px;width:30px;height:30px;border:0;background:none;padding:0">${IC.info}</button>`;
  el.onclick=e=>{if(e.target.closest('.ib')){sfx('tap');openInfoT(k);return}if(lock){toast(`兵舎をLv${d.unlock}にすると解放されます`,'bad');sfx('err');return}trainAdd(k)};row.appendChild(el)}
  $('tQ').onpointerdown=e=>{const q=e.target.closest('[data-i]');if(q)trainRemove(+q.dataset.i)};$('tFin').onclick=()=>{const g=gemT(trainLeft());confirmBox(`竜晶石 <b>${g}</b> 個で訓練を今すぐ終わらせますか？`,g,trainFinish)}}
 else{const sl=spellLv();for(const k of SPK){const d=SP[k],lock=sl<d.unlock;const el=document.createElement('div');el.className='card'+(lock?' lock':'');
  el.innerHTML=`<div style="width:130px;height:104px;display:grid;place-items:center">${spIcon(k,84)}</div><div class="nm">${esc(d.n)}</div><div class="sm">${IC.clock}${fmtT(d.time)}</div><div class="cost">${IC.mana} ${fmt(d.cost)}</div>${lock?`<div class="lockt">呪文工房Lv${d.unlock}で解放</div>`:''}<button class="ib" aria-label="情報" style="position:absolute;right:4px;top:4px;width:30px;height:30px;border:0;background:none;padding:0">${IC.info}</button>`;
  el.onclick=e=>{if(e.target.closest('.ib')){sfx('tap');openModal(esc(d.n),`<div class="info"><div class="pic">${spIcon(k,140)}</div><div><p class="desc" style="font-size:16px">${esc(d.d)}</p><div class="st" style="margin-top:8px"><div class="r">${IC.mana}<span>費用</span><b>${fmt(d.cost)}</b></div><div class="r">${IC.clock}<span>作る時間</span><b>${fmtT(d.time)}</b></div><div class="r">${IC.info}<span>効果の範囲</span><b>${d.r} マス</b></div></div><button class="btn" id="tBack" style="margin-top:10px">戻る</button></div></div>`);$('tBack').onclick=()=>openTrain('spell');return}if(lock){toast(`呪文工房をLv${d.unlock}にすると解放されます`,'bad');sfx('err');return}spellAdd(k)};row.appendChild(el)}
  $('tQ').onpointerdown=e=>{const q=e.target.closest('[data-i]');if(q)spellRemove(+q.dataset.i)};$('tFin').onclick=()=>{const g=gemT(spellLeft());confirmBox(`竜晶石 <b>${g}</b> 個で呪文を今すぐ完成させますか？`,g,spellFinish)}}
 refreshTrain()}
function refreshTrain(){if(!$('tQ'))return;const sp=trainTab==='spell';
 const q0=sp?S.sq:S.queue,left=sp?spellLeft():trainLeft(),endT=sp?S.sEnd:S.trainEnd,img=k=>sp?spIcon(k,48):`<img src="a/${TR[k].img}.webp" alt="">`;
 if(sp)$('tCap').innerHTML=`${IC.sp_rage} 呪文 ${spellCount()}/${spellCap()}${S.sq.length?` <span style="font-size:14px;color:#2f8f17">（作成中 +${S.sq.length}）</span>`:''}`;
 else{const cap=campCap(),a=armySpace(),q=queueSpace();$('tCap').innerHTML=`${IC.helm} 待機所 ${a}/${cap}${q?` <span style="font-size:14px;color:#2f8f17">（訓練中 +${q}）</span>`:''}`}
 $('tLeft').innerHTML=left?IC.clock+' あと '+fmtT(left):'';const f=$('tFin');f.style.display=left?'':'none';if(left)f.innerHTML=`今すぐ完了 ${IC.gem} ${gemT(left)}`;
 const groups=[];for(let i=0;i<q0.length;i++){const k=q0[i],g=groups[groups.length-1];if(g&&g.k===k){g.n++}else groups.push({k,n:1,i})}
 $('tQ').innerHTML=groups.length?groups.map((g,j)=>`<div class="qi" data-i="${g.i+g.n-1}">${img(g.k)}${j===0?`<span class="tm t">${fmtTs(Math.max(0,endT-now()))}</span>`:''}<b class="t">x${g.n}</b></div>`).join(''):`<span class="note" style="padding:6px">下の${sp?'呪文':'兵'}をタップして作ろう</span>`;
 const have=sp?SPK.filter(k=>S.spells[k]):TRK.filter(k=>S.army[k]);
 $('tArmy').innerHTML=`<span class="note" style="width:100%">${sp?'できあがった呪文':'待機中の兵'}</span>`+(have.map(k=>`<div class="qi" style="cursor:default">${img(k)}<b class="t">x${sp?S.spells[k]:S.army[k]}</b></div>`).join('')||'<span class="note">まだありません</span>');updateHUD()}
function openInfoT(k){const d=TR[k],l=tlv(k),st=unitStats(k,l);const rows=[[IC.sword,'毎秒ダメージ',k==='bomber'?'—':Math.round(st.dmg)],[IC.up,'体力',st.hp],[IC.info,'狙う物',TGN[d.tg]],[IC.info,'攻撃の種類',d.kind+(d.splash?'（範囲 '+d.splash+'マス）':'')],[IC.info,'射程',d.range<1?'近接':d.range+'マス'],[IC.info,'移動速度',d.spd>=2?'とても速い':d.spd>=1.5?'速い':d.spd>=1.2?'ふつう':'遅い'],[IC.helm,'居住スペース',d.space],[IC.clock,'訓練時間',fmtT(d.time)],[IC.mana,'訓練費用',fmt(d.cost)]];
 if(k==='bomber')rows.splice(1,0,[IC.sword,'壁へのダメージ',Math.round(st.wall)]);
 openModal(`${esc(d.n)}（Lv${l}）`,`<div class="info"><div class="pic"><img src="a/${d.img}.webp" alt=""></div><div><div class="st">${rows.map(r=>`<div class="r">${r[0]}<span>${r[1]}</span><b>${r[2]}</b></div>`).join('')}</div><p class="desc">${esc(d.d)}</p><button class="btn" id="tBack" style="margin-top:10px">戻る</button></div></div>`);$('tBack').onclick=()=>{sfx('tap');openTrain('troop')}}

/* --- 研究所 --- */
function openLab(){const lb=labB();openModal('研究所',`<div class="armyrow"><span class="cap">研究所 Lv${lb?lb.lv:0}（兵Lv${Math.min(5,(lb?lb.lv:0)+1)}まで研究できる）</span></div><div class="q" id="lCur" style="min-height:0"></div><div class="row" id="lRow"></div><p class="note">研究すると、その兵の体力と攻撃力が上がります。研究は1つずつです。</p>`);refreshLab()}
function refreshLab(){if(!$('lRow'))return;const lb=labB(),cap=Math.min(5,(lb?lb.lv:0)+1);
 if(S.res){const r=S.res,g=gemT(r.end-now());$('lCur').innerHTML=`<div class="qi" style="cursor:default"><img src="a/${TR[r.k].img}.webp" alt=""></div><span class="t" style="font-size:16px">${esc(TR[r.k].n)} → Lv${r.lv}　あと ${fmtT(r.end-now())}</span><button class="btn p" id="lFin">今すぐ完了 ${IC.gem} ${g}</button>`;$('lFin').onclick=finishResearch}
 else $('lCur').innerHTML='<span class="note" style="padding:6px">研究したい兵を選んでください</span>';
 const row=$('lRow');row.innerHTML='';for(const k of TRK){const d=TR[k],l=tlv(k),nl=l+1,lock=barracksLv()<d.unlock,mx=nl>5,need=nl>cap;const el=document.createElement('div');el.className='card'+(lock||mx||need?' lock':'');
  const a=unitStats(k,l),b=unitStats(k,Math.min(5,nl));
  el.innerHTML=`<img src="a/${d.img}.webp" alt=""><div class="nm">${esc(d.n)} Lv${l}${mx?'':' → '+nl}</div><div class="sm">${mx?'最大レベル':`体力 ${a.hp}→<b style="color:#2f8f17">${b.hp}</b>`}</div>${mx?'':`<div class="sm">${IC.clock}${fmtT(rtime(nl))}</div><div class="cost">${IC.mana} ${fmt(rcost(k,nl))}</div>`}${lock?'<div class="lockt">まだ解放されていない兵</div>':need&&!mx?`<div class="lockt">研究所Lv${nl-1}が必要</div>`:''}`;
  el.onclick=()=>{if(lock||mx||need){toast(lock?'兵舎で解放すると研究できます':mx?'最大レベルです':`研究所をLv${nl-1}にすると研究できます`,'bad');sfx('err');return}startResearch(k)};row.appendChild(el)}}

/* --- 英雄 --- */
function heroCanvas(w,h){const c=document.createElement('canvas'),dpr=Math.min(2,devicePixelRatio||1);c.width=w*dpr;c.height=h*dpr;const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const prev=X;X=x;drawHero(w/2,h-6,h*.8,true,1,1);X=prev;return c}
function openHero(){const h=S.hero;if(!h){toast('王の祭壇を建てると英雄が来ます','bad');return}const l=h.lv,nl=l+1,mx=heroMax();
 const st=h.up?`強化中（あと ${fmtT(h.up-now())}）`:h.hp<1?`回復中（あと ${fmtT((1-h.hp)*HERO.regen)}）`:'元気';
 const rows=[[IC.up,'体力',HERO.hp(l),nl<=10?HERO.hp(nl):null],[IC.sword,'毎秒ダメージ',HERO.dmg(l),nl<=10?HERO.dmg(nl):null],[IC.info,'特技','王の雄叫び（回復＋剣士4人＋強化）'],[IC.info,'状態',st]];
 let btn='';if(h.up)btn=`<button class="btn p" id="hFin">今すぐ完了 ${IC.gem} ${gemT(h.up-now())}</button>`;else{if(h.hp<1)btn+=`<button class="btn p" id="hHeal">今すぐ回復 ${IC.gem} ${gemT((1-h.hp)*HERO.regen)}</button> `;btn+=nl>10?'<span class="cap">最大レベル</span>':nl>mx?`<span class="cap">本陣Lv${Math.ceil(nl/2)}で強化できる</span>`:`<button class="btn" id="hUp">${IC.mana} ${fmt(HERO.cost[nl])} でLv${nl}へ（${fmtT(HERO.time(nl))}）</button>`}
 openModal(`${HERO.n}（Lv${l}）`,`<div class="info"><div class="pic" id="hPic"></div><div><div class="st">${rows.map(r=>`<div class="r">${r[0]}<span>${r[1]}</span><span><b>${r[2]}</b>${r[3]!=null&&!h.up&&nl<=mx?` <span class="nx">→ ${r[3]}</span>`:''}</span></div>`).join('')}</div><p class="desc">${esc(HERO.d)}</p><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">${btn}</div><p class="note">体力が減っていても攻撃に出せます（減った状態で出撃）。本陣1レベルにつき英雄は2レベルまで上げられます（最大10）。</p></div></div>`);
 $('hPic').appendChild(heroCanvas(170,170));if($('hUp'))$('hUp').onclick=heroUpgrade;if($('hHeal'))$('hHeal').onclick=heroHealNow;if($('hFin'))$('hFin').onclick=heroFinishNow}

/* --- ミッション --- */
const achDone=a=>!!S.ach[a.id],achReady=a=>!achDone(a)&&a.p()>=a.m;
let achSeen=null;
function achCheck(){const ready=ACH.filter(achReady);const b=$('misBadge');if(b){b.textContent=ready.length;b.style.display=ready.length?'grid':'none'}
 const ids=ready.map(a=>a.id).join();if(achSeen!==null&&ready.some(a=>!achSeen.includes(a.id))){guideSay('ミッション達成です！左上の巻物から報酬を受け取ってくださいね。',5000);sfx('star')}achSeen=ids}
function openMissions(){const list=[...ACH].sort((a,b)=>(achReady(b)-achReady(a))||(achDone(a)-achDone(b)));
 openModal('ミッション',`<div style="display:flex;flex-direction:column;gap:8px">${list.map(a=>{const p=Math.min(a.p(),a.m),d=achDone(a),r=achReady(a);return`<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;background:${r?'#eaffd8':'#fff7e3'};border:2px solid ${r?'#62d33f':'#d9c7a0'};border-radius:12px;padding:8px 10px;${d?'opacity:.55':''}"><div><div style="font-weight:800">${esc(a.n)}</div><div class="st"><div class="meter"><i style="width:${p/a.m*100}%"></i></div></div><div class="note">${fmt(p)} / ${fmt(a.m)}</div></div>${d?'<span class="cap" style="font-size:15px">受け取り済み</span>':r?`<button class="btn p" data-c="${a.id}">${IC.gem} ${a.g} 受け取る</button>`:`<span class="cap" style="font-size:15px">${IC.gem} ${a.g}</span>`}</div>`}).join('')}</div>`);
 $('mB').onclick=e=>{const c=e.target.closest('[data-c]');if(!c)return;const a=ACH.find(x=>x.id===c.dataset.c);if(!a||!achReady(a))return;S.ach[a.id]=1;gainGem(a.g);sfx('gem');toast(`竜晶石 ${a.g} 個を受け取りました`,'ok');save();achCheck();openMissions()}}

/* --- 防衛の記録 --- */
function openLog(){const L=S.log||[];openModal('防衛の記録',L.length?`<div style="display:flex;flex-direction:column;gap:8px">${L.map(r=>`<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;background:${r.stars?'#ffe6e0':'#eaffd8'};border-radius:12px;padding:8px 12px"><b style="font-size:16px">${r.stars?'防衛失敗':'防衛成功'}</b><span>${esc(r.name)}</span><span style="display:flex;gap:2px">${[0,1,2].map(i=>IC.star(i<r.stars).replace('<svg','<svg style="width:22px;height:22px"')).join('')}</span><span>${r.pct}%</span><span>${IC.gold} -${fmt(r.gold)}</span><span>${IC.mana} -${fmt(r.mana)}</span><span>${IC.trophy} ${r.tro>0?'+':''}${r.tro}</span><span class="note">${new Date(r.at).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</span></div>`).join('')}</div>`:'<p class="note" style="font-size:15px">まだ攻められていません。アプリを閉じている間に、敵が攻めてくることがあります。</p>')}
function raidNotice(){if(!S.pendingRaid||mode!=='home'||$('mod').style.display==='flex')return;sfx('err');
 openModal('留守の間に攻められた！',`<div class="res"><div class="big" style="font-size:26px">敵が村に攻めてきた！</div><p style="margin:0;font-size:15px">壁・防衛施設・罠・剣王ガルドで迎え撃とう。</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn y" id="rWatch">防衛を見る</button><button class="btn" id="rSkip">結果だけ見る</button></div></div>`,()=>{});
 $('mod').querySelector('.pn').style.width='min(520px,100%)';$('rWatch').onclick=()=>{modalClose=null;watchDefense()};$('rSkip').onclick=()=>{modalClose=null;closeModal();skipDefense()}}
/* --- 設定 --- */
function openSettings(){openModal('設定',`<div style="display:flex;flex-direction:column;gap:12px;align-items:flex-start"><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn${S.sound?'':' r'}" id="sSnd">効果音：${S.sound?'オン':'オフ'}</button><button class="btn${S.music?'':' r'}" id="sMus">BGM：${S.music?'オン':'オフ'}</button></div>
 <div class="stat" style="width:100%"><span>攻撃回数 <b>${S.attacks}</b></span><span>勝利 <b>${S.wins}</b></span><span>防衛成功 <b>${S.defWins||0}</b></span><span>トロフィー <b>${fmt(S.trophies)}</b></span><span>使った竜晶石 <b>${fmt(S.gemSpent)}</b></span></div>
 <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="sExp">引っ越しコードを出す</button><button class="btn" id="sImp">引っ越しコードで読みこむ</button></div>
 ${S.dev?'<button class="btn y" id="sRaid">テスト：今すぐ村を攻めてもらう</button>':''}<button class="btn y" id="sRec">🎬 SNS用に15秒録画</button><button class="btn" id="sDev">${S.dev?'開発者モードを終わる':'開発者モード'}</button>
 <button class="btn r" id="sReset">データを最初からにする</button><p class="note">キングダムレイド 試作版。アプリを3分以上閉じていると、敵が攻めてくることがあります。</p></div>`);
 $('sExp').onclick=openExport;$('sImp').onclick=openImport;$('sSnd').onclick=()=>{S.sound=!S.sound;save();openSettings()};$('sMus').onclick=()=>{S.music=!S.music;ac();save();openSettings()};$('sDev').onclick=openDev;$('sRec').onclick=()=>{closeModal();startRec(15)};if($('sRaid'))$('sRaid').onclick=()=>{S.pendingRaid=true;modalClose=null;closeModal();setTimeout(raidNotice,300)};
 $('sReset').onclick=()=>confirmBox('村・兵・資源をすべて消して最初からにしますか？',null,()=>{S=newState();save();closeModal();select(null);lookAt(15,15);updateHUD();toast('最初からになりました','ok')})}
/* --- 戦闘のHUD --- */
function showBattleHUD(){$('home').style.display='none';$('place').style.display='none';$('bh').style.display='block';const def=BT.side==='def';
 $('enName').textContent=def?BT.name+'が攻めてきた！':BT.name+'（本陣Lv'+BT.L+'）';$('ltLabel').textContent=def?'奪われた資源':'奪える資源';
 $('nextCost').innerHTML=IC.gold+' '+[0,50,75,110,170,250][hqLv()];$('btnNext').style.display=def?'none':'';$('hint').style.display=def?'none':'';$('btnEnd').textContent=def?'スキップ':'攻撃をやめる';$('troopBar').style.display=def?'none':'flex';
 refreshStars(false);refreshTroopBar();updateBattleHUD()}
function battleStarted(){$('btnNext').style.display='none';$('hint').style.display='none';if(BT.side!=='def')$('btnEnd').textContent='攻撃終了'}
function refreshStars(pop){$('stars').innerHTML=[0,1,2].map(i=>IC.star(i<BT.stars)).join('');if(pop){const s=$('stars').children[BT.stars-1];if(s){s.animate([{transform:'scale(2)'},{transform:'scale(1)'}],{duration:400})}}}
function refreshTroopBar(){if(!BT||BT.side==='def')return;const c=[];
 for(const k of TRK)if(BT.avail[k]>0||BT.troops.some(u=>u.k===k))c.push(`<div class="tc${BT.sel===k?' on':''}${BT.avail[k]>0?'':' zero'}" data-k="${k}"><img src="a/${TR[k].img}.webp" alt=""><b class="t">x${BT.avail[k]}</b></div>`);
 if(S.hero&&(BT.heroAvail||BT.heroU)){const u=BT.heroU;if(u&&u.hp>0&&!BT.heroUsed)c.push(`<div class="tc on" data-k="ability" style="background:linear-gradient(#fff0a0,#e0a020)"><div style="position:absolute;inset:0;display:grid;place-items:center">${IC.crown.replace('class="i"','class="i" style="width:40px;height:40px"')}</div><b class="t" style="top:auto;bottom:2px;left:0;right:0;text-align:center;font-size:12px">雄叫び</b></div>`);
  else c.push(`<div class="tc${BT.sel==='hero'?' on':''}${BT.heroAvail?'':' zero'}" data-k="hero" style="background:linear-gradient(#ffe9b8,#e0b040)"><canvas data-hero width="60" height="70" style="position:absolute;left:0;top:4px;width:60px;height:70px"></canvas><b class="t">王</b></div>`)}
 for(const k of SPK)if(BT.spAvail[k]>0)c.push(`<div class="tc${BT.sel==='sp:'+k?' on':''}" data-k="sp:${k}" style="background:linear-gradient(#e8d8ff,#9a6ad8)"><div style="position:absolute;inset:6px 0 0;display:grid;place-items:center">${spIcon(k,48)}</div><b class="t">x${BT.spAvail[k]}</b></div>`);
 $('troopBar').innerHTML=c.join('')||'<span class="t" style="padding:10px">兵がいません</span>';
 const hc=$('troopBar').querySelector('[data-hero]');if(hc){const x=hc.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);hc.width=60*dpr;hc.height=70*dpr;x.setTransform(dpr,0,0,dpr,0,0);const prev=X;X=x;drawHero(30,68,62,true,1,1);X=prev}
 $('troopBar').onclick=e=>{const c=e.target.closest('[data-k]');if(!c)return;const k=c.dataset.k;if(k==='ability'){heroAbility();return}
  if(k==='hero'?BT.heroAvail:k.startsWith('sp:')?BT.spAvail[k.slice(3)]>0:BT.avail[k]>0){BT.sel=k;sfx('tap');refreshTroopBar()}}}
function updateBattleHUD(){if(!BT)return;const def=BT.side==='def';
 $('ltGold').innerHTML=IC.gold+' '+fmt(def?BT.got.gold:Math.max(0,BT.tot.gold-BT.got.gold));$('ltMana').innerHTML=IC.mana+' '+fmt(def?BT.got.mana:Math.max(0,BT.tot.mana-BT.got.mana));$('pct').textContent=BT.pct+'%';
 const s=BT.started?Math.max(0,BT.t):BT.scout;$('timer').textContent=Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');$('timerL').textContent=BT.started?'残り時間':'攻撃開始まで';$('timer').style.color=BT.started&&s<30?'#ff6a5a':'#fff'}
function showResult(r){const def=r.def;const title=def?(r.win?'防衛成功！':'防衛失敗…'):(r.win?'勝利！':'敗北…');
 const lo=def?`<span>${IC.gold} -${fmt(r.gold)}</span><span>${IC.mana} -${fmt(r.mana)}</span>`:`<span>${IC.gold} ${fmt(r.gold)}</span><span>${IC.mana} ${fmt(r.mana)}</span>`;
 const box=`<div class="res">${def?`<div class="cap" style="font-size:15px">${esc(r.name)}の攻撃</div>`:''}<div class="big">${title}</div><div class="stars">${[0,1,2].map(i=>IC.star(i<r.stars).replace('<svg',`<svg style="animation-delay:${.2+i*.3}s"`)).join('')}</div>
 <div class="cap">${def?'村の破壊率':'全体の破壊率'} ${r.pct}%</div><div class="lo">${lo}<span>${IC.trophy} ${r.tro>0?'+':''}${r.tro}</span></div>
 ${!def&&BT&&(r.gold<Math.floor(BT.got.gold)||r.mana<Math.floor(BT.got.mana))?'<div class="note">保管庫がいっぱいで、一部の資源は持ち帰れませんでした</div>':''}<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:6px">${!def&&(r.gold+r.mana)>0?`<button class="btn y" id="rDbl">${IC.ad} 広告で戦利品2倍 <small>(今日あと${adLeft()}回)</small></button>`:''}<button class="btn" id="rHome">村に帰る</button></div></div>`;
 openModal(def?'防衛の結果':r.win?'攻撃成功':'攻撃失敗',box,()=>goHome());$('mod').querySelector('.pn').style.width='min(520px,100%)';$('rHome').onclick=closeModal;if($('rDbl'))$('rDbl').onclick=()=>adShow(()=>{const g=gain('gold',r.gold),m=gain('mana',r.mana);S.lootG=(S.lootG||0)+g;sfx('coin');updateHUD();toast(`戦利品2倍！ +${fmt(g)} ゴールド / +${fmt(m)} マナ`+(g<r.gold||m<r.mana?'（入りきらない分はあふれました）':''),'ok');const b=$('rDbl');if(b){b.disabled=true;b.style.opacity=.5;b.innerHTML='2倍にしました！'}});if(r.win)confetti()}
function confetti(){const m=$('mod');for(let i=0;i<60;i++){const d=document.createElement('i');const c=['#ffd23f','#ff4f6d','#58c9ff','#62d33f','#fff'][i%5];d.style.cssText=`position:absolute;left:${Math.random()*100}%;top:-20px;width:${6+Math.random()*6}px;height:${10+Math.random()*8}px;background:${c};border-radius:2px;pointer-events:none;z-index:2`;m.appendChild(d);d.animate([{transform:`translate(0,0) rotate(0)`},{transform:`translate(${(Math.random()-.5)*200}px,${innerHeight+40}px) rotate(${Math.random()*900}deg)`}],{duration:1800+Math.random()*1800,delay:Math.random()*500,easing:'cubic-bezier(.3,.6,.6,1)',fill:'forwards'});setTimeout(()=>d.remove(),4500)}}
/* --- 毎フレーム少しずつ更新 --- */
let achAcc=0;
function uiFrame(){if(mode==='battle'){updateBattleHUD();if(BT&&BT.heroU&&BT.heroU.hp<=0&&$('troopBar').querySelector('[data-k="ability"]'))refreshTroopBar();return}updateHUD();if(++achAcc>=5){achAcc=0;achCheck()}const b=selB();if(b){const g=document.querySelector('[data-gem]');if(g&&b.up)g.textContent=gemT(b.up-now());if(!b.up&&g)showSel(b)}if($('tQ'))refreshTrain();if($('lRow')&&S.res&&!(achAcc%2))refreshLab()}
/* ===== 看板娘ミア ===== */
let guideT=0;const GTIPS=['壁で防衛施設を囲むと、敵の剣士が近づきにくくなるよ。','見習い魔女は空を飛ぶから、大砲や罠には狙われないの。弓兵塔には気をつけてね！','研究所で兵を強くすると、同じ数でもずっと戦えるようになるよ。','障害物を片付けると、たまに竜晶石が見つかるんだって！','呪文工房で「怒り」を作っておくと、大一番で一気に押せるよ。','留守の間に攻められても、罠と剣王ガルドが守ってくれるよ。'];
function guideSay(t,ms=7000){if(typeof mode!=='undefined'&&mode!=='home')return;const g=$('guide');if(!g)return;$('guideTx').innerHTML=t;g.style.display='flex';requestAnimationFrame(()=>requestAnimationFrame(()=>g.classList.add('on')));clearTimeout(guideT);guideT=setTimeout(guideHide,ms)}
function guideHide(){const g=$('guide');if(!g)return;g.classList.remove('on');clearTimeout(guideT);guideT=setTimeout(()=>{if(!g.classList.contains('on'))g.style.display='none'},380)}
function guideHello(){const h=new Date().getHours(),gr=h<5?'こんな夜ふけに…お疲れさまです、王さま！':h<11?'おはようございます、王さま！':h<18?'おかえりなさい、王さま！村のみんなも大喜びです！':'こんばんは、王さま！今日も村は元気ですよ。';
 const notes=[];const fr=builders()-busyN();if(fr>0)notes.push(`職人が${fr}人ひまをしています。何か建ててあげて！`);
 if(S.res==null&&S.blds.some(b=>b.t==='lab'&&b.lv>0))notes.push('研究所が空いています。兵を強くしませんか？');
 guideSay(gr+'<br>'+(notes[0]||pick(GTIPS)),8000)}

/* ===== 引っ越しコード ===== */
function expCode(){S.saved=Date.now();return 'KR1.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function openExport(){const c=expCode();openModal('引っ越しコード',`<div style="display:flex;flex-direction:column;gap:10px"><p style="margin:0">このコードを、引っ越し先の「引っ越しコードで読みこむ」に貼りつけてください。</p><textarea id="expTx" readonly style="width:100%;height:110px;font-size:11px;border-radius:10px;padding:8px">${c}</textarea><button class="btn y" id="expCp">コピーする</button></div>`);
 $('expTx').onclick=e=>e.target.select();$('expCp').onclick=async()=>{const t=$('expTx');t.select();let ok=false;try{await navigator.clipboard.writeText(c);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(e2){}}toast(ok?'コピーしました':'うまくコピーできないときは、コードを長押しして全選択→コピーしてください',ok?'ok':'bad')}}
function openImport(){openModal('引っ越しコードで読みこむ',`<div style="display:flex;flex-direction:column;gap:10px"><p style="margin:0">コードを貼りつけて「読みこむ」を押すと、今の村はコードの村に置きかわります。</p><textarea id="impTx" style="width:100%;height:110px;font-size:11px;border-radius:10px;padding:8px" placeholder="KR1.…"></textarea><button class="btn y" id="impGo">読みこむ</button></div>`);
 $('impGo').onclick=()=>{const v=$('impTx').value.trim();try{if(!v.startsWith('KR1.'))throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(v.slice(4)))));if(!o||o.v!==1)throw 0;confirmBox('今の村をコードの村に置きかえますか？',null,()=>{S=migrate(o);S.saved=Date.now();save();closeModal();select(null);lookAt(15,15,fitZ()*2);updateHUD();toast('村を引っ越しました！','ok')})}catch(e){toast('コードが正しくありません','bad')}}}

/* ===== 竜晶石の表示と開発者モード ===== */
{const _uh=updateHUD;updateHUD=function(){_uh();const v=document.querySelector('#gems .v');if(v)v.textContent=S.dev?'∞':fmt(S.gems)}}
const DEVH='d2480c872c9976458b0b810e2a91e7cad7cc46593358fb4df57d2fd545e97fab';
async function devHash(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('kr-dev:'+t.trim()));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function openDev(){if(S.dev){confirmBox('開発者モードを終わりますか？<br>（竜晶石は普通の数に戻ります）',null,()=>{S.dev=false;save();updateHUD();toast('開発者モードを終わりました','ok');openSettings()});return}
 openModal('開発者モード',`<div style="display:flex;flex-direction:column;gap:10px"><p style="margin:0">合言葉を入れてください。</p><input id="devPw" type="password" autocomplete="off" style="font-size:18px;padding:8px 12px;border-radius:10px"><button class="btn y" id="devGo">はいる</button></div>`);
 $('devGo').onclick=async()=>{let h='';try{h=await devHash($('devPw').value)}catch(e){}if(h===DEVH){S.dev=true;save();updateHUD();closeModal();sfx('star');toast('開発者モード：竜晶石が∞になりました','ok')}else{toast('合言葉がちがいます','bad');sfx('err')}}}

// ===== 毎日ログインのごほうび =====
const DLY=[['gold',500],['mana',500],['gems',10],['gold',1500],['mana',1500],['gems',20],['gems',50]];
function dToday(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dlyState(){if(!S.dly)S.dly={d:0,last:''};return S.dly}
function dlyCan(){return dlyState().last!==dToday()}
function dlyAmt(i){const[r,n]=DLY[i];return r==='gems'?n:n*Math.max(1,hqLv())}
function dlyBadge(){const b=$('dlyBadge');if(b)b.style.display=dlyCan()?'grid':'none'}
function openDaily(after){const st=dlyState(),can=dlyCan(),cur=st.d;
 const tiles=DLY.map(([r,n],i)=>{const got=can?i<cur:(cur===0||i<cur),now=can&&i===cur,ic=r==='gems'?'i_gem':'i_'+r;
  return `<div class="dt${now?' now':''}${got?' got':''}${i===6?' big':''}"><div class="dd">${i+1}日目</div><img src="a/${ic}.webp" alt=""><div class="dn">${fmt(dlyAmt(i))}</div>${got?'<div class="dc">✓</div>':''}</div>`}).join('');
 openModal('毎日のごほうび',`<p class="dl-note">毎日ひらくと1つもらえます。休んでもリセットされません。7日目は竜晶石たっぷり！</p><div class="dgrid">${tiles}</div><div style="text-align:center;margin-top:12px">${can?'<button class="btn y" id="dlyGo" style="min-width:180px">受け取る</button>':'<div class="dl-note">今日の分は受け取りずみ。また明日！</div>'}</div>`,after);
 if(can)$('dlyGo').onclick=()=>{const i=st.d,[r]=DLY[i],n=dlyAmt(i);let got;if(r==='gems'){gainGem(n);got=n}else got=gain(r,n);
  st.d=(i+1)%7;st.last=dToday();passAdd(5,'daily');save();updateHUD();dlyBadge();sfx(r==='gems'?'gem':'coin');
  toast(got<n?`${fmt(got)} 受け取りました（倉庫がいっぱいの分はあふれました）`:`${r==='gems'?'竜晶石':r==='gold'?'ゴールド':'マナ'} ${fmt(n)} ゲット！`,'ok');closeModal()}}
(function(){const st=document.createElement('style');st.textContent=`.dgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.dt{position:relative;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.2);border-radius:12px;padding:6px 4px;text-align:center;opacity:.75}.dt img{width:44px;height:44px;object-fit:contain;display:block;margin:2px auto}.dt.big{grid-column:span 1;background:linear-gradient(#7a3fd0,#4a2390);border-color:#ffd23f;opacity:.9;color:#fff}.dt{background:rgba(120,80,30,.08);border-color:rgba(120,80,30,.25)}.dt.big{background:linear-gradient(#7a3fd0,#4a2390)}.dt.now{opacity:1;border-color:#ffd23f;box-shadow:0 0 14px #ffd23f;animation:dpulse 1s ease-in-out infinite alternate}.dt.got{opacity:.45}.dd{font-size:12px}.dn{font-size:15px}.dc{position:absolute;inset:0;display:grid;place-items:center;font-size:40px;color:#6f6;text-shadow:0 2px 0 #000}.dl-note{margin:0 0 8px;font-size:13px;opacity:.85;text-align:center}@keyframes dpulse{to{transform:scale(1.06)}}@media (prefers-reduced-motion:reduce){.dt.now{animation:none}}`;document.head.appendChild(st)})();
function initDaily(){const tl=$('tl');if(!tl||$('btnDly'))return;const b=document.createElement('button');b.className='sq';b.id='btnDly';b.setAttribute('aria-label','毎日のごほうび');
 b.innerHTML='<svg class="i" viewBox="0 0 32 32"><rect x="5" y="13" width="22" height="15" rx="2" fill="#e8483b" stroke="#3a1206" stroke-width="2"/><rect x="3" y="9" width="26" height="6" rx="2" fill="#ff6a5a" stroke="#3a1206" stroke-width="2"/><rect x="14" y="9" width="4" height="19" fill="#ffd23f" stroke="#3a1206" stroke-width="1.5"/><path d="M16 9c-3-6-9-5-7-1 1 2 5 1 7 1zm0 0c3-6 9-5 7-1-1 2-5 1-7 1z" fill="#ffd23f" stroke="#3a1206" stroke-width="1.5"/></svg><span id="dlyBadge" class="badge t">!</span>';
 b.onclick=()=>{sfx('tap');openDaily()};tl.insertBefore(b,$('btnMis'));dlyBadge()}

// ===== 王国パス（28日シーズン） =====
const PASS_EPOCH=new Date(2026,11,13).getTime(),PASS_LEN=28*86400000,PASS_STEP=50,PASS_N=20;
const PASS_RW=Array.from({length:PASS_N},(_,i)=>i===PASS_N-1?['gems',250]:i%5===4?['gems',30]:i%2===0?['gold',800+i*150]:['mana',800+i*150]);
function passSeason(){return Math.floor((Date.now()-PASS_EPOCH)/PASS_LEN)+1}
function passSt(){const s=passSeason();if(!S.pass||S.pass.s!==s)S.pass={s,pts:0,got:[]};return S.pass}
function passTier(){return Math.min(PASS_N,Math.floor(passSt().pts/PASS_STEP))}
function passCanClaim(){const p=passSt(),t=passTier();for(let i=0;i<t;i++)if(!p.got.includes(i))return true;return false}
function passAmt(i){const[r,n]=PASS_RW[i];return r==='gems'?n:Math.round(n*Math.max(1,hqLv())/2)*2}
function passAdd(n,why){if(!S)return;const p=passSt(),before=passTier();p.pts+=n;const after=passTier();if(after>before&&mode==='home'){toast(`王国パス ${after}段目に到達！ごほうびを受け取れます`,'ok');sfx('star')}passBadge()}
function passBadge(){const b=$('passBadge');if(b)b.style.display=passCanClaim()?'grid':'none'}
function passDaysLeft(){return Math.ceil((PASS_EPOCH+passSeason()*PASS_LEN-Date.now())/86400000)}
function openPass(){const p=passSt(),t=passTier(),pct=t>=PASS_N?100:Math.round((p.pts%PASS_STEP)/PASS_STEP*100);
 const tiles=PASS_RW.map(([r],i)=>{const got=p.got.includes(i),can=i<t&&!got,ic=r==='gems'?'i_gem':'i_'+r;return `<div class="pt${can?' can':''}${got?' got':''}${i===PASS_N-1?' last':''}" data-i="${i}"><div class="pl">${i+1}</div><img src="a/${ic}.webp" alt=""><div class="pn2">${fmt(passAmt(i))}</div><button class="btn${can?' y':''}" data-c="${i}" ${can?'':'disabled'}>${got?'✓':can?'受取':'🔒'}</button></div>`}).join('');
 openModal(`王国パス シーズン${p.s}`,`<div class="pass-h"><span>のこり <b>${passDaysLeft()}</b> 日</span><span><b>${Math.min(t,PASS_N)}</b> / ${PASS_N} 段</span><span>ポイント <b>${fmt(p.pts)}</b></span></div><div class="pbar"><i style="width:${t>=PASS_N?100:pct}%"></i></div><div class="pass-note">攻撃・星・資源の回収・建物の完成・障害物の撤去・毎日のごほうびでポイントがたまります（${PASS_STEP}ポイントで1段）</div><div class="prow" id="prow">${tiles}</div>`);
 const row=$('prow'),first=row.querySelector('.can')||row.children[Math.min(t,PASS_N-1)];if(first)row.scrollLeft=Math.max(0,first.offsetLeft-row.clientWidth/2+first.clientWidth/2);
 row.onclick=e=>{const b=e.target.closest('[data-c]');if(!b||b.disabled)return;const i=+b.dataset.c,[r]=PASS_RW[i],n=passAmt(i);if(p.got.includes(i)||i>=passTier())return;
  let got;if(r==='gems'){gainGem(n);got=n}else got=gain(r,n);p.got.push(i);save();updateHUD();sfx(r==='gems'?'gem':'coin');toast(got<n?`${fmt(got)} 受け取りました（倉庫がいっぱいの分はあふれました）`:`${r==='gems'?'竜晶石':r==='gold'?'ゴールド':'マナ'} ${fmt(n)} ゲット！`,'ok');passBadge();const sl=row.scrollLeft;openPass();$('prow').scrollLeft=sl}}
(function(){const st=document.createElement('style');st.textContent=`.pass-h{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:14px}.pbar{height:14px;border-radius:7px;background:rgba(120,80,30,.2);overflow:hidden;margin:6px 0}.pbar i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#e0861a)}.pass-note{font-size:12px;opacity:.8;margin-bottom:6px}.prow{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 8px}.pt{flex:0 0 92px;scroll-snap-align:center;background:rgba(120,80,30,.08);border:2px solid rgba(120,80,30,.25);border-radius:12px;padding:6px;text-align:center;opacity:.7}.pt.can{opacity:1;border-color:#ffd23f;box-shadow:0 0 10px #ffd23f}.pt.got{opacity:.45}.pt.last{background:linear-gradient(#7a3fd0,#4a2390);color:#fff;opacity:.95}.pt img{width:40px;height:40px;object-fit:contain;display:block;margin:2px auto}.pl{font-size:12px}.pn2{font-size:14px}.pt .btn{padding:4px 8px;font-size:13px;min-height:34px;width:100%}.pt .btn[disabled]{filter:grayscale(1);opacity:.55}`;document.head.appendChild(st)})();
function initPass(){const tl=$('tl');if(!tl||$('btnPass'))return;const b=document.createElement('button');b.className='sq';b.id='btnPass';b.setAttribute('aria-label','王国パス');
 b.innerHTML='<svg class="i" viewBox="0 0 32 32"><path d="M4 24 6 10l6 6 4-9 4 9 6-6 2 14z" fill="#ffd23f" stroke="#5a3a06" stroke-width="2" stroke-linejoin="round"/><rect x="4" y="23" width="24" height="5" rx="1.5" fill="#e0a52a" stroke="#5a3a06" stroke-width="2"/><circle cx="16" cy="18" r="2.2" fill="#e8483b"/></svg><span id="passBadge" class="badge t">!</span>';
 b.onclick=()=>{sfx('tap');openPass()};tl.insertBefore(b,$('btnMis'));passBadge()}

// ===== SNS用の録画 =====
let REC=null;
function startRec(sec){if(REC)return;const cv=$('cv');if(!cv.captureStream||!window.MediaRecorder){toast('この端末では録画できません','bad');return}
 const types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'],type=types.find(t=>MediaRecorder.isTypeSupported(t))||'';
 let rec;try{rec=new MediaRecorder(cv.captureStream(30),type?{mimeType:type,videoBitsPerSecond:6e6}:undefined)}catch(e){toast('録画を始められませんでした','bad');return}
 const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
 const tag=document.createElement('div');tag.id='recTag';tag.style.cssText='position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:60;background:rgba(200,30,30,.9);color:#fff;border-radius:20px;padding:6px 14px;font-weight:800;display:flex;gap:10px;align-items:center';document.body.appendChild(tag);
 let left=sec;const draw=()=>{tag.innerHTML=`● 録画中 ${left}秒 <button class="btn" style="padding:2px 10px;min-height:30px;font-size:13px">止める</button>`;tag.querySelector('button').onclick=()=>stop()};draw();
 const iv=setInterval(()=>{left--;if(left<=0)stop();else draw()},1000);
 function stop(){if(rec.state!=='recording')return;clearInterval(iv);rec.stop()}
 rec.onstop=()=>{tag.remove();REC=null;const blob=new Blob(chunks,{type:rec.mimeType||type||'video/webm'});const url=URL.createObjectURL(blob),ext=(blob.type.includes('mp4')?'mp4':'webm');
  const inApp=!/github\.io$/.test(location.hostname)&&location.hostname!=='localhost';
  openModal('録画できました',`<video src="${url}" controls playsinline autoplay muted loop style="width:100%;max-height:52vh;border-radius:10px;background:#000"></video><div style="display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap"><a class="btn y" id="recDl" href="${url}" download="kingdomraid.${ext}" style="text-decoration:none">保存する</a><button class="btn" id="recAgain">もう一度録る</button></div><p class="note" style="text-align:center;margin:8px 0 0">${inApp?'この画面では保存できないことがあります。スマホで遊ぶURL（ホーム画面のアプリ）から録ると保存できます。':'保存した動画を TikTok・ショート・リールに投稿できます。'+(ext==='webm'?'（iPhoneの写真に入らない時は、ファイルアプリに保存されています）':'')}</p>`,()=>URL.revokeObjectURL(url));
  $('recAgain').onclick=()=>{closeModal();startRec(sec)}};
 REC=rec;rec.start(500);toast('録画スタート！村や攻撃の見せ場をどうぞ','ok')}
