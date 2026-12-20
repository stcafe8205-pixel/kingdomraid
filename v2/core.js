/* ===== v2 core：状態・セーブ・共通UI・音 ===== */
'use strict';
const KEY2='kr2';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const now=()=>Date.now()/1000;
function fmt(n){n=Math.round(n);const s=n<0?'-':'';n=Math.abs(n);if(n>=1e8)return s+(n/1e8).toFixed(n>=1e9?0:1)+'億';if(n>=1e4)return s+(n/1e4).toFixed(n>=1e6?0:1).replace(/\.0$/,'')+'万';return s+n}
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// --- 状態
function newState(){return{v:2,gold:5000000,gems:300,month:0,last:now(),hourSec:3600,rep:3,repHist:[],blds:[],staff:[],apps:[],used:[],nid:1,
  story:{seen:{}},heists:0,reviews:[],reports:[],debtM:0,sound:true,music:true,hello:0,tut:0,sbest:{},raids:0,btl:{},mat:0,plv:1,own:['yota','junichi','komugi','chika','yoiboshi'],party:['yota','junichi','komugi','chika'],joined:{},lb:{},bond:{},pity:0,pulls:0,firstClr:{}}}
function migrate(s){const d=newState();for(const k in d)if(s[k]===undefined)s[k]=d[k];return s}
function load(){try{const r=localStorage.getItem(KEY2);if(r){const s=JSON.parse(r);if(s&&s.v===2)return migrate(s)}}catch(e){}return newState()}
let S=load();window.S=S;
function save(){try{localStorage.setItem(KEY2,JSON.stringify(S))}catch(e){}}
function resetAll(){localStorage.removeItem(KEY2);location.reload()}

// --- トースト・モーダル
function toast(msg,cls=''){const t=$('toast');const d=document.createElement('div');d.className='ts '+cls;d.innerHTML=msg;t.appendChild(d);while(t.children.length>3)t.firstChild.remove();setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),300)},2400)}
let modalClose=null;
function openModal(title,body,onClose){const m=$('mod');m.innerHTML=`<div class="pn"><h2>${title}</h2><button class="x" id="mX" aria-label="閉じる">✕</button><div class="pb" id="mB">${body}</div></div>`;m.style.display='flex';modalClose=onClose||null;$('mX').onclick=closeModal;m.onpointerdown=e=>{if(e.target===m)closeModal()}}
function closeModal(){const m=$('mod');if(m.style.display==='none')return;m.style.display='none';m.innerHTML='';const f=modalClose;modalClose=null;if(f)f()}
function confirmBox(html,yes,okLabel='OK'){const box=document.createElement('div');box.className='cbox';box.innerHTML=`<div class="pn" style="width:min(440px,92vw)"><h2>確認</h2><div class="pb" style="text-align:center;line-height:1.7">${html}<div style="display:flex;gap:10px;justify-content:center;margin-top:14px"><button class="btn r" data-n>やめる</button><button class="btn y" data-y>${okLabel}</button></div></div></div>`;document.body.appendChild(box);box.querySelector('[data-n]').onclick=()=>box.remove();box.querySelector('[data-y]').onclick=()=>{box.remove();yes()}}

// --- 音（合成）
let AC=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='sine',v=.12,f2,delay=0){const a=ac();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
function sfx(n){if(!S.sound)return;try{switch(n){
 case'tap':tone(660,.06,'triangle',.08);break;
 case'coin':tone(988,.07,'square',.06);tone(1319,.12,'square',.06,0,.07);break;
 case'ok':tone(523,.1,'triangle',.1);tone(784,.16,'triangle',.1,0,.1);break;
 case'bad':tone(220,.18,'sawtooth',.07,160);break;
 case'peel':tone(1800,.05,'square',.05,600);tone(300,.12,'sawtooth',.06,120,.04);break;
 case'stamp':tone(90,.25,'square',.15,50);break;
 case'shine':[784,988,1175,1568].forEach((f,i)=>tone(f,.18,'triangle',.07,0,i*.07));break;
 case'alarm':tone(880,.2,'square',.06,660);break;
 case'step':tone(140,.04,'triangle',.04);break;
 case'build':tone(330,.08,'square',.06);tone(392,.08,'square',.06,0,.09);tone(523,.15,'square',.06,0,.18);break;
}}catch(e){}}
document.addEventListener('pointerdown',()=>ac(),{once:true});
