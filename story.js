/* ===== 物語（会話シーン）と朝の評定 ===== */

// --- 立ち絵：p_名前.webp が届いたらそれを使う。なければ仮（ミアは看板娘の絵、他はシルエット）
const CAST={
  mia:{n:'ミア',img:'a/p_mia.webp',alt:'a/guide.webp',c:'#e8483b'},
  king:{n:'最後の王',img:'a/p_king.webp',c:'#c99a2e'},
  serena:{n:'？？？',img:'a/p_serena.webp',c:'#58a8ff'},
  witch:{n:'見習い魔女',img:'a/p_witch.webp',alt:'a/witch.webp',c:'#9a5ad8'},
  garudo:{n:'剣王ガルド',img:'a/p_garudo.webp',c:'#c0392b'},
  yabako:{n:'ローザ',img:'a/p_yabako.webp',c:'#e0489a'},
  '':{n:'',c:'#888'}
};
const BGS={
  fall:'radial-gradient(ellipse at 50% 110%,#ff7a2a 0,#a8261a 30%,#3a0d0a 70%,#120404 100%)',
  village:'linear-gradient(#8fd0ff 0,#cfeaff 45%,#8cc85a 46%,#5a9a34 100%)',
  night:'linear-gradient(#0c1438 0,#24306a 55%,#1a2a1a 56%,#0e1a0e 100%)',
  ruin:'linear-gradient(#3a3a44 0,#6a6a72 55%,#2a2a2a 56%,#141414 100%)',
  hall:'linear-gradient(#5a3a22 0,#8a5a32 50%,#3a2414 51%,#2a1a0e 100%)'
};
const STORY={
  open:{title:'とある王国の、最後の日',lines:[
    {bg:'ruin',w:'',t:'――とある王国の、最後の日。'},
    {w:'',t:'王は、家臣ローザの給料を上げた。<br>「これで、もっと頑張ってくれるはずだ」と信じて。'},
    {w:'yabako',t:'えー、王さま太っ腹〜♪<br>じゃ、来月から隣の国で働きまーす。みんなも連れてくね！'},
    {w:'',t:'民の8割が、ローザについていった。<br>城には、王ひとりが残された。'},
    {w:'',t:'ヤバいやつというのは――<br>給料を上げようが、ヤバいままなのだ……'},
    {w:'',t:'<div style="text-align:center;font-size:clamp(26px,6vw,44px);color:#ff4a4a;letter-spacing:.12em;text-shadow:0 3px 0 #000">BAD END</div><div style="text-align:center">王国、消滅。</div>'},
    {w:'',t:'のちに人々は、彼女をこう呼んだ。<br><span style="font-size:1.4em;color:#ff7ab0">――「ヤバ子」と。</span>'},
    {bg:'night',w:'',t:'……これは、ありえたかもしれない未来。'},
    {w:'',t:'人を見る目を持つ王だけが、国を大きくできる。<br>さあ、あなたの物語を始めよう。'}
  ]},
  ch0:{title:'序章　王冠のかけら',lines:[
    {bg:'fall',w:'',t:'アストレア王国、最後の夜。<br>城は燃え、空は赤く染まっていた。'},
    {w:'king',t:'……そこの者。名は問わぬ。顔を上げよ。'},
    {w:'king',t:'これは「王冠のかけら」だ。<br>王家の宝ではない。民の願いを受けとめる器だ。'},
    {w:'',t:'城の下働きにすぎないあなたには、王の言葉の意味が分からなかった。'},
    {w:'king',t:'アストレアの王は、血では決まらぬ。<br>民に選ばれた者が、王になる。'},
    {w:'king',t:'……この国の民を、頼む。'},
    {w:'',t:'炎の中、あなたはかけらを胸に、城を抜け出した。'},
    {bg:'village',w:'mia',t:'あっ、気がつきました！？<br>よかったぁ……三日も眠ってたんですよ！'},
    {w:'mia',t:'わたし、ミアです。お城でメイドをしてました。<br>あなたのこと覚えてます。厨房でいつも一番遅くまで働いてた人！'},
    {w:'mia',t:'ここは国のはずれの小さな村です。<br>逃げてきた人たちが、少しずつ集まってきてて……'},
    {w:'mia',t:'えっ……それ、王冠のかけら！？<br>王さまが……あなたに？'},
    {w:'mia',t:'……決めました。<br>今日からあなたが、わたしたちの王さまです！'},
    {w:'',t:'家柄もない。兵もない。<br>あるのは小さな村と、託された想いだけ。'},
    {bg:'night',w:'serena',t:'……下働きが、王を名乗る？<br>ふざけないで。アストレアの王冠は、わたしのものよ。'},
    {bg:'village',w:'mia',t:'まずは村を立て直しましょう、王さま！<br>建物をタップすると強化できますよ。兵がそろったら「攻撃」へ！'}
  ]}
};

function storyBoot(done){const first=!S.hello;const q=['open','ch0'].filter(k=>!stSeen().seen[k]);if(!q.length){done(false);return}
  const step=()=>{const k=q.shift();if(!k){done(first);return}playStory(k,step)};setTimeout(step,400)}
function stSeen(){if(!S.story)S.story={seen:{}};return S.story}
function playStory(id,onEnd){const ch=STORY[id];if(!ch)return;guideHide&&guideHide();
  let i=0,bg='village';const el=document.createElement('div');el.id='vn';
  el.innerHTML=`<div class="vn-bg"></div><div class="vn-ch"><div class="vn-title t">${ch.title}</div></div><img class="vn-p" alt=""><div class="vn-sil"></div><div class="vn-box"><div class="vn-name t"></div><div class="vn-tx"></div><div class="vn-next">▼</div></div><button class="vn-skip t">スキップ ▶▶</button>`;
  document.body.appendChild(el);const $q=s=>el.querySelector(s);
  const show=()=>{const L=ch.lines[i];if(L.bg)bg=L.bg;$q('.vn-bg').style.background=BGS[bg];const c=CAST[L.w]||CAST[''];
    $q('.vn-name').textContent=c.n;$q('.vn-name').style.display=c.n?'inline-block':'none';$q('.vn-name').style.background=c.c;$q('.vn-tx').innerHTML=L.t;
    const p=$q('.vn-p'),sil=$q('.vn-sil');p.style.display='none';sil.style.display='none';
    if(L.w){const tryImg=(src,fb)=>{p.onerror=()=>{if(fb)tryImg(fb,null);else{p.style.display='none';sil.style.display='block'}};p.onload=()=>{p.style.display='block'};p.src=src};tryImg(c.img,c.alt||null)}
    $q('.vn-tx').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220})};
  const end=()=>{el.remove();stSeen().seen[id]=1;save();onEnd&&onEnd()};
  const next=()=>{i++;if(i>=ch.lines.length)end();else{sfx&&sfx('tap');show()}};
  setTimeout(()=>{$q('.vn-ch').style.opacity=0;setTimeout(()=>{$q('.vn-ch').style.display='none'},600)},1400);
  el.onclick=e=>{if(e.target.closest('.vn-skip'))return;if($q('.vn-ch').style.display!=='none'){$q('.vn-ch').style.display='none';return}next()};
  $q('.vn-skip').onclick=end;show()}

// --- 朝の評定（毎日3つの相談に決裁） ---
const HYO=[
 {w:'商人ギルドの使い',t:'「村に市場を開かせてください。売り上げの一部は納めます」',a:['許可する',{gold:3,com:2,trust:-1},'市場がにぎわい、ゴールドが入った。少し騒がしくなった。'],b:['まだ早い',{trust:1},'村人は静かな暮らしに安心した。']},
 {w:'老兵',t:'「若い者に剣を教えたい。訓練場の薪を分けてもらえますかな」',a:['薪を渡す',{mana:-1,mil:2},'若者たちの目つきが変わってきた。'],b:['畑を優先',{mana:2},'畑が広がり、マナの実りが増えた。']},
 {w:'見習い魔女',t:'「マナの井戸、ちょっと改造してみてもいいですか！？たぶん大丈夫です！」',a:['任せてみる',{mana:3,mag:2,trust:-1},'少し爆発したが、マナがあふれ出した。'],b:['危ないのでダメ',{trust:1},'魔女は口をとがらせたが、村は平和だった。']},
 {w:'ミア',t:'「王さま、逃げてきた家族がいます。食べ物を分けてあげてもいいですか？」',a:['迎え入れる',{gold:-1,trust:3},'家族は涙を流して喜び、村の仲間になった。'],b:['余裕がない',{gold:1,trust:-2},'ミアはさみしそうにうなずいた。']},
 {w:'旅の吟遊詩人',t:'「王さまの物語を歌にして、各地で広めましょうか？」',a:['歌ってもらう',{gold:-1,trust:2,gems:3},'歌が評判を呼び、竜晶石を持った旅人が訪れた。'],b:['目立つのはまだ早い',{mil:1},'村は静かに力をたくわえた。']},
 {w:'農夫',t:'「森を切り開けば畑が倍になります。ただ、森の民がいい顔をしないかも」',a:['切り開く',{gold:2,mana:2,trust:-1},'畑が広がった。森のほうから冷たい視線を感じる。'],b:['森は残す',{trust:2,mag:1},'森の精霊が喜んだのか、井戸が少し光った。']},
 {w:'鍛冶屋',t:'「良い鉄が手に入りました。剣にしますか、鍬（くわ）にしますか」',a:['剣にする',{mil:3},'兵たちの装備が整った。'],b:['鍬にする',{gold:2,com:1},'畑仕事がはかどり、稼ぎが増えた。']},
 {w:'商人ギルドの使い',t:'「隣の町との交易路を作りませんか。護衛の兵を少しお借りしたい」',a:['兵を出す',{gold:4,com:2,mil:-1},'交易が始まり、金貨が流れこんできた。'],b:['兵は出せない',{mil:1},'守りは固いまま。商人は肩をすくめた。']},
 {w:'村の子ども',t:'「王さま！文字を習いたい！学び舎を作って！」',a:['作ろう',{gold:-2,mag:2,trust:2},'子どもたちの笑い声が村に響いた。'],b:['今は我慢して',{gold:1},'子どもは少しがっかりして走っていった。']},
 {w:'老兵',t:'「近くの盗賊団が村をうかがっています。先に叩きますか？」',a:['討伐に出る',{gold:2,mil:2,trust:-1},'盗賊を追い払い、奪われた金品を取り戻した。'],b:['守りを固める',{mil:1,trust:1},'村人は安心して眠れた。']},
 {w:'見習い魔女',t:'「師匠の古い本が見つかりました！研究所で読んでもいいですか？」',a:['読ませる',{mana:-1,mag:3},'魔女はひと晩で新しい呪文の手がかりを見つけた。'],b:['あとにして',{mana:1},'本は棚にしまわれた。']},
 {w:'ミア',t:'「村のみんなでお祭りをしたいって声があるんです！」',a:['盛大にやろう',{gold:-2,trust:3,gems:2},'村は笑顔であふれた。旅人がお祝いをくれた。'],b:['質素にいこう',{gold:1,trust:1},'ささやかだけど温かいお祭りになった。']}
];
const NAT=[['com','商','#e0a52a'],['mil','武','#c0392b'],['mag','魔','#7a3fd0'],['trust','民の信頼','#3a9a3a']];
function hyoSt(){const d=dToday();if(!S.hyo||S.hyo.d!==d){const idx=[];const pool=HYO.map((_,i)=>i);while(idx.length<3&&pool.length)idx.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);S.hyo={d,idx,done:{}}}if(!S.nat)S.nat={com:0,mil:0,mag:0,trust:0};return S.hyo}
function hyoLeft(){const h=hyoSt();return h.idx.filter(i=>!(i in h.done)).length}
function hyoBadge(){const b=$('hyoBadge');if(b){const n=hyoLeft();b.textContent=n;b.style.display=n?'grid':'none'}}
function hyoUnit(){return Math.max(1,hqLv())*60}
function hyoFx(fx){const out=[];for(const k in fx){const v=fx[k];if(k==='gold'||k==='mana'){const n=Math.abs(v)*hyoUnit();if(v>0){gain(k,n);out.push(`${k==='gold'?'ゴールド':'マナ'}+${fmt(n)}`)}else{S[k]=Math.max(0,S[k]-n);out.push(`${k==='gold'?'ゴールド':'マナ'}-${fmt(n)}`)}}else if(k==='gems'){gainGem(v);out.push(`竜晶石+${v}`)}else{S.nat[k]=(S.nat[k]||0)+v;const nm=NAT.find(x=>x[0]===k)[1];out.push(`${nm}${v>0?'+':''}${v}`)}}return out.join('　')}
function hyoFxLabel(fx){return Object.keys(fx).map(k=>{const v=fx[k];const nm=k==='gold'?'ゴールド':k==='mana'?'マナ':k==='gems'?'竜晶石':NAT.find(x=>x[0]===k)[1];return `<span class="fx ${v>0?'up':'dn'}">${nm}${v>0?'↑':'↓'}</span>`}).join('')}
function openHyo(){const h=hyoSt(),n=S.nat;
  const bars=NAT.map(([k,nm,c])=>`<div class="nb"><span>${nm}</span><b style="color:${c}">${n[k]||0}</b></div>`).join('');
  const cards=h.idx.map(i=>{const c=HYO[i],dn=h.done[i];return `<div class="hc${dn!=null?' done':''}"><div class="hw">${c.w}</div><div class="ht">${c.t}</div>${dn!=null?`<div class="hr">→ ${c[dn?'b':'a'][0]}：${c[dn?'b':'a'][2]}</div>`:`<div class="hb"><button class="btn y" data-h="${i}" data-c="0">${c.a[0]}<br>${hyoFxLabel(c.a[1])}</button><button class="btn" data-h="${i}" data-c="1">${c.b[0]}<br>${hyoFxLabel(c.b[1])}</button></div>`}</div>`}).join('');
  openModal('朝の評定',`<div class="hy-note">家臣たちが相談に来ています。王さまの決断が、国の性格を形づくります。</div><div class="nbar">${bars}</div><div class="hlist">${cards}</div>`);
  $('mod').querySelector('.hlist').onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;const i=+b.dataset.h,c=+b.dataset.c;if(i in h.done)return;const cs=HYO[i],opt=cs[c?'b':'a'];h.done[i]=c;const msg=hyoFx(opt[1]);if(typeof passAdd==='function')passAdd(3,'hyo');save();updateHUD();hyoBadge();sfx('coin');toast(msg,'ok');const sc=$('mod').querySelector('.hlist').scrollTop;openHyo();$('mod').querySelector('.hlist').scrollTop=sc;if(!hyoLeft())setTimeout(()=>toast('今日の評定はおしまい。また明日！','ok'),900)}}

// --- ボタンとスタイル
(function(){const st=document.createElement('style');st.textContent=`
#vn{position:fixed;inset:0;z-index:80;overflow:hidden;cursor:pointer;user-select:none}
.vn-bg{position:absolute;inset:0;transition:background .6s}
.vn-ch{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.75);z-index:5;transition:opacity .6s}
.vn-title{font-size:clamp(24px,5vw,40px);color:#ffe7a8;letter-spacing:.1em;text-shadow:0 2px 0 #000}
.vn-p{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:96%;max-width:70%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 6px 12px rgba(0,0,0,.4));animation:vnin .3s ease-out}
.vn-sil{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(34vh,260px);height:86%;background:radial-gradient(ellipse 38% 16% at 50% 13%,rgba(10,10,20,.85) 98%,transparent 100%),radial-gradient(ellipse 50% 60% at 50% 72%,rgba(10,10,20,.85) 98%,transparent 100%)}
.vn-box{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;width:min(820px,94%);min-height:28%;background:rgba(20,14,8,.86);border:3px solid #c99a2e;border-radius:16px;padding:14px 20px 18px;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.5)}
.vn-name{position:absolute;top:-18px;left:18px;padding:4px 16px;border-radius:10px;font-size:16px;color:#fff;border:2px solid #fff}
.vn-tx{font-size:clamp(15px,2.4vw,19px);line-height:1.65;margin-top:6px}
.vn-next{position:absolute;right:16px;bottom:6px;color:#ffd23f;animation:vnb 1s infinite alternate}
.vn-skip{position:absolute;top:10px;right:12px;z-index:6;background:rgba(0,0,0,.5);color:#fff;border:2px solid rgba(255,255,255,.5);border-radius:20px;padding:6px 14px;font-size:13px;cursor:pointer}
@keyframes vnin{from{opacity:0;transform:translate(-50%,10px)}}@keyframes vnb{to{transform:translateY(4px)}}
.hy-note{font-size:13px;opacity:.85;margin-bottom:6px}
.nbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}.nb{background:rgba(120,80,30,.1);border-radius:10px;padding:4px 10px;font-size:13px;display:flex;gap:6px;align-items:center}.nb b{font-size:17px}
.hlist{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto}
.hc{background:rgba(120,80,30,.08);border:2px solid rgba(120,80,30,.25);border-radius:12px;padding:8px 12px}.hc.done{opacity:.6}
.hw{font-weight:800;color:#8a4a14;font-size:14px}.ht{margin:2px 0 6px}.hr{font-size:13px}
.hb{display:flex;gap:8px;flex-wrap:wrap}.hb .btn{flex:1 1 140px;font-size:14px;line-height:1.3;padding:6px 10px}
.fx{display:inline-block;font-size:12px;border-radius:6px;padding:0 6px;margin:2px 2px 0;background:rgba(40,20,0,.55)}.fx.up{color:#eaffd8}.fx.dn{color:#ffd0c8}
#lcol{position:fixed;left:calc(env(safe-area-inset-left) + 10px);top:64px;display:flex;flex-direction:column;gap:8px;z-index:10}
`;document.head.appendChild(st)})();
function initStoryUI(){if($('lcol'))return;const col=document.createElement('div');col.id='lcol';col.className='o';
  col.innerHTML=`<button class="sq" id="btnHyo" aria-label="朝の評定"><svg class="i" viewBox="0 0 32 32"><rect x="6" y="4" width="20" height="24" rx="2" fill="#f3e2b8" stroke="#5a3a06" stroke-width="2"/><path d="M10 10h12M10 15h12M10 20h7" stroke="#8a5a20" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="23" r="4" fill="#c0392b" stroke="#5a1206" stroke-width="1.5"/></svg><span id="hyoBadge" class="badge t">3</span></button><button class="sq" id="btnStory" aria-label="物語"><svg class="i" viewBox="0 0 32 32"><path d="M4 7c5-2 9-1 12 2 3-3 7-4 12-2v19c-5-2-9-1-12 2-3-3-7-4-12-2z" fill="#58a8ff" stroke="#0b3570" stroke-width="2" stroke-linejoin="round"/><path d="M16 9v19" stroke="#0b3570" stroke-width="2"/></svg></button>`;
  ($('home')||document.body).appendChild(col);$('btnHyo').onclick=()=>{sfx('tap');openHyo()};$('btnStory').onclick=()=>{sfx('tap');openStoryList()};hyoBadge()}
function openStoryList(){const sn=stSeen().seen;openModal('物語',`<div style="display:flex;flex-direction:column;gap:8px">${Object.keys(STORY).map(k=>`<button class="btn${sn[k]?'':' y'}" data-s="${k}">${STORY[k].title}${sn[k]?'（もう一度読む）':'（NEW）'}</button>`).join('')}<div class="note" style="text-align:center">第1章「辺境の村」は近日公開</div></div>`);
  $('mod').querySelector('.pn').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;closeModal();playStory(b.dataset.s)}}
