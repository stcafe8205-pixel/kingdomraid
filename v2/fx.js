/* 12/29 宝ザクザク演出と録画ボタン */
(function(){
// ===== 宝ザクザク：画面いっぱいに金貨が飛ぶ（DOMの上に重ねるcanvas）
let fc=null,fx=null,parts=[],big=null,raf=0,last=0;
function ensure(){if(fc)return;fc=document.createElement('canvas');fc.id='coinFx';fc.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:100001;pointer-events:none';document.body.appendChild(fc);fx=fc.getContext('2d');size();addEventListener('resize',size)}
function size(){if(!fc)return;const d=Math.min(2,devicePixelRatio||1);fc.width=innerWidth*d;fc.height=innerHeight*d;fx.setTransform(d,0,0,d,0,0)}
function coin(x,y,c){fx.save();fx.translate(x,y);fx.rotate(c.r);const s=Math.abs(Math.cos(c.spin))*c.s+1;
 if(c.gem){fx.fillStyle='#7ad8ff';fx.strokeStyle='#2a6a9a';fx.lineWidth=1.5;fx.beginPath();fx.moveTo(0,-c.s);fx.lineTo(s,0);fx.lineTo(0,c.s);fx.lineTo(-s,0);fx.closePath();fx.fill();fx.stroke()}
 else{fx.fillStyle='#ffd84a';fx.strokeStyle='#b8860b';fx.lineWidth=1.5;fx.beginPath();fx.ellipse(0,0,s,c.s,0,0,7);fx.fill();fx.stroke();if(s>c.s*.5){fx.fillStyle='#fff3b0';fx.beginPath();fx.ellipse(-s*.3,-c.s*.3,s*.25,c.s*.25,0,0,7);fx.fill()}}
 fx.restore()}
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;const W=innerWidth,H=innerHeight;fx.clearRect(0,0,W,H);
 for(const c of parts){c.t+=dt;c.vy+=900*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.spin+=c.vs*dt;c.r+=c.vr*dt;if(c.y>H-14&&c.vy>0){c.y=H-14;c.vy*=-.35;c.vx*=.6;if(Math.abs(c.vy)<60)c.vy=0}
  const a=c.t>c.life-.5?Math.max(0,(c.life-c.t)/.5):1;fx.globalAlpha=a;coin(c.x,c.y,c)}
 fx.globalAlpha=1;parts=parts.filter(c=>c.t<c.life);
 if(big){big.t+=dt;const k=Math.min(1,big.t/1.1),v=Math.round(big.v*(1-Math.pow(1-k,3)));const sc=big.t<.25?.6+big.t*1.8:1+Math.max(0,.08*Math.sin(big.t*10)*(1-k));const a=big.t>big.life-.4?Math.max(0,(big.life-big.t)/.4):1;
  fx.save();fx.globalAlpha=a;fx.translate(W/2,H*.38);fx.scale(sc,sc);fx.font='900 42px "M PLUS Rounded 1c",sans-serif';fx.textAlign='center';fx.textBaseline='middle';fx.lineWidth=8;fx.strokeStyle='#5a3a00';
  const t='+'+fmtY(v);fx.strokeText(t,0,0);const g=fx.createLinearGradient(0,-22,0,22);g.addColorStop(0,'#fff6b0');g.addColorStop(1,'#ffb020');fx.fillStyle=g;fx.fillText(t,0,0);
  if(big.sub){fx.font='bold 17px "M PLUS Rounded 1c",sans-serif';fx.lineWidth=5;fx.strokeText(big.sub,0,40);fx.fillStyle='#fff';fx.fillText(big.sub,0,40)}fx.restore();if(big.t>big.life)big=null}
 if(parts.length||big)raf=requestAnimationFrame(loop);else{raf=0;fx.clearRect(0,0,W,H)}}
function fmtY(v){return v>=10000?(Math.round(v/1000)/10)+'万G':v+'G'}
window.coinRain=function(amount,opt){opt=opt||{};ensure();const W=innerWidth,H=innerHeight;const n=Math.max(12,Math.min(90,Math.round(Math.sqrt(Math.max(1,amount)/1000)*3)));
 const ox=opt.x!=null?opt.x:W/2,oy=opt.y!=null?opt.y:H*.45;
 for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.2,sp=300+Math.random()*420;parts.push({x:ox+(Math.random()-.5)*30,y:oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:-Math.random()*.25,life:2.2+Math.random()*.8,s:7+Math.random()*5,spin:Math.random()*6,vs:8+Math.random()*10,r:0,vr:(Math.random()-.5)*4,gem:opt.gems&&Math.random()<.25})}
 if(amount>0&&!opt.noText)big={v:amount,t:0,life:2.6,sub:opt.sub||''};
 try{if(typeof sfx==='function'){sfx('coin');setTimeout(()=>sfx('coin'),180);setTimeout(()=>sfx('coin'),380)}}catch(e){}
 try{if(navigator.vibrate)navigator.vibrate([20,40,20])}catch(e){}
 if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};

// ===== 録画ボタン：潜入・戦闘の画面を動画にして保存
const can=typeof MediaRecorder!=='undefined'&&HTMLCanvasElement.prototype.captureStream;
let lostAt=0,btn=null,on=false,rec=null,curCv=null,chunks=[],clips=[],t0=0;
function mime(){const L=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];for(const m of L)if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))return m;return''}
function activeCv(){return document.getElementById('battleCv')||document.getElementById('stealthCv')}
function startOn(cv){try{const st=cv.captureStream(30),m=mime();rec=new MediaRecorder(st,m?{mimeType:m,videoBitsPerSecond:2500000}:{});chunks=[];curCv=cv;
 rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};rec.onstop=()=>{if(chunks.length){const type=chunks[0].type||m||'video/webm';clips.push({url:URL.createObjectURL(new Blob(chunks,{type})),ext:/mp4/.test(type)?'mp4':'webm',kind:cv.id==='battleCv'?'ボス戦':'潜入'})}chunks=[];};rec.start(500)}catch(e){console.warn('rec',e);rec=null;on=false;draw()}}
function stopRec(){if(rec&&rec.state!=='inactive'){try{rec.stop()}catch(e){}}rec=null;curCv=null}
function draw(){if(!btn)return;const sec=on?Math.floor((performance.now()-t0)/1000):0;btn.innerHTML=on?`<span style="color:#ff4a4a">●</span> ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')} 止める`:'<span style="color:#ff4a4a">●</span> 録画';btn.style.background=on?'rgba(120,10,10,.85)':'rgba(20,20,40,.75)'}
function showClips(){if(!clips.length)return;const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;font-family:"M PLUS Rounded 1c",sans-serif';
 const d=new Date(),tag=`${d.getMonth()+1}${String(d.getDate()).padStart(2,'0')}_${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}`;
 box.innerHTML=`<div style="background:#fff8e8;border:3px solid #c08a30;border-radius:16px;padding:16px 18px;max-width:420px;width:88%;text-align:center"><div style="font-weight:900;font-size:18px;margin-bottom:6px">🎬 録画できた！</div><div style="font-size:13px;color:#555;margin-bottom:10px">保存して、SNSやLINEで見せよう</div>${clips.map((c,i)=>`<a download="kaitoudan_${tag}_${i+1}.${c.ext}" href="${c.url}" style="display:block;margin:6px 0;padding:10px;border-radius:12px;background:#3a6ad0;color:#fff;font-weight:bold;text-decoration:none">💾 ${c.kind}の動画を保存（${i+1}）</a>`).join('')}<button style="margin-top:8px;padding:8px 20px;border-radius:12px;border:0;background:#888;color:#fff;font-weight:bold">とじる</button></div>`;
 box.querySelector('button').onclick=()=>box.remove();document.body.appendChild(box)}
function toggle(e){e&&e.stopPropagation();if(!on){on=true;t0=performance.now();clips.forEach(c=>URL.revokeObjectURL(c.url));clips=[];const cv=activeCv();if(cv)startOn(cv)}else{on=false;stopRec();setTimeout(showClips,700)}draw()}
function tick(){const cv=activeCv();
 if(!can){return}
 if(cv&&!btn){btn=document.createElement('button');btn.id='recBtn';btn.style.cssText='position:fixed;left:8px;top:78px;z-index:100000;border:2px solid #fff6;color:#fff;border-radius:14px;padding:4px 10px;font:bold 12px "M PLUS Rounded 1c",sans-serif';btn.addEventListener('pointerdown',e=>e.stopPropagation());btn.onclick=toggle;document.body.appendChild(btn);draw()}
 if(!cv&&btn&&!on){btn.remove();btn=null}
 if(on){if(cv!==curCv){stopRec();if(cv)startOn(cv)}if(!cv){lostAt=lostAt||performance.now();if(performance.now()-lostAt>1500){on=false;stopRec();setTimeout(showClips,700);if(btn){btn.remove();btn=null}}}else lostAt=0;draw()}}
setInterval(tick,400);
window._rec={get on(){return on},get clips(){return clips.length},toggle,can:!!can};
})();
