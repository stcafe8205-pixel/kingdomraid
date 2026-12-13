// オフライン用の控え：ゲームのファイルを www/ にコピーする（ふだんは server.url で最新版を読む）
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'www');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
const files=['index.html','art.js','data.js','game.js','ui.js','manifest.json','icon-180.png','icon-192.png','icon-512.png','native/bridge.js'];
for(const f of files){const d=path.join(out,f);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(path.join(root,f),d)}
fs.cpSync(path.join(root,'a'),path.join(out,'a'),{recursive:true});
console.log('www/ を作りました');
