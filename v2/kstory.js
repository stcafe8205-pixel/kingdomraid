/* 怪盗団の物語（12/28 書き直し）。story.js の playStory を使う。立ち絵ができるまでは文字だけ */
(function(){
if(typeof CAST==='undefined'||typeof STORY==='undefined')return;
Object.assign(CAST,{
 k_yota:{n:'陽太',c:'#d84a3a',noimg:1},
 k_junichi:{n:'純一',c:'#7a6a4a',noimg:1},
 k_komugi:{n:'こむぎ',c:'#4ea86a',noimg:1},
 k_chika:{n:'ちか',c:'#e08a2a',noimg:1},
 k_yoi:{n:'ヨイボシ',c:'#5a6ad0',noimg:1},
 k_soji:{n:'蒼司',c:'#2a5a8a',noimg:1},
 k_kotoha:{n:'ことは',c:'#b8a8e0',noimg:1},
 k_ibuki:{n:'いぶき',c:'#3a8a5a',noimg:1},
 k_lord:{n:'荒れ砦の領主',c:'#8a4a3a',noimg:1},
 k_tsugumi:{n:'黒つぐみ団の頭 ツグミ',c:'#4a4a5a',noimg:1}
});
Object.assign(STORY,{
 k0:{title:'第1話　怪盗団、はじまる',lines:[
  {bg:'village',t:'小さな村。畑と、パン屋と、役場がひとつ。'},
  {bg:'village',t:'でも今年は、収穫の半分を「荒れ砦」の領主に持っていかれた。'},
  {w:'k_yota',t:'あいつら、「守ってやってる代金だ」とか言ってさ！<br>守ってもらったこと、一回もないんだけど！'},
  {w:'k_junichi',t:'……鶏小屋の卵まで、持っていった。'},
  {w:'k_komugi',t:'だいじょうぶ、だいじょうぶ〜……<br>って言いたいけど、今年はちょっと、だいじょうぶじゃないかも。'},
  {w:'k_chika',t:'ほら、ぼさっとしない！ 泣いてたってパンは焼けないよ。'},
  {bg:'night',fx:'flash',t:'――その夜。役場の屋根の上に、紺色のマントがひるがえった。'},
  {w:'k_yoi',t:'今夜は、星がきれいだね。<br>……そして、きみたちの村は、少しさびしい。'},
  {w:'k_yota',t:'だ、だれだ！？'},
  {w:'k_yoi',t:'わたしはヨイボシ。怪盗さ。<br>取られたものを、取り返す手伝いをしに来た。'},
  {w:'k_yoi',t:'ただし決まりがひとつ。<br>盗むのは、悪い領主と、魔物と、悪い盗賊団からだけ。'},
  {w:'k_chika',t:'……それ、ほとんど正義の味方じゃない？'},
  {w:'k_yoi',t:'正義の味方は、正面から行く。<br>わたしたちは、見つからないように行く。そこがちがう。'},
  {w:'k_yoi',t:'見つからずにボスの部屋までたどり着けば、奇襲できる。<br>見つかれば、ボスは怒って強くなる。'},
  {w:'k_junichi',t:'……静かに行くのは、得意だ。'},
  {w:'k_yoi',t:'決まりだね。今日から、この村は怪盗団のアジトだ。<br>団長は――きみだよ。'},
  {t:'⚔️「戦う」から、荒れ砦に忍びこもう。'}]},
 k1:{title:'第2話　取り返した収穫',lines:[
  {bg:'village',t:'荒れ砦から、麦の袋と卵のかごが戻ってきた。'},
  {w:'k_komugi',t:'おかえり〜！ ほら、卵もぜんぶ無事！'},
  {w:'k_junichi',t:'……よかった。ほんとうに、よかった。'},
  {w:'k_yota',t:'純一、泣いてる？'},
  {w:'k_junichi',t:'……泣いてない。'},
  {w:'k_yoi',t:'砦の帳簿を見てきた。<br>領主は、ほかの村からも同じように取り立てていたみたいだ。'},
  {w:'k_yoi',t:'取り立てた分の一部は、「牧場砦」に運ばれている。<br>番犬だらけの砦さ。'},
  {w:'k_chika',t:'犬かぁ……においでバレるやつだ。'},
  {w:'k_komugi',t:'犬なら、まかせて〜。<br>焼きたてのパンを見せたら、たいていの子はお友だちだよ。'},
  {w:'k_yoi',t:'頼もしいね。それと、帳簿にもうひとつ名前があった。<br>「黒つぐみ団」――領主から仕事を受けている盗賊団だ。'},
  {w:'k_yoi',t:'そのうち、この村にも来るかもしれない。<br>村の守りも、少しずつ固めておこう。'},
  {t:'番犬の牧場砦に行けるようになった。夜には「黒つぐみ団」に気をつけよう。'}]},
 k2:{title:'第3話　番犬たちの本当の飼い主',lines:[
  {bg:'wild',t:'牧場砦の番犬たちは、みんなやせていた。'},
  {w:'k_komugi',t:'ちゃんとごはん、もらってなかったんだね……。'},
  {w:'k_ibuki',t:'ふん。ボクの風で足音を消したから、楽勝だったけどね。<br>……べ、別に犬がかわいそうとか、思ってないから！'},
  {w:'k_soji',t:'おまえさん、耳が赤いぞ。'},
  {w:'k_ibuki',t:'赤くない！'},
  {w:'k_junichi',t:'……この子たち、村で世話をしてもいいか。<br>番犬小屋なら、作れる。'},
  {w:'k_yoi',t:'もちろん。盗むのは悪い領主のものだけ。<br>犬たちは、もともと誰のものでもないさ。'},
  {w:'k_yoi',t:'次は「灯台の砦」。<br>街灯だらけで、夜でも昼みたいに明るい。'},
  {w:'k_chika',t:'明るいなら、消せばいいじゃん。<br>弓なら届くよ。……逃がさないよ、灯り！'},
  {w:'k_yoi',t:'ふふ。影になれば、わたしの出番もある。'},
  {t:'灯台の砦に行けるようになった。ちかの矢、ヨイボシの影渡りが役に立つ。'}]},
 k3:{title:'第4話　灯台から見えたもの',lines:[
  {bg:'night',t:'灯台のいちばん上。村々が、豆つぶみたいに光っている。'},
  {w:'k_kotoha',t:'……きれいですね。<br>こんなに高いところから夜を見るのは、はじめてです。'},
  {w:'k_yota',t:'ことは、さっき屋台のおやつ、三つ食べてたよな。'},
  {w:'k_kotoha',t:'……これが『楽しい』という気持ちなのですね。'},
  {w:'k_yoi',t:'見て。北のほうに、灯りがひとつも無い場所がある。'},
  {w:'k_soji',t:'……王国の、古い城のあたりだな。<br>あそこには、もう誰も住んでいないはずだ。'},
  {w:'k_yoi',t:'領主たちが集めたものは、全部あそこへ運ばれている。<br>帳簿の最後のページに、そう書いてあった。'},
  {w:'k_soji',t:'焦るな、波は待ってくれる。<br>まずは村を強くして、仲間をそろえることだ。'},
  {w:'k_yoi',t:'うん。怪盗団の本番は、これからだ。'},
  {t:'――つづく（北の古城は、次の章で作ります）'}]},
 kr:{title:'夜の訪問者',lines:[
  {bg:'night',t:'村の見回りが終わったあと。屋根の上に、黒い影がいくつも並んでいた。'},
  {w:'k_tsugumi',t:'ここがヨイボシの新しいアジトか。<br>思ったより、ずっと小さいな。'},
  {w:'k_yoi',t:'黒つぐみ団の頭、ツグミ。<br>領主の手先が、こんな村に何の用だい。'},
  {w:'k_tsugumi',t:'仕事さ。取り返されたものを、もう一度取り返しに来た。<br>守りの薄い村は、盗まれても文句は言えない。'},
  {w:'k_chika',t:'言うに決まってるでしょ！'},
  {w:'k_yoi',t:'団長。盗まれたら、取り返しに行けばいい。<br>アジトの場所は、もうわかっている。'},
  {t:'盗まれたら、⚔️「戦う」の「仕返し」で取り返せる。村の守りを固めると、団員を捕まえられる。'}]},
 kv:{title:'仕返し成功',lines:[
  {bg:'rival',t:'黒つぐみ団のアジト。からくり番人が、がしゃんと止まった。'},
  {w:'k_tsugumi',t:'……ちっ。小さな村だと思って、なめていた。'},
  {w:'k_yota',t:'へへっ、オレたちの村、強いだろ！'},
  {w:'k_tsugumi',t:'覚えておけ。黒つぐみ団は、何度でも来る。'},
  {w:'k_yoi',t:'何度でもどうぞ。そのたびに、取り返すだけさ。'}]}
});
window.KSTORY_ORDER=['k0','kr','k1','k2','kv','k3'];
window.kStoryAfter=function(stage){const map={fort1:'k1',fort2:'k2',fort3:'k3',rival1:'kv'};const id=map[stage];return id};
window.kPlay=function(id,done){try{const s=stSeen();if(!id||s.seen[id]){done&&done();return}s.seen[id]=1;stSave();setTimeout(()=>playStory(id,()=>{done&&done()}),700)}catch(e){console.error(e);done&&done()}};
window.kStoryList=function(){const s=stSeen().seen;const ids=KSTORY_ORDER.filter(i=>s[i]);
 if(typeof openModal!=='function')return;
 openModal('📖 怪盗団の物語',`<div class="note">見たお話をもう一度見られる。砦を落とすと、次のお話が進む。</div><div class="qb">${ids.length?ids.map(i=>`<button class="btn" data-ks="${i}">${STORY[i].title}</button>`).join(''):'<div class="note">まだありません</div>'}</div>`);
 document.querySelectorAll('[data-ks]').forEach(e=>e.onclick=()=>{closeModal();playStory(e.dataset.ks,()=>{})})};
})();
