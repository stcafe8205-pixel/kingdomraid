'use strict';
/* ===== 描画の部品（斜め見下ろし） ===== */
let X; // 今描いているcanvasのctx
const IMG={};
function P(gx,gy,z=0){return[(gx-gy)*TW/2,(gx+gy)*TH/2-z]}
const _sh={};
function sh(hex,a){const k=hex+a;if(_sh[k])return _sh[k];let c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255;
 if(a>0){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}else{r*=1+a;g*=1+a;b*=1+a}return _sh[k]=`rgb(${r|0},${g|0},${b|0})`}
function poly(p,fill,stroke,lw=1){X.beginPath();X.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)X.lineTo(p[i][0],p[i][1]);X.closePath();if(fill){X.fillStyle=fill;X.fill()}if(stroke){X.strokeStyle=stroke;X.lineWidth=lw;X.lineJoin='round';X.stroke()}}
function box(x0,y0,x1,y1,z0,z1,c,o={}){const st=o.st||sh(c,-.6);
 poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],o.l||sh(c,-.08),st,.9);
 poly([P(x1,y1,z0),P(x1,y0,z0),P(x1,y0,z1),P(x1,y1,z1)],o.r||sh(c,-.3),st,.9);
 poly([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],o.t||sh(c,.14),st,.9)}
function pyr(x0,y0,x1,y1,z,h,c){const a=P((x0+x1)/2,(y0+y1)/2,z+h),st=sh(c,-.6);
 poly([P(x0,y0,z),P(x1,y0,z),a],sh(c,.02),st,.9);poly([P(x0,y0,z),P(x0,y1,z),a],sh(c,.22),st,.9);
 poly([P(x0,y1,z),P(x1,y1,z),a],sh(c,-.04),st,.9);poly([P(x1,y0,z),P(x1,y1,z),a],sh(c,-.3),st,.9)}
function gable(x0,y0,x1,y1,z,h,c,endC){const m=(y0+y1)/2,st=sh(c,-.6);
 poly([P(x0,y0,z),P(x1,y0,z),P(x1,m,z+h),P(x0,m,z+h)],sh(c,.15),st,.9);
 poly([P(x0,y1,z),P(x1,y1,z),P(x1,m,z+h),P(x0,m,z+h)],sh(c,-.06),st,.9);
 poly([P(x1,y0,z),P(x1,y1,z),P(x1,m,z+h)],endC?sh(endC,-.3):sh(c,-.35),st,.9)}
function faceL(x0,x1,y,z0,z1,c,st){poly([P(x0,y,z0),P(x1,y,z0),P(x1,y,z1),P(x0,y,z1)],c,st||null,1)}
function faceR(y0,y1,x,z0,z1,c,st){poly([P(x,y1,z0),P(x,y0,z0),P(x,y0,z1),P(x,y1,z1)],c,st||null,1)}
function archL(x0,x1,y,z0,z1,c){const[ax,ay]=P(x0,y,z0),[bx,by]=P(x1,y,z0),[cx,cy]=P(x1,y,z1),[dx,dy]=P(x0,y,z1),mx=(cx+dx)/2,my=(cy+dy)/2-(z1-z0)*.28;
 X.beginPath();X.moveTo(ax,ay);X.lineTo(bx,by);X.lineTo(cx,cy);X.quadraticCurveTo(mx+ (cx-dx)*.1,my,mx,my);X.quadraticCurveTo(mx-(cx-dx)*.1,my,dx,dy);X.closePath();X.fillStyle=c;X.fill();X.strokeStyle='rgba(0,0,0,.5)';X.lineWidth=1;X.stroke()}
const R2=.7071;
function cyl(cx,cy,r,z0,z1,c,top){const[x,y0]=P(cx,cy,z0),y1=y0-(z1-z0),rx=r*TW*R2,ry=r*TH*R2;
 const g=X.createLinearGradient(x-rx,0,x+rx,0);g.addColorStop(0,sh(c,.05));g.addColorStop(.32,sh(c,.25));g.addColorStop(1,sh(c,-.5));
 X.beginPath();X.ellipse(x,y0,rx,ry,0,0,Math.PI);X.lineTo(x-rx,y1);X.ellipse(x,y1,rx,ry,0,Math.PI,2*Math.PI);X.closePath();X.fillStyle=g;X.fill();X.strokeStyle=sh(c,-.6);X.lineWidth=.9;X.stroke();
 X.beginPath();X.ellipse(x,y1,rx,ry,0,0,7);X.fillStyle=top||sh(c,.18);X.fill();X.stroke()}
function cone(cx,cy,r,z,h,c){const[x,y]=P(cx,cy,z),rx=r*TW*R2,ry=r*TH*R2;const g=X.createLinearGradient(x-rx,0,x+rx,0);g.addColorStop(0,sh(c,.1));g.addColorStop(.35,sh(c,.3));g.addColorStop(1,sh(c,-.45));
 X.beginPath();X.ellipse(x,y,rx,ry,0,0,Math.PI);X.lineTo(x,y-h);X.closePath();X.fillStyle=g;X.fill();X.strokeStyle=sh(c,-.6);X.lineWidth=.9;X.stroke()}
function ball(cx,cy,z,r,c,sq=1){const[x,y]=P(cx,cy,z),rr=r*TW*.5;const g=X.createRadialGradient(x-rr*.35,y-rr*.4,rr*.1,x,y,rr*1.05);g.addColorStop(0,sh(c,.45));g.addColorStop(.5,c);g.addColorStop(1,sh(c,-.5));
 X.beginPath();X.ellipse(x,y,rr,rr*sq,0,0,7);X.fillStyle=g;X.fill();X.strokeStyle=sh(c,-.6);X.lineWidth=.8;X.stroke()}
function rock(cx,cy,z,r,c,seed){const[x,y]=P(cx,cy,z),rr=r*TW*.5;X.beginPath();for(let i=0;i<7;i++){const a=i/7*6.283,k=.78+.22*Math.sin(seed*13.7+i*2.3);X.lineTo(x+Math.cos(a)*rr*k,y+Math.sin(a)*rr*k*.78)}X.closePath();
 const g=X.createLinearGradient(x-rr,y-rr,x+rr,y+rr);g.addColorStop(0,sh(c,.3));g.addColorStop(1,sh(c,-.4));X.fillStyle=g;X.fill();X.strokeStyle=sh(c,-.6);X.lineWidth=.9;X.stroke()}
function glow(x,y,r,c,a=1){X.save();X.globalCompositeOperation='lighter';X.globalAlpha=a;const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.beginPath();X.arc(x,y,r,0,7);X.fill();X.restore()}
function flame(x,y,s,t){for(const[c,k,o]of[['#ff5a1a',1,0],['#ffa21a',.72,1.3],['#fff1a0',.42,2.1]]){const w=s*k,h=s*1.7*k*(1+.12*Math.sin(t*14+o));X.beginPath();X.moveTo(x-w*.55,y);X.quadraticCurveTo(x-w*.6,y-h*.5,x+Math.sin(t*9+o)*w*.2,y-h);X.quadraticCurveTo(x+w*.6,y-h*.5,x+w*.55,y);X.closePath();X.fillStyle=c;X.fill()}glow(x,y-s*.6,s*2.6,'rgba(255,150,40,.5)')}
function flag(gx,gy,z,len,c,t){const[x,y]=P(gx,gy,z);X.strokeStyle='#4a3020';X.lineWidth=2;X.beginPath();X.moveTo(x,y);X.lineTo(x,y-len);X.stroke();
 X.beginPath();X.moveTo(x,y-len);for(let i=0;i<=6;i++){const u=i/6;X.lineTo(x+u*16,y-len+Math.sin(t*5+u*4)*2.2*u)}for(let i=6;i>=0;i--){const u=i/6;X.lineTo(x+u*16,y-len+10+Math.sin(t*5+u*4)*2.2*u)}X.closePath();X.fillStyle=c;X.fill();X.strokeStyle=sh(c,-.5);X.lineWidth=.8;X.stroke();
 ball(gx,gy,z+len+2,.06,'#ffd23f')}
function torch(gx,gy,z,t){box(gx-.05,gy-.05,gx+.05,gy+.05,z,z+12,'#5a3416');const[x,y]=P(gx,gy,z+12);flame(x,y,4,t)}
function lvc(lv,a){return a[Math.min(a.length,Math.max(1,lv))-1]}
function shadow(x,y,s){X.fillStyle='rgba(20,35,10,.28)';poly([P(x+.15,y+.1),P(x+s+.45,y+.1),P(x+s+.45,y+s+.15),P(x+.15,y+s+.15)],'rgba(20,35,10,.25)')}
function padD(x,y,s,c,ins=.06){poly([P(x+ins,y+ins),P(x+s-ins,y+ins),P(x+s-ins,y+s-ins),P(x+ins,y+s-ins)],c,'rgba(0,0,0,.18)',1)}
function hpBar(x,y,w,f,col){X.fillStyle='rgba(0,0,0,.65)';X.fillRect(x-w/2-1,y-1,w+2,7);X.fillStyle=col||(f>.5?'#62d33f':f>.25?'#ffd23f':'#e8483b');X.fillRect(x-w/2,y,w*f,5)}
function sprite(k,x,y,h,flip,alpha=1){const im=IMG[k];if(!im)return;const w=h*im.width/im.height;X.save();X.globalAlpha=alpha;X.translate(x,y);if(flip)X.scale(-1,1);X.drawImage(im,-w/2,-h,w,h);X.restore()}

/* ===== 建物 ===== */
// b:{t,x,y,lv,up,st,...}  o:{t:時間, full:たまり具合0-1, ang, army:[], fire}
function drawB(b,o){const t=o.t||0,x=b.x,y=b.y,d=B[b.t],s=d.s,lv=b.lv,L=Math.max(1,lv);
 if(o.rubble){drawRubble(b);return}
 if(b.t!=='wall'&&b.t!=='bomb'&&b.t!=='bigbomb'){const i=.04;poly([P(x+i,y+i),P(x+s-i,y+i),P(x+s-i,y+s-i),P(x+i,y+s-i)],'rgba(30,85,15,.32)','rgba(25,70,10,.45)',1.5);shadow(x,y,s)}
 if(lv===0){padD(x,y,s,'#9b7a4a');box(x+.5,y+.5,x+s-.5,y+s-.5,0,8,'#b08a58');crates(x,y,s);scaffold(x,y,s,30,t);return}
 const F=ART[b.t];if(F)F(x,y,L,b,o,t);
 if(b.up&&!o.noScaf)scaffold(x,y,s,s>=3?44:28,t)}
function crates(x,y,s){box(x+.3,y+s-.8,x+.8,y+s-.3,0,12,'#a8743f');box(x+s-.8,y+.3,x+s-.3,y+.8,0,12,'#a8743f');box(x+s-.9,y+s-1,x+s-.35,y+s-.45,0,10,'#9a6a36')}
function scaffold(x,y,s,h,t){X.save();X.globalAlpha=.9;const c='#d8a35a';const pts=[[x+.25,y+.25],[x+s-.25,y+.25],[x+s-.25,y+s-.25],[x+.25,y+s-.25]];X.strokeStyle=c;X.lineWidth=2.2;X.lineCap='round';
 for(const[a,bb]of pts){const p=P(a,bb,0),q=P(a,bb,h);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}
 for(const z of[h*.5,h]){X.beginPath();for(let i=0;i<=4;i++){const[a,bb]=pts[i%4],p=P(a,bb,z);i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1])}X.stroke()}
 X.restore();const[hx,hy]=P(x+s*.75,y+s*.25,h+6+Math.abs(Math.sin(t*6))*6);X.save();X.translate(hx,hy);X.rotate(Math.sin(t*6)*.6);X.fillStyle='#8b5a2b';X.fillRect(-1.5,0,3,12);X.fillStyle='#9aa3ad';X.fillRect(-6,-3,12,5);X.restore()}
function drawRubble(b){const x=b.x,y=b.y,s=B[b.t].s;if(b.t==='wall'){rock(x+.4,y+.5,2,.25,'#8a857a',b.id);rock(x+.6,y+.4,1,.2,'#7a7468',b.id+1);return}
 if(IMG.b_rubble){const im=IMG.b_rubble,W=s*TW*.98,H=W*im.height/im.width,[bx,by]=P(x+s,y+s,0);X.drawImage(im,bx-W/2,by+W*.035-H,W,H);return}
 padD(x,y,s,'rgba(70,55,35,.75)',.15);for(let i=0;i<s*3;i++){const u=.4+((b.id*37+i*53)%100)/100*(s-.8),v=.4+((b.id*71+i*29)%100)/100*(s-.8);rock(x+u,y+v,2,.18+((i*17)%10)/40,i%2?'#7d776c':'#6b5a45',b.id+i)}
 box(x+s*.3,y+s*.55,x+s*.3+.7,y+s*.55+.15,2,6,'#6b4420');box(x+s*.55,y+s*.3,x+s*.55+.15,y+s*.3+.8,1,5,'#5a3a1a')}

const ART={
hq(x,y,L,b,o,t){padD(x,y,4,'#a89272');
 if(L<=2){box(x+.4,y+.4,x+3.6,y+3.6,0,10,'#9a917f');box(x+.75,y+.75,x+3.25,y+3.25,10,44,L===1?'#b9824a':'#c48a4f');
  for(const u of[1.4,2.6])faceL(x+u-.05,x+u+.05,y+3.25,10,44,'#6b4420');for(const v of[1.4,2.6])faceR(y+v-.05,y+v+.05,x+3.25,10,44,'#5a3a1c');
  faceL(x+.75,x+3.25,y+3.25,26,28.5,'#6b4420');faceR(y+.75,y+3.25,x+3.25,26,28.5,'#5a3a1c');
  archL(x+1.65,x+2.35,y+3.25,10,30,'#3a2210');faceR(y+1.65,y+2.35,x+3.25,30,38,'#ffcf6a','#3a2210');
  pyr(x+.4,y+.4,x+3.6,y+3.6,44,36,L===1?'#d8b35a':'#c4463a');
  if(L===2){torch(x+1.45,y+3.4,10,t);torch(x+2.55,y+3.4,10,t);box(x+2.6,y+1,x+3,y+1.4,62,74,'#8a8478')}
  flag(x+2,y+2,80,26,L===1?'#2b6fd6':'#e8483b',t);return}
 if(L===3){box(x+.35,y+.35,x+3.65,y+3.65,0,12,'#8f8a80');box(x+.7,y+.7,x+3.3,y+3.3,12,48,'#b5ae9f');
  for(let z=18;z<48;z+=8){faceL(x+.7,x+3.3,y+3.3,z,z+.8,'rgba(0,0,0,.18)');faceR(y+.7,y+3.3,x+3.3,z,z+.8,'rgba(0,0,0,.22)')}
  archL(x+1.6,x+2.4,y+3.3,12,36,'#2e2620');faceL(x+1.65,x+2.35,y+3.31,12,33,'#6b4420');
  faceR(y+1.2,y+1.7,x+3.3,30,40,'#ffcf6a','#2e2620');faceR(y+2.3,y+2.8,x+3.3,30,40,'#ffcf6a','#2e2620');
  pyr(x+.35,y+.35,x+3.65,y+3.65,48,34,'#3d6cc4');cyl(x+3.25,y+3.25,.55,0,66,'#a8a192');cone(x+3.25,y+3.25,.68,66,28,'#3d6cc4');
  torch(x+1.4,y+3.45,12,t);torch(x+2.6,y+3.45,12,t);flag(x+2,y+2,82,26,'#3d6cc4',t);return}
 if(L===4){box(x+.25,y+.25,x+3.75,y+3.75,0,18,'#9b958a');
  cyl(x+.65,y+.65,.5,0,58,'#b3ab9c');cone(x+.65,y+.65,.62,58,26,'#2f5fb8');cyl(x+3.35,y+.65,.5,0,58,'#b3ab9c');cone(x+3.35,y+.65,.62,58,26,'#2f5fb8');cyl(x+.65,y+3.35,.5,0,58,'#b3ab9c');cone(x+.65,y+3.35,.62,58,26,'#2f5fb8');
  box(x+.9,y+.9,x+3.1,y+3.1,18,62,'#c2baa9');faceL(x+.9,x+3.1,y+3.1,58,62,'#e2b23a');faceR(y+.9,y+3.1,x+3.1,58,62,'#c4962a');
  archL(x+1.6,x+2.4,y+3.75,0,20,'#2e2620');archL(x+1.65,x+2.35,y+3.1,22,40,'#2e2620');faceR(y+1.75,y+2.25,x+3.1,40,50,'#ffcf6a','#2e2620');
  pyr(x+.9,y+.9,x+3.1,y+3.1,62,40,'#2f5fb8');ball(x+2,y+2,104,.12,'#ffd23f');
  cyl(x+3.35,y+3.35,.5,0,58,'#b3ab9c');cone(x+3.35,y+3.35,.62,58,26,'#2f5fb8');
  flag(x+.65,y+.65,84,22,'#e2b23a',t);flag(x+3.35,y+.65,84,22,'#e2b23a',t);torch(x+1.4,y+3.85,0,t);torch(x+2.6,y+3.85,0,t);return}
 // L5
 box(x+.2,y+.2,x+3.8,y+3.8,0,20,'#d8d2c4');faceL(x+.2,x+3.8,y+3.8,16,20,'#e2b23a');faceR(y+.2,y+3.8,x+3.8,16,20,'#c4962a');
 cyl(x+.65,y+.65,.52,0,70,'#ebe6dc');cone(x+.65,y+.65,.66,70,34,'#e2b23a');cyl(x+3.35,y+.65,.52,0,70,'#ebe6dc');cone(x+3.35,y+.65,.66,70,34,'#e2b23a');
 box(x+1,y+1,x+3,y+3,20,72,'#efeae0');faceL(x+1,x+3,y+3,66,72,'#7a3fb8');faceR(y+1,y+3,x+3,66,72,'#5f2e94');
 faceL(x+1.25,x+1.55,y+3,24,62,'#7a3fb8');faceL(x+2.45,x+2.75,y+3,24,62,'#7a3fb8');
 archL(x+1.65,x+2.35,y+3,20,44,'#2e2620');faceR(y+1.7,y+2.3,x+3,44,56,'#ffe28a','#2e2620');
 pyr(x+1,y+1,x+3,y+3,72,46,'#e2b23a');
 cyl(x+.65,y+3.35,.52,0,70,'#ebe6dc');cone(x+.65,y+3.35,.66,70,34,'#e2b23a');cyl(x+3.35,y+3.35,.52,0,70,'#ebe6dc');cone(x+3.35,y+3.35,.66,70,34,'#e2b23a');
 const gz=134+Math.sin(t*2)*5,[gx,gy]=P(x+2,y+2,gz);glow(gx,gy,34,'rgba(190,110,255,.8)',.8+.2*Math.sin(t*3));
 X.save();X.translate(gx,gy);X.rotate(Math.sin(t)*.15);poly([[0,-14],[9,-3],[0,14],[-9,-3]],'#b874ff','#3a0c6b',1.2);poly([[0,-14],[3,-3],[0,14],[-9,-3]],'#d9b3ff');X.restore();
 torch(x+1.3,y+3.95,0,t);torch(x+2.7,y+3.95,0,t);flag(x+3.35,y+3.35,104,20,'#7a3fb8',t)},

goldmine(x,y,L,b,o,t){padD(x,y,3,'#9b7a4a');const gc=L>=5?'#ffd23f':'#e8b52a';
 rock(x+1.15,y+1.0,26,1.15,'#8d877c',1);rock(x+2.1,y+1.25,16,.85,'#9a948a',2);rock(x+.95,y+2.0,12,.8,'#857f74',3);
 const n=2+L*2;for(let i=0;i<n;i++){const u=.7+((i*37)%10)/10*1.6,v=.6+((i*53)%10)/10*1.2;ball(x+u,y+v,18+((i*29)%10)*2.4,.09+L*.012,gc)}
 const tw=Math.max(0,Math.sin(t*3+x));const[sx,sy]=P(x+1.3,y+1.1,40);glow(sx,sy,10*tw,'rgba(255,240,150,.9)');
 box(x+1.25,y+2.15,x+1.42,y+2.32,0,28,'#7a4a22');box(x+2.18,y+2.15,x+2.35,y+2.32,0,28,'#7a4a22');
 faceL(x+1.42,x+2.18,y+2.2,0,26,'#1c140c');box(x+1.2,y+2.12,x+2.4,y+2.35,26,32,'#8a5a2a');
 if(L>=3)gable(x+1.1,y+1.95,x+2.5,y+2.55,32,12,L>=5?'#c4962a':'#7a4a22');
 box(x+2.2,y+2.55,x+2.85,y+2.95,4,14,L>=4?'#7a7a84':'#6b4420');for(let i=0;i<4;i++)ball(x+2.32+i%2*.25,y+2.62+(i>>1)*.18,15+i,.1,gc);
 ball(x+2.25,y+2.95,3,.07,'#333');ball(x+2.8,y+2.95,3,.07,'#333');
 X.strokeStyle='#5a4030';X.lineWidth=2;const r1=P(x+.6,y+2.7,1),r2=P(x+2.3,y+2.7,1);X.beginPath();X.moveTo(...r1);X.lineTo(...r2);X.stroke()},

manawell(x,y,L,b,o,t){padD(x,y,3,'#8a8478');const st=L>=5?'#cfc8b8':'#8f8a80';
 box(x+.5,y+1.42,x+.68,y+1.6,0,44,'#7a4a22');
 cyl(x+1.5,y+1.5,1,0,14,st);const[cx,cy]=P(x+1.5,y+1.5,14);const rx=.8*TW*R2,ry=.8*TH*R2;
 const g=X.createRadialGradient(cx,cy,2,cx,cy,rx);g.addColorStop(0,'#c9f3ff');g.addColorStop(.5,'#3fb4ff');g.addColorStop(1,'#0f5bb0');X.beginPath();X.ellipse(cx,cy,rx,ry,0,0,7);X.fillStyle=g;X.fill();
 for(let i=0;i<3;i++){const k=((t*.6+i/3)%1);X.strokeStyle=`rgba(255,255,255,${.6*(1-k)})`;X.lineWidth=1.4;X.beginPath();X.ellipse(cx,cy,rx*k,ry*k,0,0,7);X.stroke()}
 glow(cx,cy-6,30,'rgba(80,190,255,.55)');if(L>=5){X.strokeStyle='#e2b23a';X.lineWidth=3.5;X.beginPath();X.ellipse(cx,cy,rx*1.18,ry*1.18,0,0,7);X.stroke()}
 if(L>=3)for(const[u,v]of[[.45,.6],[2.55,.7],[2.6,2.4]]){const[px,py]=P(x+u,y+v,0);poly([[px-5,py],[px,py-22],[px+5,py],[px,py+3]],'#7fdcff','#0f5bb0',1);poly([[px-5,py],[px,py-22],[px,py+3]],'#c8f2ff')}
 box(x+2.32,y+1.42,x+2.5,y+1.6,0,44,'#7a4a22');box(x+.5,y+1.42,x+2.5,y+1.6,42,46,'#8a5a2a');
 gable(x+.35,y+1.05,x+2.65,y+1.95,46,14,L>=2?'#b8423a':'#7a4a22');
 const by=24+Math.sin(t*1.5)*6;X.strokeStyle='#3a2510';X.lineWidth=1;const p1=P(x+1.5,y+1.5,44),p2=P(x+1.5,y+1.5,by+8);X.beginPath();X.moveTo(...p1);X.lineTo(...p2);X.stroke();cyl(x+1.5,y+1.5,.12,by,by+8,'#8a5a2a');
 if(L>=5)for(let i=0;i<5;i++){const k=(t*.5+i/5)%1,[px,py]=P(x+1.5+Math.sin(i*2)*.4,y+1.5+Math.cos(i*3)*.4,20+k*60);glow(px,py,5,'rgba(150,220,255,.9)',1-k)}},

goldvault(x,y,L,b,o,t){padD(x,y,3,'#9b8a6a');const c=lvc(L,['#9a6a36','#8a5a2a','#7a7a84','#6a6a74','#e2b23a']),band=L>=3?'#3a3a44':'#4a4a52';
 box(x+.45,y+.55,x+2.55,y+2.45,0,24,c);for(const u of[.9,2.1])faceL(x+u-.08,x+u+.08,y+2.45,0,24,band);for(const v of[1,2])faceR(y+v-.08,y+v+.08,x+2.55,0,24,band);
 faceL(x+1.3,x+1.7,y+2.45,10,18,'#ffd23f','#6b3d00');
 const f=o.full??.6,n=Math.round(4+f*16);for(let i=0;i<n;i++){const u=.7+((i*37)%17)/17*1.6,v=.75+((i*53)%13)/13*1.4,h=24+f*10*(1-Math.hypot(u-1.5,v-1.5)/1.2);ball(x+u,y+v,Math.max(24,h),.13,'#ffd23f',.6)}
 poly([P(x+.45,y+.55,24),P(x+2.55,y+.55,24),P(x+2.55,y+.25,44),P(x+.45,y+.25,44)],sh(c,.1),sh(c,-.6),1);faceL(x+.45,x+2.55,y+.4,32,34,band);
 if(L>=5){const[gx,gy]=P(x+1.5,y+.3,44);ball(x+1.5,y+.3,46,.14,'#ff3d64')}},

manatank(x,y,L,b,o,t){padD(x,y,3,'#8a8478');const fr=lvc(L,['#8a5a2a','#8a5a2a','#6a6a74','#5a5a64','#e2b23a']);
 for(const[u,v]of[[.75,.75],[2.25,.75],[.75,2.25]])box(x+u-.1,y+v-.1,x+u+.1,y+v+.1,0,22,fr);
 const[cx,cy]=P(x+1.5,y+1.5,36),r=1.02*TW*.5;const f=o.full??.6;
 X.save();X.beginPath();X.arc(cx,cy,r,0,7);X.clip();X.fillStyle='rgba(200,235,255,.35)';X.fillRect(cx-r,cy-r,r*2,r*2);
 const ly=cy+r-2*r*f+Math.sin(t*2)*2;const g=X.createLinearGradient(0,ly,0,cy+r);g.addColorStop(0,'#5fd0ff');g.addColorStop(1,'#0c4fa8');X.fillStyle=g;X.fillRect(cx-r,ly,r*2,cy+r-ly);
 X.fillStyle='rgba(255,255,255,.35)';X.beginPath();X.ellipse(cx,ly,r,4,0,0,7);X.fill();X.restore();
 X.beginPath();X.arc(cx,cy,r,0,7);X.strokeStyle=sh(fr,-.4);X.lineWidth=2.4;X.stroke();X.beginPath();X.ellipse(cx-r*.35,cy-r*.45,r*.28,r*.14,-.6,0,7);X.fillStyle='rgba(255,255,255,.7)';X.fill();
 glow(cx,cy,r*1.4,'rgba(80,190,255,.35)');X.strokeStyle=fr;X.lineWidth=4;X.beginPath();X.ellipse(cx,cy+2,r*1.02,r*.32,0,0,Math.PI);X.stroke();
 box(x+2.15,y+2.15,x+2.35,y+2.35,0,22,fr);cyl(x+1.5,y+1.5,.25,36+r*.9,36+r*.9+8,fr)},

hut(x,y,L,b,o,t){padD(x,y,2,'#9b7a4a');box(x+.3,y+.3,x+1.7,y+1.7,0,20,'#a8743f');archL(x+.8,x+1.2,y+1.7,0,14,'#3a2210');faceR(y+.75,y+1.15,x+1.7,8,15,'#ffcf6a','#3a2210');
 box(x+1.15,y+.45,x+1.45,y+.75,14,40,'#8a8478');pyr(x+.2,y+.2,x+1.8,y+1.8,20,18,'#c9a24f');
 for(let i=0;i<3;i++){const k=(t*.35+i/3)%1,[px,py]=P(x+1.3+k*.3,y+.6-k*.2,42+k*30);X.fillStyle=`rgba(230,230,230,${.55*(1-k)})`;X.beginPath();X.arc(px,py,3+k*7,0,7);X.fill()}
 box(x+1.75,y+1.3,x+1.95,y+1.9,0,4,'#8a5a2a');box(x+1.75,y+1.3,x+1.95,y+1.9,4,8,'#9a6a36')},

barracks(x,y,L,b,o,t){padD(x,y,3,'#9b7a4a');const w=L>=3?'#aaa596':'#b07a45',r=lvc(L,['#b8423a','#b8423a','#8a2f2a','#8a2f2a','#e2b23a']);
 box(x+.4,y+.55,x+2.6,y+2.45,0,28,w);if(L<3)for(const u of[1,2])faceL(x+u-.05,x+u+.05,y+2.45,0,28,'#6b4420');
 archL(x+1.15,x+1.85,y+2.45,0,20,'#2e2010');faceR(y+1.2,y+1.8,x+2.6,10,22,'#4a3020');
 const[ex,ey]=P(x+2.6,y+1.5,17);X.strokeStyle='#e8eef5';X.lineWidth=2.4;X.beginPath();X.moveTo(ex-6,ey-6);X.lineTo(ex+6,ey+5);X.moveTo(ex+6,ey-6);X.lineTo(ex-6,ey+5);X.stroke();
 gable(x+.25,y+.4,x+2.75,y+2.6,28,20,r,w);if(L>=4)faceL(x+.4,x+2.6,y+2.45,24,28,'#e2b23a');
 box(x+2.55,y+2.6,x+2.7,y+2.75,0,22,'#7a4a22');ball(x+2.62,y+2.67,24,.16,'#d9c08a');flag(x+.4,y+.55,48,18,L>=5?'#7a3fb8':'#e8483b',t)},

camp(x,y,L,b,o,t){const[cx,cy]=P(x+2,y+2);X.beginPath();X.ellipse(cx,cy,1.85*TW*R2,1.85*TH*R2,0,0,7);X.fillStyle='#a98457';X.fill();X.strokeStyle='rgba(0,0,0,.2)';X.stroke();
 const tc=lvc(L,['#d9c9a0','#d9c9a0','#c9b080','#b8a070','#e8dcc0']);pyr(x+.3,y+.3,x+1.3,y+1.3,0,28,tc);if(L>=2)pyr(x+2.7,y+.3,x+3.7,y+1.3,0,28,tc);if(L>=3)pyr(x+.3,y+2.7,x+1.3,y+3.7,0,28,tc);
 for(let i=0;i<8;i++){const a=i/8*6.283;rock(x+2+Math.cos(a)*.38,y+2+Math.sin(a)*.38,2,.1,'#8a857a',i)}
 box(x+1.75,y+1.95,x+2.25,y+2.05,1,4,'#5a3416');box(x+1.95,y+1.75,x+2.05,y+2.25,1,4,'#5a3416');const[fx,fy]=P(x+2,y+2,4);flame(fx,fy,7,t);
 if(L>=4)flag(x+3.6,y+3.6,0,40,'#e8483b',t);
 const ar=o.army||[];const spots=[];for(let r=1;r<=2;r++){const n=r*8;for(let i=0;i<n;i++){const a=i/n*6.283+r;spots.push([2+Math.cos(a)*(.55+r*.48),2+Math.sin(a)*(.55+r*.48)])}}
 const list=ar.slice(0,spots.length).map((k,i)=>({k,u:spots[i][0],v:spots[i][1]})).sort((a,c)=>a.u+a.v-c.u-c.v);
 for(const s of list){const[px,py]=P(x+s.u,y+s.v,0);X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(px,py,7,3,0,0,7);X.fill();sprite(s.k,px,py+1,TR[s.k].h*.8,s.u+s.v>4,1)}},

cannon(x,y,L,b,o,t){const base=L>=3?'#9b958a':'#8a5a2a';box(x+.35,y+.35,x+2.65,y+2.65,0,10,base);if(L<3)for(const u of[1,2])faceL(x+u-.04,x+u+.04,y+2.65,0,10,'#5a3416');
 cyl(x+1.5,y+1.5,.85,10,16,'#5a5a62');box(x+1.15,y+1.2,x+1.85,y+1.8,16,26,'#6b4420');
 const a=o.ang??.5,[px,py]=P(x+1.5,y+1.5,28),dx=Math.cos(a),dy=Math.sin(a)*.5,len=34-(o.recoil||0)*8,ex=px+dx*len,ey=py+dy*len;
 X.lineCap='round';X.strokeStyle='#15151a';X.lineWidth=17;X.beginPath();X.moveTo(px-dx*10,py-dy*10);X.lineTo(ex,ey);X.stroke();
 const bc=L>=5?'#4a2a2a':'#34343c';X.strokeStyle=bc;X.lineWidth=14;X.stroke();X.strokeStyle='rgba(255,255,255,.22)';X.lineWidth=4;X.beginPath();X.moveTo(px-dx*8,py-dy*8-4);X.lineTo(ex,ey-4);X.stroke();
 if(L>=4){X.strokeStyle='#e2b23a';X.lineWidth=15;X.beginPath();X.moveTo(px+dx*12,py+dy*12);X.lineTo(px+dx*16,py+dy*16);X.stroke()}
 X.fillStyle='#0a0a0c';X.beginPath();X.ellipse(ex,ey,6,5,a,0,7);X.fill();ball(x+1.5,y+1.5,28,.22,'#44444c');
 for(const[u,v,z]of[[2.25,.6,12],[2.45,.75,12],[2.3,.85,12],[2.35,.72,17]])ball(x+u,y+v,z,.11,'#2a2a30')},

archertower(x,y,L,b,o,t){padD(x,y,3,'#9b7a4a');const wood=L>=5?'#8a8478':'#7a4a22',H=58,RH=50;
 if(L>=3)box(x+.45,y+.45,x+2.55,y+2.55,0,L>=5?H:26,'#9b958a');
 for(const[u,v]of[[.6,.6],[2.4,.6],[.6,2.4]])box(x+u-.1,y+v-.1,x+u+.1,y+v+.1,0,H,wood);
 if(L<3){X.strokeStyle='#5a3416';X.lineWidth=2;const a=P(x+.6,y+2.4,8),c=P(x+2.4,y+2.4,H-8),d=P(x+2.4,y+2.4,8),e=P(x+.6,y+2.4,H-8);X.beginPath();X.moveTo(...a);X.lineTo(...c);X.moveTo(...d);X.lineTo(...e);X.stroke()}
 box(x+2.3,y+2.3,x+2.5,y+2.5,0,H,wood);
 box(x+.3,y+.3,x+2.7,y+2.7,H,H+7,'#8a5a2a');
 for(const[u,v]of[[.45,.45],[2.55,.45],[.45,2.55]])box(x+u-.06,y+v-.06,x+u+.06,y+v+.06,H+7,H+RH,wood);
 const[ax,ay]=P(x+1.5,y+1.5,H+7);sprite('archer',ax,ay,40,(o.ang??0)>Math.PI/2||(o.ang??0)<-Math.PI/2,1);
 box(x+.3,y+2.55,x+2.7,y+2.7,H+7,H+14,'#9a6a36');box(x+2.55,y+.3,x+2.7,y+2.55,H+7,H+14,'#8a5a2a');
 box(x+2.49,y+2.49,x+2.61,y+2.61,H+7,H+RH,wood);pyr(x+.15,y+.15,x+2.85,y+2.85,H+RH,22,L>=4?'#3d6cc4':'#b8423a');if(L>=5)flag(x+1.5,y+1.5,H+RH+22,18,'#e2b23a',t)},

mortar(x,y,L,b,o,t){padD(x,y,3,'#8a8478');cyl(x+1.5,y+1.5,1.1,0,12,L>=5?'#cfc8b8':'#8f8a80');
 for(let i=0;i<10;i++){const a=i/10*6.283;ball(x+1.5+Math.cos(a)*.92,y+1.5+Math.sin(a)*.92,14,.2,'#b59a6a',.7)}
 const r=o.recoil||0;cyl(x+1.5,y+1.5,.5,12,22,'#3a3a40');cyl(x+1.5,y+1.5,.42,22,38-r*6,L>=4?'#4a2a2a':'#2e2e34','#08080a');
 if(L>=3){const[bx,by]=P(x+1.5,y+1.5,30-r*4);X.strokeStyle='#e2b23a';X.lineWidth=3;X.beginPath();X.ellipse(bx,by,.42*TW*R2,.42*TH*R2,0,0,Math.PI);X.stroke()}
 if(r>0){const[sx,sy]=P(x+1.5,y+1.5,44);X.fillStyle=`rgba(220,220,220,${r*.7})`;X.beginPath();X.arc(sx,sy-(1-r)*20,8+(1-r)*14,0,7);X.fill()}},

wall(x,y,L,b,o,t){const c=lvc(L,['#9a6a36','#7a4f28','#9d988d','#7c7a83','#a8a39a']),wm=o.wm,hh=L<=2?18:22;
 if(L<=2&&IMG.b_wall&&wallImg(x,y,o.wm))return;
 const nx=wm&&wm(x+1,y),ny=wm&&wm(x,y+1);
 if(L<=2){if(nx){box(x+.5,y+.42,x+1.5,y+.58,4,8,'#6b4420');box(x+.5,y+.42,x+1.5,y+.58,12,16,'#6b4420');for(const u of[.85,1.15])box(x+u-.08,y+.42,x+u+.08,y+.58,0,16,c)}
  if(ny){box(x+.42,y+.5,x+.58,y+1.5,4,8,'#6b4420');box(x+.42,y+.5,x+.58,y+1.5,12,16,'#6b4420');for(const v of[.85,1.15])box(x+.42,y+v-.08,x+.58,y+v+.08,0,16,c)}
  box(x+.36,y+.36,x+.64,y+.64,0,hh,c);pyr(x+.36,y+.36,x+.64,y+.64,hh,8,c);if(L===2){faceL(x+.36,x+.64,y+.64,6,9,'#3a3a44');faceR(y+.36,y+.64,x+.64,6,9,'#3a3a44')}return}
 const top=L>=5?'#e2b23a':null;
 if(nx)box(x+.5,y+.3,x+1.5,y+.7,0,hh-2,c,top?{t:sh(top,0)}:{});if(ny)box(x+.3,y+.5,x+.7,y+1.5,0,hh-2,c,top?{t:sh(top,0)}:{});
 box(x+.25,y+.25,x+.75,y+.75,0,hh,c,top?{t:sh(top,.1)}:{});
 if(L>=4){faceL(x+.25,x+.75,y+.75,hh*.45,hh*.45+1,'rgba(0,0,0,.3)');faceR(y+.25,y+.75,x+.75,hh*.45,hh*.45+1,'rgba(0,0,0,.3)')}}
};

Object.assign(ART,{
lab(x,y,L,b,o,t){padD(x,y,3,'#8a8478');const w=L>=4?'#c9c2b2':'#a59e8f';box(x+.4,y+.5,x+2.6,y+2.5,0,30,w);
 for(let z=8;z<30;z+=7){faceL(x+.4,x+2.6,y+2.5,z,z+.8,'rgba(0,0,0,.15)');faceR(y+.5,y+2.5,x+2.6,z,z+.8,'rgba(0,0,0,.2)')}
 archL(x+1.2,x+1.8,y+2.5,0,20,'#2e2620');faceR(y+1.1,y+1.9,x+2.6,14,24,'#9ff0ff','#2e2620');
 box(x+.6,y+.7,x+1.1,y+1.2,30,46,'#7a7468');const k=(t*.5)%1,[sx,sy]=P(x+.85,y+.95,48+k*30);X.fillStyle=`rgba(120,255,160,${.5*(1-k)})`;X.beginPath();X.arc(sx,sy,4+k*8,0,7);X.fill();
 const[dx,dy]=P(x+1.6,y+1.6,30),r=.85*TW*.5;X.save();X.beginPath();X.arc(dx,dy,r,Math.PI,0);X.closePath();const g=X.createRadialGradient(dx-r*.3,dy-r*.5,2,dx,dy,r);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(140,220,255,.55)');g.addColorStop(1,'rgba(40,120,200,.7)');X.fillStyle=g;X.fill();X.strokeStyle=L>=5?'#e2b23a':'#4a4a52';X.lineWidth=2.2;X.stroke();X.restore();
 const[fx,fy]=P(x+1.6,y+1.6,36);X.fillStyle='#62ff8a';X.beginPath();X.arc(fx,fy,5,0,7);X.fill();glow(fx,fy,16+3*Math.sin(t*4),'rgba(90,255,140,.6)')},
spellhouse(x,y,L,b,o,t){padD(x,y,3,'#7a7086');box(x+.5,y+.5,x+2.5,y+2.5,0,26,'#9a8fae');archL(x+1.2,x+1.8,y+2.5,0,18,'#2a2038');
 cyl(x+1.5,y+1.5,.7,26,52,'#8a7fa0');cone(x+1.5,y+1.5,.85,52,34,L>=4?'#e2b23a':'#6b3fb8');
 const[ox,oy]=P(x+1.5,y+1.5,100+Math.sin(t*2)*4);glow(ox,oy,22,'rgba(200,120,255,.8)');X.fillStyle='#f0d8ff';X.beginPath();X.arc(ox,oy,6,0,7);X.fill();
 for(let i=0;i<4;i++){const a=t*2+i*1.57,[px,py]=P(x+1.5+Math.cos(a)*.9,y+1.5+Math.sin(a)*.9,60+Math.sin(a*2)*10);X.fillStyle='rgba(230,190,255,.9)';X.beginPath();X.arc(px,py,2.4,0,7);X.fill()}},
altar(x,y,L,b,o,t){padD(x,y,3,'#8a8478');box(x+.3,y+.3,x+2.7,y+2.7,0,8,'#9b958a');box(x+.6,y+.6,x+2.4,y+2.4,8,14,'#b3ab9c');box(x+.6,y+.6,x+1,y+2.4,14,44,'#c9b27a');
 faceR(y+.6,y+2.4,x+1,38,44,'#e2b23a');torch(x+.5,y+2.6,8,t);torch(x+2.6,y+.5,8,t);
 const h=o.hero;const[hx,hy]=P(x+1.7,y+1.6,14);
 if(h&&!h.up&&h.hp>=.999){drawHero(hx,hy,62,true,1,t)}else if(h){X.save();X.globalAlpha=.85;drawHero(hx,hy,62,true,.5,t);X.restore();X.font='800 16px "Dela Gothic One",sans-serif';X.textAlign='center';X.lineWidth=3;X.strokeStyle='#000';const z=h.up?'工事中':'Zz';X.strokeText(z,hx+18,hy-70-Math.sin(t*2)*4);X.fillStyle='#fff';X.fillText(z,hx+18,hy-70-Math.sin(t*2)*4)}},
bomb(x,y,L,b,o,t){if(o.hidden)return;const[cx,cy]=P(x+.5,y+.5,0);X.fillStyle='rgba(80,60,30,.5)';X.beginPath();X.ellipse(cx,cy,12,6,0,0,7);X.fill();ball(x+.5,y+.5,6,.22,'#2a2a30');X.strokeStyle='#c9a24f';X.lineWidth=1.6;X.beginPath();X.moveTo(cx+3,cy-12);X.quadraticCurveTo(cx+7,cy-18,cx+4,cy-21);X.stroke();if(L>=3)ball(x+.5,y+.5,10,.06,'#e2b23a')},
bigbomb(x,y,L,b,o,t){if(o.hidden)return;const[cx,cy]=P(x+1,y+1,0);X.fillStyle='rgba(80,60,30,.5)';X.beginPath();X.ellipse(cx,cy,30,14,0,0,7);X.fill();ball(x+.75,y+.85,8,.3,'#2a2a30');ball(x+1.25,y+1.15,8,.3,'#33333a');ball(x+1,y+1,16,.32,'#25252b');X.strokeStyle='#c9a24f';X.lineWidth=2;X.beginPath();X.moveTo(cx+2,cy-30);X.quadraticCurveTo(cx+8,cy-38,cx+4,cy-42);X.stroke()}
});
function drawHero(x,y,h,flip,alpha=1,t=0){X.save();X.globalAlpha*=alpha;glow(x,y-h*.45,h*.7,'rgba(255,210,80,.35)');
 X.fillStyle='#b8262e';X.strokeStyle='#5a0c10';X.lineWidth=1.5;X.beginPath();X.moveTo(x-h*.16,y-h*.78);X.lineTo(x+h*.16,y-h*.78);X.lineTo(x+h*.3,y-h*.12+Math.sin(t*4)*2);X.lineTo(x-h*.3,y-h*.12-Math.sin(t*4)*2);X.closePath();X.fill();X.stroke();
 sprite('sword',x,y,h,flip,1);
 const cx=x+(flip?3:-3)*h/80,cy=y-h*.97;X.fillStyle='#ffd23f';X.strokeStyle='#6b3d00';X.lineWidth=1.4;X.beginPath();X.moveTo(cx-h*.13,cy+h*.06);X.lineTo(cx-h*.14,cy-h*.06);X.lineTo(cx-h*.07,cy-h*.01);X.lineTo(cx,cy-h*.09);X.lineTo(cx+h*.07,cy-h*.01);X.lineTo(cx+h*.14,cy-h*.06);X.lineTo(cx+h*.13,cy+h*.06);X.closePath();X.fill();X.stroke();
 X.fillStyle='#ff3d64';X.beginPath();X.arc(cx,cy+h*.01,h*.022,0,7);X.fill();X.restore()}
function drawObs(o,t){const x=o.x,y=o.y;{const im=IMG['o_'+o.t];if(im&&im.complete&&im.naturalWidth){const[bx,by]=P(x+o.s,y+o.s),w=o.s*TW*({bush:1.05,rock:1.0,stump:1.0,mush:.8}[o.t]||1.05),h=w*im.naturalHeight/im.naturalWidth;shadow(x,y,o.s);X.drawImage(im,bx-w/2,by-h+w*.04,w,h);return}}if(o.t==='tree'){shadow(x,y,2);tree(x+1,y+1,.9);ball(x+.4,y+1.5,4,.2,'#4a9a3a',.8)}
 else if(o.t==='rock'){shadow(x,y,2);rock(x+.8,y+.9,14,.75,'#8d877c',o.id);rock(x+1.35,y+1.3,8,.55,'#9a948a',o.id+3);rock(x+.6,y+1.45,5,.35,'#7d776c',o.id+5);ball(x+1.5,y+.6,4,.1,'#4a9a3a')}
 else{bush(x+.5,y+.5,.6);ball(x+.4,y+.35,10,.08,'#ff7aa8');ball(x+.65,y+.5,12,.07,'#fff')}}
/* ===== 木（マップの外） ===== */
function tree(gx,gy,k){const s=.8+k*.5;box(gx-.08,gy-.08,gx+.08,gy+.08,0,14*s,'#6b4420');const c=k>.5?'#2f7d32':'#3b8f3a';ball(gx,gy,22*s,.62*s,sh(c,-.1));ball(gx-.12,gy+.1,34*s,.5*s,c);ball(gx+.05,gy-.05,46*s,.36*s,sh(c,.15))}
function bush(gx,gy,k){ball(gx,gy,6,.3+k*.15,'#4a9a3a',.8);ball(gx+.2,gy+.1,4,.22,'#3f8a33',.8)}

/* ===== サムネイル ===== */
const thumbCache={};
function thumb(t,lv=1,w=130,h=104){const key=t+lv+w;const c=document.createElement('canvas');const dpr=Math.min(2,devicePixelRatio||1);c.width=w*dpr;c.height=h*dpr;const ctx=c.getContext('2d');
 const s=t==='wall'?2:B[t].s,fw=s*TW,fh=s*TH+(t==='hq'?140:t==='archertower'?120:70);const k=Math.min(w/(fw+12),h/(fh+8));ctx.setTransform(dpr*k,0,0,dpr*k,dpr*w/2,dpr*(h-6-k*(s*TH))/1);
 const prev=X;X=ctx;ctx.translate(-P(s/2,s/2)[0]+0,-P(0,0)[1]);const bb={t,x:0,y:0,lv,up:0,id:1};
 drawB(bb,{t:1.3,full:.7,ang:.6,wm:t==='wall'?(gx,gy)=>gx===1&&gy===0:null,army:t==='camp'?['sword','archer','sword','golem','mage','bomber','sword','archer']:null});
 if(t==='wall')drawB({t:'wall',x:1,y:0,lv,id:2},{t:1.3});X=prev;return c}

/* ===== 絵が届いた施設は画像で描く（なければ従来の絵） ===== */
const BSPR={manawell:{w:.97,dy:.035},goldvault:{w:1.0,dy:.03,img:L=>L>=3?'b_goldvault2':'b_goldvault'},goldmine:{w:1.0,dy:.035},hut:{w:1.0,dy:.03},manatank:{w:1.0,dy:.035},camp:{w:1.0,dy:.03},barracks:{w:1.0,dy:.035},archertower:{w:.98,dy:.035},mortar:{w:.98,dy:.035},hq:{w:1.02,dy:.03,img:L=>L===1?'b_hq1':L===2?'b_hq2':null}};
for(const k in BSPR){const old=ART[k];ART[k]=function(x,y,L,b,o,t){const nm=BSPR[k].img?BSPR[k].img(L):'b_'+k,im=nm&&IMG[nm];if(!im){old(x,y,L,b,o,t);return}
 const s=B[k].s,c=BSPR[k],nb=IMG[nm+'_n'];if(nb){const f=.72,W=s*TW*c.w*f*1.12,H=W*nb.height/nb.width,[bx,by]=P(x+s/2+f*s/2,y+s/2+f*s/2,0);X.drawImage(nb,bx-W/2,by-H+W*c.dy*.5,W,H)}else{const W=s*TW*c.w,H=W*im.height/im.width,[bx,by]=P(x+s,y+s,0);
 X.drawImage(im,bx-W/2,by+W*c.dy-H,W,H)}
 if(k==='manawell'){const[cx,cy]=P(x+1.5,y+1.5,0);for(let i=0;i<4;i++){const q=(t*.5+i/4)%1;glow(cx+Math.sin(i*2.3+t)*14,cy-38-q*40,4,'rgba(150,225,255,.95)',1-q)}}
 if(k==='goldvault'&&L>=3){const[cx,cy]=P(x+1.5,y+1.5,0);for(let i=0;i<L-1;i++){const q=(t*.7+i/(L-1))%1;glow(cx+Math.cos(i*2.1)*22,cy-62+Math.sin(i*1.7)*8-q*12,3.5,'rgba(255,230,120,.95)',1-q)}}
 if(L>=5){const[cx,cy]=P(x+1.5,y+1.5,0);glow(cx,cy-40,70,'rgba(255,215,90,.18)')}}}

function wallImg(x,y,wm){const im=IMG.b_wall,ax=wm&&(wm(x+1,y)||wm(x-1,y)),ay=wm&&(wm(x,y+1)||wm(x,y-1));
 const W=TW*1.12,H=W*im.height/im.width,[bx,by]=P(x+1,y+1,0),cx=bx,dy=by+W*.06;
 const one=f=>{X.save();X.translate(cx,dy);if(f)X.scale(-1,1);X.drawImage(im,-W/2,-H,W,H);X.restore()};
 if(ay&&!ax)one(true);else{one(false);if(ay)one(true)}return true}
