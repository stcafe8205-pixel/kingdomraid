/* ===== story.js — 会話シーン（playStory）・章立て（CHAPTERS）・台本（STORY） =====
   持ち主：ストーリー担当
   公開：playStory(id,onEnd,vars) / CHAPTERS / storyNext() / storyBoot(done)
         おまけ：storyOpens()（今までに開いた機能名の配列）/ storyHas(name) / openStoryList()
   行の書き方：{bg:'背景', w:'キャスト', n:'名前上書き', t:'本文(HTML可)', fx:'shake'|'black'|'big'|'flash'|'card'|'peel'|'letter', card:{name,rank,from,note}, letter:'HTML'}
*/

// ---- S が無くても落ちないように
function stS(){
  if(typeof S!=='undefined'&&S)return S;
  return window.S||(window.S={});
}
function stSeen(){const s=stS();if(!s.story)s.story={seen:{}};if(!s.story.seen)s.story.seen={};return s.story}
function stSave(){try{if(typeof save==='function')save()}catch(e){}}
function stSfx(n){try{if(typeof sfx==='function')sfx(n)}catch(e){}}

// ---- 立ち絵：a/p_名前.webp → 無ければ alt（仮絵）→ 無ければシルエット
const CAST={
  '':{n:'',c:'#777'},
  you:{n:'あなた',c:'#c99a2e',noimg:1},
  mia:{n:'ミア',img:'a/p_mia.webp',alt:'a/guide.webp',c:'#e8483b',
    bio:'元・城のメイド。村の看板娘で、王の相棒。明るくてよく笑うが、城で「声の大きい人から偉くなる」のを何年も見てきたので、人を見る目は意外と冷静。王を一番最初に「王さま」と呼んだ人。'},
  chef:{n:'城の料理長',c:'#8a6a3a',
    bio:'主人公がいた城の厨房の長。口は悪いが、誰も見ていない床ふきを見ていた人。'},
  elder:{n:'村の長老',c:'#6a8a4a',
    bio:'無法地帯の村の世話役。「王は血ではなく民に選ばれた者がなる」という古い決まりを守っている。'},
  villager:{n:'村人',c:'#5a7a9a'},
  baker:{n:'パン屋のちか',c:'#e09a3a',
    bio:'最初の社員のひとり。失敗すると「私です」と言える人。焦がした次の日には、もう焦がさない。'},
  yabako:{n:'桐原まどか',img:'a/p_yabako.webp',c:'#e0489a',
    bio:'オープニングの「ありえたかもしれない未来」で国を消した家臣。話がうまく、遅刻と他責が口ぐせ。給料が倍になった翌月、民の8割を連れて隣国へ。のちの通り名は「ヤバ子」。'},
  makabe:{n:'真壁純一',img:'a/p_makabe.webp',c:'#4a7ad0',
    bio:'第1章の応募者。面接の受け答えは完璧で印象SSR。村では一日中「全体を見て」座っている。面談でメッキがはがれ、N-まで落ちる。'},
  witch:{n:'小柴こむぎ',img:'a/p_witch.webp',alt:'a/witch.webp',c:'#9a5ad8',
    bio:'見習い魔女。村の薬屋。師匠の店を「段取りが悪い」と追い出された過去があり、メモ魔になった。失敗の原因を自分の手順の中に探すので、育つのがとても速い。'},
  yota:{n:'戸川陽太',img:'a/p_yota.webp',alt:'a/archer.webp',c:'#3aa86a',
    bio:'弓の子。とにかく目がいい。前の村では「よそ見ばかりしている」と叱られていたが、本当は誰よりも遠くを見ていた。見張り役の第一号。'},
  garudo:{n:'剣王ガルド',img:'a/p_garudo.webp',alt:'a/sword.webp',c:'#c0392b',
    bio:'かつて剣王と呼ばれた老騎士。門番長と若手の教育係。「門はいちばん信用できる者に任せる」が信条。若いころ、門番の居眠りで主君を失っている。'},
  serena:{n:'王女セレナ',img:'a/p_serena.webp',c:'#58a8ff',
    bio:'古い王家の血を引く王女。隣で「血筋と肩書で人を選ぶ」村を治めるライバル王。最初は「下働きの王」を認めないが、自分の村が「面接の印象」で崩れたあと、見る目を学びに来る。'},
  yoiboshi:{n:'ヨイボシ',img:'a/p_yoiboshi.webp',c:'#2a3a7a',
    bio:'味方の少女怪盗。本名は水城ひより。紺と金のマントに狐の半面。元は他国の商会のエース社員で、できる人に仕事が全部集まる職場から自分で抜け出した。今はブラックな職場から「出たい」と言う人だけを連れ出す義賊。口ぐせ「いい人は、ちゃんと扱われる場所にいるべきでしょ」。'},
  horloge:{n:'オルロージュ',img:'a/p_horloge.webp',c:'#7a7a8e',
    bio:'敵の紳士怪盗。本名は御門宗一。予告状は時刻まできっちり、銀の懐中時計がしるし。人を雑に扱う王の村から職人を連れ去る。「人を大切にしない王に、人を持つ資格はない」。何度か防がれると一目置き、仲間になる。'},
  galaxy:{n:'怪盗ギャラクシー',img:'a/p_galaxy.webp',c:'#ff5ab4',
    bio:'自称怪盗。本名は茂木大吉。誤字だらけの予告状だけは毎回出すが、本人は一度も来ない。理由はいつも「道が悪かった」「聞いてなかった」。'}
};

// ---- 背景（CSSグラデーション）
const BGS={
  black:'#000',
  ruin:'linear-gradient(#2e2e38 0,#55555e 55%,#24242a 56%,#111 100%)',
  castle:'linear-gradient(#3a2a4a 0,#6a4a5a 45%,#2a1e26 46%,#1a1216 100%)',
  kitchen:'radial-gradient(ellipse at 30% 70%,#ff9a3a33 0,transparent 40%),linear-gradient(#4a3020 0,#6a4428 55%,#3a2414 56%,#22140a 100%)',
  village:'linear-gradient(#8fd0ff 0,#cfeaff 45%,#8cc85a 46%,#5a9a34 100%)',
  night:'radial-gradient(circle at 78% 18%,#fff6cc 0,#fff6cc 3%,transparent 3.5%),linear-gradient(#0c1438 0,#24306a 55%,#1a2a1a 56%,#0e1a0e 100%)',
  town:'linear-gradient(#ffc98a 0,#ffe8c0 42%,#c9a67a 43%,#8a6a48 100%)',
  wild:'linear-gradient(#b8a888 0,#d8c8a0 45%,#8a7a50 46%,#5a4a30 100%)',
  tavern:'radial-gradient(ellipse at 50% 30%,#ffb85a55 0,transparent 50%),linear-gradient(#3a2414 0,#5a3a20 60%,#2a1a0e 61%,#1a0e06 100%)',
  office:'linear-gradient(#e8e0d0 0,#f4eee2 60%,#b89a70 61%,#8a6a48 100%)',
  rival:'linear-gradient(#5a6a8a 0,#9aaac8 45%,#6a7a6a 46%,#3a4a3a 100%)',
  capital:'linear-gradient(#6ab0ff 0,#d8ecff 40%,#e8d8b0 41%,#b89a6a 100%)'
};

// ---- 台本
const STORY={
 open:{title:'とある王国の、最後の日',lines:[
  {bg:'black',fx:'black',t:'――とある王国の、最後の日。'},
  {bg:'castle',t:'その国には、やさしい王がいた。<br>そして、口のうまい家臣がいた。'},
  {w:'yabako',t:'王さまぁ、おはようございまーす。<br>あ、会議ってもう終わりました？'},
  {t:'家臣・桐原まどかは、会議にいつも遅れてきた。'},
  {w:'yabako',t:'え、締め切り今日でした？<br>それ、聞いてないです。'},
  {t:'報告書は、いつも誰かのせいで遅れた。'},
  {w:'yabako',t:'わたし悪くないです。<br>紙が悪いです。あとインクも。'},
  {t:'それでも王は、信じたかった。<br>人は、きっと変われると。'},
  {w:'yabako',t:'王さま〜。わたし最近、やる気が出なくてぇ。'},
  {w:'yabako',t:'お給料が上がったら、<br>もっと頑張れる気がするんですよねぇ。'},
  {t:'王は、うなずいた。<br>「それで頑張ってくれるなら」と。'},
  {fx:'big',t:'給料は、倍になった。'},
  {t:'――ひと月後。'},
  {w:'yabako',t:'王さま、今までありがとうございましたぁ♪'},
  {w:'yabako',t:'わたし、来月から隣の国で働きまーす。<br>お給料、もっといいんで。'},
  {w:'yabako',t:'あ、みんなも連れてくね。<br>だって、そっちのほうが楽しそうだし？'},
  {bg:'ruin',fx:'shake',t:'民の8割が、彼女についていった。'},
  {t:'パン屋は火を落とし、市場は空になった。<br>城には、王ひとりが残された。'},
  {fx:'black',t:'ヤバいやつというのは――'},
  {fx:'black',t:'給料を上げようが、<br><b>ヤバいままなのだ。</b>'},
  {fx:'black',t:'<span class="vn-bad">BAD END</span><br>王国、消滅。'},
  {bg:'ruin',t:'のちに人々は、彼女をこう呼んだ。'},
  {fx:'big',t:'<span style="color:#ff7ab0">――『ヤバ子』と。</span>'},
  {fx:'black',t:'……これは、ありえたかもしれない未来。'},
  {fx:'black',t:'人を見る目を持つ王だけが、<br>国を大きくできる。'},
  {fx:'black',t:'さあ。あなたの国の、最初の一日を始めよう。'}
 ]},

 ch0:{title:'序章　いちばん遅くまで働いていた人',lines:[
  {bg:'kitchen',t:'あなたは、城の厨房で働く下働きだった。'},
  {t:'皿を洗い、かまどの灰をかき、<br>誰もいなくなった調理場の床を、最後にふく。'},
  {w:'chef',t:'おまえ、まだいたのか。<br>……誰も見ちゃいないぞ、そんなとこ。'},
  {w:'chef',t:'まあ、見てないところが丁寧なやつは、<br>見てるところも丁寧なんだがな。'},
  {t:'家柄はない。<br>名前を呼ばれることも、ほとんどなかった。'},
  {bg:'night',fx:'shake',t:'――そして、その城は閉じた。'},
  {t:'国は傾き、人は散り、<br>あなたも、行き場を失った。'},
  {bg:'wild',t:'たどり着いたのは、国のはずれ。<br>法も役人も届かない、無法地帯の小さな村。'},
  {w:'mia',t:'あーっ！　やっぱり！<br>厨房の、いちばん遅くまでいた人！'},
  {w:'mia',t:'わたし、ミアです！　お城でメイドしてました。<br>夜中の厨房の明かり、いつもあなたでしたよね。'},
  {w:'mia',t:'お城ではね、声の大きい人から偉くなってたんです。<br>でも、いちばん働いてたのは、声の小さい人たちでした。'},
  {w:'mia',t:'わたし、それ、ちゃんと見てましたから。'},
  {w:'elder',t:'ほう。おまえさんが、ミアの言っとった者か。'},
  {w:'elder',t:'見てのとおり、この村には王がおらん。<br>店はつぶれ、畑は荒れ、若いもんは出ていく一方じゃ。'},
  {w:'elder',t:'このあたりには、古い決まりがあってな。'},
  {w:'elder',fx:'big',t:'王は、血ではなく――<br>民に選ばれた者がなる。'},
  {w:'elder',t:'村のもんで話し合った。<br>……おまえさんに、やってほしい。'},
  {w:'mia',t:'満場一致ですよ！<br>まあ、村のみんな、まだ12人しかいないんですけど。'},
  {t:'冠はない。城もない。兵もいない。<br>あるのは、荒れた村と、12人の期待だけ。'},
  {w:'mia',t:'王さま。わたし、ずっと考えてたんです。<br>村って、ひとつの会社みたいなものじゃないかなって。'},
  {w:'mia',t:'建物は職場。パン屋さんも、宿屋さんも、市場も。<br>村のみんなは、そこで働く社員さん。'},
  {w:'mia',t:'で、ここ大事です。<br><b>人を置かない建物は、1Gも稼ぎません。</b>'},
  {w:'mia',t:'立派な建物を建てても、<br>中で働く人がいなきゃ、ただの箱なんです。'},
  {w:'mia',t:'逆に、いい人がいれば、<br>小さなお店でも、ちゃんと回ります。'},
  {w:'mia',t:'お給料を払って、材料を買って、<br>月末に残ったお金で、また村を大きくする。'},
  {w:'mia',t:'もちろん、赤字の月もあると思います。<br>それも含めて、村の経営です！'},
  {w:'mia',t:'それと……先に言っておきますね。'},
  {w:'mia',t:'王さまは、誰にも責められません。<br>でも、王さまが選んだ結果は、ちゃんと村に返ってきます。'},
  {w:'mia',t:'だから一緒に、いい選択をしていきましょう。'},
  {bg:'village',w:'mia',t:'まずは、パン屋さんから！<br>パンの匂いがする村には、人が戻ってくるんです。'},
  {w:'mia',t:'建てたら、次は採用です。<br>応募してくれた人と、お話ししてみましょう。'},
  {w:'mia',t:'最初のひとりは……王さまが選んでください。<br>わたし、その人の名前、いちばんに覚えますから！'},
  {fx:'big',t:'こうして、あなたの村――<br>いや、あなたの「会社」が始まった。'}
 ]},

 ch1:{title:'第1章　メッキ',lines:[
  {bg:'office',w:'mia',t:'王さま王さま！<br>すごい応募者さんが来てます！'},
  {w:'makabe',t:'はじめまして、真壁純一です。<br>本日はお時間をいただき、ありがとうございます。'},
  {w:'makabe',t:'前の職場では、売上を三倍にしました。<br>チームを引っ張るのが得意です。'},
  {w:'makabe',t:'御村のビジョンに、強く共感しております。<br>ぜひ、一緒に未来をつくらせてください。'},
  {w:'mia',t:'（ご、ごそん……！？<br>　ことばが、ぜんぶキラキラしてる……！）'},
  {fx:'card',card:{name:'真壁 純一',rank:'SSR',note:'面接の印象'},t:'面接の印象――<b>SSR</b>。'},
  {w:'mia',t:'王さま、これは採るしかないですよ！'},
  {t:'あなたは、彼をパン屋に置いた。'},
  {bg:'village',t:'――三日後。'},
  {w:'villager',t:'王さま、あの新しい人なんだけど……<br>朝から、ずっと座ってるんだよ。'},
  {w:'mia',t:'えっ。'},
  {w:'makabe',t:'あ、どうも。<br>今は、全体を見ているところです。'},
  {w:'mia',t:'全体……。<br>パン、焼かないんですか？'},
  {w:'makabe',t:'現場の作業は、僕のやり方とは少し違うので。<br>まず仕組みから見直したいんですよね。'},
  {fx:'big',t:'その日、パン屋の売上は、半分になった。'},
  {w:'baker',t:'す、すみません！　焦がしたのは私です。<br>次は火を弱くして、もう一回やります！'},
  {w:'mia',t:'……王さま。<br>一度、ちゃんとお話ししてみましょう。'},
  {bg:'office',w:'mia',t:'面談です。<br>面接と違って、ここでは「やったこと」を聞きます。'},
  {w:'mia',t:'真壁さん。前の職場で売上三倍って、<br>真壁さんは、具体的に何をしたんですか？'},
  {w:'makabe',t:'……それ、ほんとに私ですか？<br>まあ、チーム全体の成果というか。'},
  {fx:'peel',card:{name:'真壁 純一',from:'SSR',rank:'SR'},t:'ぱきっ。'},
  {w:'mia',t:'パンの焼き方、ちかさんに教わりました？'},
  {w:'makabe',t:'聞いてないです。<br>そういうのは、最初に言ってもらわないと。'},
  {fx:'peel',card:{name:'真壁 純一',from:'SR',rank:'R'},t:'ぱきぱきっ。'},
  {w:'mia',t:'今月、パン屋の売上が落ちた理由は……？'},
  {w:'makabe',t:'私悪くないです。<br>窯が古いんですよ。あと天気。あと立地。'},
  {fx:'peel',card:{name:'真壁 純一',from:'R',rank:'N'},t:'ばりばりばりっ。'},
  {w:'mia',t:'じゃあ、最後に。<br>お給料を上げるには、どうしたらいいと思います？'},
  {w:'makabe',t:'上げてもらえれば、やる気は出ますよ。<br>まずはそこからじゃないですか？'},
  {fx:'peel',card:{name:'真壁 純一',from:'N',rank:'N-'},shake:1,t:'がしゃーん。'},
  {w:'mia',t:'王さま……。<br>わたしこれ、どこかで聞いたことある気がします……。'},
  {fx:'black',t:'面接の印象だけで、<br>SSRだと思ってしまった……'},
  {fx:'black',t:'見る目が、なかった……'},
  {bg:'village',w:'mia',t:'……でもね、王さま。<br>ちかさんのこと、見てました？'},
  {w:'mia',t:'焦がしたら「私です」って言って、<br>次の日には、もう焦がしてないんです。'},
  {w:'mia',t:'自分のせいにできる人は、勝手に育ちます。<br>人のせいにする人は……経験値が、たまらないんです。'},
  {w:'mia',t:'失敗が全部、<br>自分の外で起きたことになってるから。'},
  {w:'mia',t:'見る目って、最初から持ってる人はいないんですよ。<br>わたしもお城で、何回もだまされましたから。'},
  {w:'mia',t:'だから今日、王さまは<br>「見る目」をひとつ、手に入れたんです。'},
  {w:'mia',t:'これからは「面談」で、本当のランクが見えます。<br>真壁さんをどうするかは……王さまが決めてください。'}
 ]},

 ch2:{title:'第2章　予告状',lines:[
  {bg:'night',w:'mia',t:'王さま！　た、大変です！<br>門に、これが刺さってました！'},
  {fx:'letter',letter:'<b class="vn-lt-h">予告状</b>来たる満月の夜、零時ちょうど。<br>貴村のパン職人を一名、頂戴しに参ります。<br><br>人を大切にしない王に、<br>人を持つ資格はない。<div class="vn-lt-s">――怪盗オルロージュ</div>',t:'封ろうは、銀の懐中時計の形をしていた。'},
  {w:'mia',t:'パン職人って……ちかさんのことですよね！？'},
  {w:'elder',t:'オルロージュ……聞いたことがある。<br>人を雑に扱う村から、腕のいい職人を連れ去る怪盗じゃ。'},
  {w:'elder',t:'しかも必ず、予告状を出す。<br>日時まで、きっちりとな。'},
  {w:'mia',t:'わざわざ予告するって、どういうことですか！？<br>こっちが守りを固めちゃうのに！'},
  {w:'elder',t:'それでも盗れる、という自信じゃろうな。'},
  {t:'その夜、村じゅうが起きていた。<br>たいまつが並び、パン屋の前には見張りが立った。'},
  {fx:'shake',t:'――ごーん。ごーん。零時の鐘。'},
  {w:'horloge',n:'？？？',t:'こんばんは。<br>零時ちょうど。時間どおりです。'},
  {w:'mia',t:'い、いつの間に屋根の上に……！'},
  {w:'horloge',t:'怪盗オルロージュ。お見知りおきを。<br>約束の品を、いただきに参りました。'},
  {w:'horloge',t:'……ですが、その前にひとつ。<br>お嬢さん。この村の王は、どんな人です？'},
  {w:'baker',t:'え、えっと……。<br>パンを焦がしても、怒らない人です。'},
  {w:'baker',t:'「次はどうする？」って、一緒に考えてくれます。<br>あと、窯の薪を、いつの間にか足しといてくれます。'},
  {w:'horloge',t:'…………。'},
  {w:'horloge',t:'窯が、夜でも温かい。<br>働く人が、自分の言葉で王を語る。'},
  {w:'horloge',t:'失礼。どうやら、来る村を間違えたようだ。<br>今夜は、何も頂戴しません。'},
  {w:'horloge',t:'ですが、覚えておいてください。<br>あなたが人を雑に扱う日が来たら――その日に、また。'},
  {fx:'flash',t:'銀の懐中時計が光り、怪盗は消えた。'},
  {w:'yoiboshi',n:'？？？',t:'へえ。あのおじさまが手ぶらで帰るの、<br>はじめて見た。'},
  {w:'mia',t:'ま、また屋根の上！？<br>今日の屋根、人気すぎません！？'},
  {w:'yoiboshi',t:'わたしはヨイボシ。<br>人を盗むほうの怪盗。'},
  {w:'yoiboshi',t:'ただし、盗むのはひどい職場からだけ。<br>本人が「出たい」って言った人だけ。'},
  {w:'yoiboshi',fx:'big',t:'いい人は、ちゃんと扱われる場所にいるべきでしょ。'},
  {w:'mia',t:'その仮面……。<br>あなたも、どこかで働いてたんですか？'},
  {w:'yoiboshi',t:'……むかしね。遠い国の商会で、<br>いちおう「エース」って呼ばれてた。'},
  {w:'yoiboshi',t:'仕事ができると、仕事が集まってくるの。<br>できない人の分まで、ぜんぶ。'},
  {w:'yoiboshi',t:'ある日気づいたんだ。自分の名前より、<br>「あれやっといて」で呼ばれる回数のほうが多いって。'},
  {w:'yoiboshi',t:'だから、自分で出てきた。<br>今度は、出てこられない人を連れ出す番。'},
  {w:'yoiboshi',t:'ねえ、王さま。峠の向こうの宿屋、知ってる？<br>料理人がひとりで、三人分働かされてる。'},
  {w:'yoiboshi',t:'お給料は、一人分の半分。<br>その人、「ここを出たい」って言ってるの。'},
  {w:'yoiboshi',t:'……迎えに行かない？'},
  {w:'mia',t:'む、迎えに……って、潜入ですか！？'},
  {w:'yoiboshi',t:'そう。もちろん先に予告状は出す。<br>怪盗の決まりだからね。'},
  {w:'yoiboshi',t:'向こうは最初から見張りを増やしてくる。<br>見張りの目の向き、水晶の光、番犬の鼻。ぜんぶすり抜けるの。'},
  {w:'yoiboshi',t:'見つかるほど、警戒レベルは上がる。<br>上がりきったら、おしまい。'},
  {w:'mia',t:'王さま……。今夜、盗みに来た人が、<br>何も盗らずに帰っていきましたね。'},
  {w:'mia',t:'人を大切にしてる村には、<br>怪盗だって、手が出せないんです。'},
  {w:'mia',t:'だったら今度は、わたしたちが<br>大切にされてない人を、迎えに行く番です！'},
  {w:'yoiboshi',t:'決まり。じゃ、明日の夜。<br>……あ、予告状の書き方、教えてあげる。'}
 ]},

 // 店がつぶれたときの短い場面（village.js から playStory('closed',fn,{shop:'パン屋'}) で使える）
 closed:{title:'',lines:[
  {bg:'village',fx:'letter',letter:'<b class="vn-lt-h">閉店のお知らせ</b>いつも{shop}をご利用いただき、<br>まことにありがとうございました。<br><br>このたび、諸般の事情により、<br>{shop}は閉店いたしました。<div class="vn-lt-s">――村役場</div>',t:'{shop}の戸に、一枚の紙が貼られた。'},
  {w:'mia',t:'……人がいないお店は、続かないんですね。'},
  {fx:'black',t:'……ゲームだからだと思ってる？'},
  {fx:'black',t:'現実のマネジメントは、<br>もっとドロドロしてるぜ。'}
 ]}
};

// ---- 章立て（unlock の条件はすべて満たしたら解放。前の章を読み終えていることも条件）
const CHAPTERS=[
 {id:'open',title:'オープニング　とある王国の、最後の日',unlock:{},opens:[],cast:['yabako'],
  satire:'給料を倍にした家臣が、民の8割を連れて隣国へ。「ヤバいやつは給料を上げてもヤバいまま」→BAD END→「のちに人々は彼女を『ヤバ子』と呼んだ」',
  summary:'ありえたかもしれない未来。やさしい王が、口のうまい家臣の給料を上げた翌月、王国は消えた。人を見る目を持つ王だけが、国を大きくできる。',scene:'open'},
 {id:'ch0',title:'序章　いちばん遅くまで働いていた人',unlock:{},opens:['建てる','採用','職場に置く','月の収支'],cast:['chef','mia','elder'],
  satire:'「お城では声の大きい人から偉くなる。いちばん働いてたのは声の小さい人」／人を置かない建物は1Gも稼がない',
  summary:'城の厨房で一番遅くまで働いていた下働き（あなた）が、無法地帯の小さな村で、民に選ばれて王になる。村をひとつの会社として、パン屋の1軒と最初の採用から立て直す。',scene:'ch0'},
 {id:'ch1',title:'第1章　メッキ',unlock:{month:1,staff:2},opens:['面談','本当のランク表示','配置がえ・解雇'],cast:['mia','makabe','baker','villager'],
  satire:'面接の印象SSRの人が一日中座っている→面談でSSR→SR→R→N→N-。「それほんとに私ですか？」「聞いてないです」「私悪くないです」。「面接の印象だけで、SSRだと思ってしまった……見る目が、なかった……」',
  summary:'話のうまい応募者・真壁を印象SSRで採用。だが村では座っているだけ。面談でメッキがはがれていく。一方、焦がしたパンを「私です」と言える新人ちかは、黙って育っていた。',scene:'ch1'},
 {id:'ch2',title:'第2章　予告状',unlock:{month:2,shops:2},opens:['予告状','潜入（はじめて）','見張り・水晶・番犬・警戒レベルの説明'],cast:['mia','elder','horloge','baker','yoiboshi'],
  satire:'人を雑に扱う村を狙う紳士怪盗が、働く人の言葉を聞いて「来る村を間違えた」と手ぶらで帰る。少女怪盗の過去「名前より『あれやっといて』で呼ばれる回数のほうが多かった」',
  summary:'紳士怪盗オルロージュから予告状。零時ちょうどに現れた彼は、ちかの話を聞いて何も盗らずに去る。屋根の上には少女怪盗ヨイボシ。「ひどい宿屋から料理人を迎えに行かない？」――はじめての潜入へ。',scene:'ch2'},
 {id:'ch3',title:'第3章　見習い魔女の薬屋',unlock:{month:3,shops:3,heist:1},opens:['口コミ','評判（★）','福利厚生'],cast:['mia','witch'],
  satire:'「段取りが悪い」と師匠の店を追い出された見習い魔女。失敗の原因を自分の手順に探すので、毎月勝手にうまくなる。口コミは嘘をつかない：「店員さんが感じいい」は売上より先に来る',
  summary:'迎えに行った料理人の噂を聞いて、見習い魔女こむぎが村にやってくる。薬屋を任せると、評判がじわじわ上がりはじめる。口コミと、人を大事にする仕組み（福利厚生）が開く。',scene:null},
 {id:'ch4',title:'第4章　よく見える子',unlock:{month:4,rep:2,staff:5},opens:['見張り役','見張りの水晶（設置）','守り：セキュリティ費'],cast:['mia','yota','garudo'],
  satire:'前の村で「よそ見ばかり」と叱られた子が、実は誰より遠くを見ていた。適材適所。一方、見張りの持ち場で寝ている社員は「起きてました。目を閉じて集中してただけです」',
  summary:'「目がいい」以外取り柄がないと言われてきた弓の子・陽太。見張り台に立たせると、村の外の小さな動きまで見えていた。村を守るのは、お金（セキュリティ）と人。',scene:null},
 {id:'ch5',title:'第5章　剣王の門',unlock:{month:5,shops:4,heist:2},opens:['門番','番犬','警戒レベル（守る側）','教育係'],cast:['garudo','yota','mia'],
  satire:'高い錠前を買ったのに、門番が「知り合いっぽかったので開けました」。門番がヤバだと、守りは意味をなさない。ガルドの過去：門番の居眠りで主君を失った',
  summary:'老騎士ガルドが門番長として村に来る。最初の仕事は、高い守りを全部むだにしていた門番の配置がえ。若手の教育係も引き受け、村は「育てる」ことを覚える。',scene:null},
 {id:'ch6',title:'第6章　赤字の月',unlock:{month:7,shops:5,rep:3},opens:['村→町','無法地帯へ出店','借り入れ'],cast:['mia','witch','garudo'],
  satire:'店を増やした月に赤字。「建物は増えたのに、人が足りない」。人を置かない建物は稼がない、を身をもって知る。言い訳しない店長と、数字を人のせいにする店長',
  summary:'勢いで店を増やした月、はじめての大きな赤字。ミアと帳簿を見直し、人の置き方を変えて黒字に戻す。村は町になり、無法地帯の荒れ地へ出店できるようになる。',scene:null},
 {id:'ch7',title:'第7章　隣の王',unlock:{month:9,shops:6,heist:3},opens:['NPCの王の村','盗られる（守りの夜）','引き抜き'],cast:['serena','mia','horloge'],
  satire:'血筋と肩書で人を選ぶ王女の村。「家柄のよい者は、働きもよいはず」。その村から逃げたい人が、毎晩こっそり予告状を待っている',
  summary:'隣に、古い王家の血を引く王女セレナの村がある。「下働きの王など認めない」――彼女の村は、こちらの社員とお金を狙ってくる。盗る・盗られるの夜が始まる。',scene:null},
 {id:'ch8',title:'第8章　優秀な人から、いなくなる',unlock:{month:11,staff:10,heist:4},opens:['引き留め面談','福利厚生の強化','社員の満足度'],cast:['mia','baker','yoiboshi'],
  satire:'引き抜かれるのはいつも一番できる人。ヤバ社員には誰も声をかけない。「辞めないでいてくれる人＝いい人」ではない',
  summary:'ある朝、一番頼りにしていた職人が隣の村へ移っていた。残ったのは、誰にも声をかけられない人たち。ヨイボシは言う。「わたしが前の商会を出たのと、同じ顔してた」',scene:null},
 {id:'ch9',title:'第9章　怪盗ギャラクシー、参上（しない）',unlock:{month:12,rep:3,heist:5},opens:['予告状の見分け','警戒のコスト'],cast:['galaxy','garudo','mia','yota'],
  satire:'誤字だらけの予告状「よこくじょう。らいしゅうの夜、おたからを頂載します」。村は厳戒、見張りは徹夜、本人は来ない。後日「道が悪かった」「聞いてなかった」。来ない人のために全員が疲れる',
  summary:'「怪党ギャラクシ―」から予告状。村は三晩徹夜で守るが、誰も来ない。見張りの疲れで本業がガタガタに。本物と空振りを見分けるのも、王の仕事。',scene:null},
 {id:'ch10',title:'第10章　時計の紳士',unlock:{rep:4,heist:6,staff:14},opens:['仲間の怪盗（作戦を任せる）','むずかしいマップ'],cast:['horloge','yoiboshi','mia'],
  satire:'「人を大切にしない王に、人を持つ資格はない」――何度防がれても予告状を出し続けた紳士が、最後に予告状ではなく手紙をよこす',
  summary:'オルロージュの予告を、三度続けて防いだ。四度目に届いたのは予告状ではなく、時刻の書いていない手紙。「あなたの村なら、私の時計を預けてもいい」。紳士怪盗が仲間になる。',scene:null},
 {id:'ch11',title:'第11章　王女の面接',unlock:{shops:9,rep:4,staff:18},opens:['町→城下町','店長に任せる','他の村との同盟'],cast:['serena','mia','garudo','yoiboshi'],
  satire:'セレナの村を傾けたのは、家柄も話しぶりも完璧だった家臣。「面接の印象だけで、選んでしまった」――第1章の王と同じ言葉を、ライバルが口にする',
  summary:'セレナの村から、人が去っていく。原因は、彼女が一番信じた家臣だった。セレナは頭を下げに来る。「見る目を、教えてほしい」。ライバルは味方になり、町は城下町になる。',scene:null},
 {id:'end',title:'終章　民に選ばれる王',unlock:{month:18,shops:12,rep:5,staff:25,heist:8},opens:['都','エンディング','フリープレイ'],cast:['mia','yabako','serena','garudo','yoiboshi','horloge','witch','yota'],
  satire:'都の採用面接に、話のうまい女性がやってくる。名前は桐原まどか。――オープニングの「ありえた未来」に、今のあなたはどう答えるか',
  summary:'城下町は都になった。最後の面接に来たのは、オープニングの家臣と同じ名前の女性。あなたの「見る目」が試される。王は血ではなく、民に選ばれた者がなる――その意味を、村のみんなが知っている。',scene:null}
];

// ---- 進行
function stCount(){const s=stS();return{month:+s.month||0,shops:+s.shops||0,rep:+s.rep||0,staff:Array.isArray(s.staff)?s.staff.length:(+s.staff||0),heist:+s.heists||0}}
function stUnlocked(ch){const c=stCount(),u=ch.unlock||{};for(const k in u){if((c[k]||0)<u[k])return false}return true}
function stSceneId(ch){return ch.scene||ch.id}
// 条件を満たした未読の章の台本id（章は順番に読む）。無ければ null
function storyNext(){const seen=stSeen().seen;
  for(const ch of CHAPTERS){if(seen[stSceneId(ch)])continue;return stUnlocked(ch)?stSceneId(ch):null}
  return null}
// 今までに開いた機能
function storyOpens(){const seen=stSeen().seen,out=[];for(const ch of CHAPTERS){if(seen[stSceneId(ch)])out.push(...ch.opens)}return out}
function storyHas(name){return storyOpens().indexOf(name)>=0}
// 初回起動：オープニング→序章
function storyBoot(done){const q=['open','ch0'].filter(k=>!stSeen().seen[k]);
  if(!q.length){done&&done(false);return}
  const step=()=>{const k=q.shift();if(!k){done&&done(true);return}playStory(k,step)};setTimeout(step,300)}

// 台本の無い章は、あらすじから仮の場面を作る
function stGetStory(id){if(STORY[id])return STORY[id];
  const ch=CHAPTERS.find(c=>c.id===id||c.scene===id);if(!ch)return null;
  return{title:ch.title,lines:[{bg:'village',t:ch.summary},{w:'mia',t:'（この章の台本は、準備中です）'}]}}

// ---- 再生
const ST_NOIMG={}; // 見つからなかった立ち絵（同じ画像を何度も取りに行かない）
function playStory(id,onEnd,vars){const ch=stGetStory(id);if(!ch){onEnd&&onEnd();return}
  try{if(typeof guideHide==='function')guideHide()}catch(e){}
  const old=document.getElementById('vn');if(old)old.remove();
  const V=vars||{};const sub=s=>String(s==null?'':s).replace(/\{(\w+)\}/g,(m,k)=>k in V?V[k]:m);
  let i=0,bg='village',done=false,titleOn=!!ch.title;
  const el=document.createElement('div');el.id='vn';
  el.innerHTML=`<div class="vn-st"><div class="vn-bg"></div><img class="vn-p" alt=""><div class="vn-sil"></div>
<div class="vn-card"><div class="vn-cn"></div><div class="vn-cr"></div><div class="vn-cnote"></div></div>
<div class="vn-letter"></div>
<div class="vn-box"><div class="vn-name"></div><div class="vn-tx"></div><div class="vn-next">▼</div></div></div>
<div class="vn-black"><div class="vn-btx"></div></div><div class="vn-flash"></div>
${titleOn?`<div class="vn-ch"><div class="vn-title">${sub(ch.title)}</div></div>`:''}
<button class="vn-skip" type="button">スキップ ▶▶</button>`;
  document.body.appendChild(el);const q=s=>el.querySelector(s);
  const rk=r=>'vn-r-'+String(r).replace('-','m');
  const setCard=(c,peel)=>{const cd=q('.vn-card');if(!c){cd.style.display='none';return}
    cd.style.display='block';q('.vn-cn').textContent=c.name||'';q('.vn-cnote').textContent=c.note||(peel?'面談の結果':'');
    const cr=q('.vn-cr');cd.className='vn-card '+rk(peel?c.from:c.rank);cr.textContent=peel?c.from:c.rank;
    if(!peel){cd.animate([{transform:'translate(-50%,-50%) scale(.6) rotate(-6deg)',opacity:0},{transform:'translate(-50%,-50%) scale(1.08)',opacity:1},{transform:'translate(-50%,-50%) scale(1)'}],{duration:500,easing:'ease-out'});return}
    // メッキがはがれる
    setTimeout(()=>{if(!el.isConnected)return;stSfx('bad');
      for(let k=0;k<16;k++){const f=document.createElement('div');f.className='vn-flake';
        f.style.left=(10+Math.random()*80)+'%';f.style.top=(10+Math.random()*60)+'%';cd.appendChild(f);
        const dx=(Math.random()-.5)*160,dy=80+Math.random()*160,rot=(Math.random()-.5)*720;
        f.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${rot}deg)`,opacity:0}],{duration:900+Math.random()*500,easing:'cubic-bezier(.3,.1,.7,1)',fill:'forwards'});
        setTimeout(()=>f.remove(),1500)}
      cd.className='vn-card '+rk(c.rank)+' vn-peeled';cr.textContent=c.rank;
      cd.animate([{transform:'translate(-50%,-50%) rotate(0)'},{transform:'translate(-52%,-50%) rotate(-3deg)'},{transform:'translate(-48%,-50%) rotate(3deg)'},{transform:'translate(-50%,-50%) rotate(0)'}],{duration:360});
      cr.animate([{transform:'scale(1.6)',opacity:.2},{transform:'scale(1)',opacity:1}],{duration:400,easing:'ease-out'})},350)};
  const shake=()=>q('.vn-st').animate([{transform:'translate(0,0)'},{transform:'translate(-10px,4px)'},{transform:'translate(9px,-5px)'},{transform:'translate(-7px,-3px)'},{transform:'translate(6px,5px)'},{transform:'translate(0,0)'}],{duration:450});
  const show=()=>{const L=ch.lines[i];if(L.bg)bg=L.bg;q('.vn-bg').style.background=BGS[bg]||BGS.village;
    const fx=L.fx||'';const blk=q('.vn-black');
    if(fx==='black'){blk.style.display='grid';q('.vn-btx').innerHTML=sub(L.t);q('.vn-btx').animate([{opacity:0},{opacity:1}],{duration:700});return}
    blk.style.display='none';
    const c=CAST[L.w]||CAST[''];const nm=L.n||c.n;const nEl=q('.vn-name');
    nEl.textContent=nm;nEl.style.display=nm?'inline-block':'none';nEl.style.background=c.c;
    const tx=q('.vn-tx');tx.innerHTML=sub(L.t);tx.classList.toggle('vn-big',fx==='big');
    // 立ち絵
    const p=q('.vn-p'),sil=q('.vn-sil');p.style.display='none';sil.style.display='none';p.onload=p.onerror=null;
    if(L.w&&!c.noimg){const tryImg=(src,fb)=>{if(src&&ST_NOIMG[src])return tryImg(fb,null);
        if(!src){sil.style.display='block';sil.style.setProperty('--sc',c.c);return}
        p.onerror=()=>{ST_NOIMG[src]=1;tryImg(fb,null)};p.onload=()=>{p.style.display='block';sil.style.display='none'};p.src=src};
      tryImg(c.img,c.alt||null)}
    // カード・手紙
    setCard(L.card||null,fx==='peel');
    const lt=q('.vn-letter');if(fx==='letter'){lt.style.display='block';lt.innerHTML=sub(L.letter||'');lt.animate([{transform:'translate(-50%,-40%) rotate(-4deg)',opacity:0},{transform:'translate(-50%,-50%) rotate(-1deg)',opacity:1}],{duration:500,easing:'ease-out'})}else lt.style.display='none';
    if(fx==='card'||fx==='peel'||fx==='letter'){p.style.opacity='.35';sil.style.opacity='.35'}else{p.style.opacity='';sil.style.opacity=''}
    if(fx==='shake'||L.shake)shake();
    if(fx==='flash'){q('.vn-flash').animate([{opacity:.95},{opacity:0}],{duration:700})}
    tx.animate(fx==='big'?[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1.06)'},{transform:'scale(1)'}]:[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:fx==='big'?420:220})};
  const end=()=>{if(done)return;done=true;el.remove();stSeen().seen[id]=1;stSave();
    const chap=CHAPTERS.find(c=>stSceneId(c)===id);
    if(chap&&chap.opens&&chap.opens.length){try{if(typeof toast==='function')toast('できること追加：'+chap.opens.join('・'),'ok')}catch(e){}}
    onEnd&&onEnd()};
  const next=()=>{i++;if(i>=ch.lines.length)end();else{stSfx('tap');show()}};
  const hideTitle=()=>{const t=q('.vn-ch');if(!t||t.style.display==='none')return false;t.style.display='none';titleOn=false;return true};
  if(titleOn)setTimeout(()=>{const t=q('.vn-ch');if(t){t.style.opacity=0;setTimeout(()=>{t.style.display='none';titleOn=false},600)}},1500);
  el.addEventListener('click',e=>{if(e.target.closest('.vn-skip'))return;if(titleOn&&hideTitle())return;next()});
  q('.vn-skip').addEventListener('click',e=>{e.stopPropagation();end()});
  show();
  return{next,end}}

// ---- 物語の一覧（読んだ章をもう一度読む）
function openStoryList(){const seen=stSeen().seen;const nx=storyNext();
  const rows=CHAPTERS.map(c=>{const sid=stSceneId(c);const r=seen[sid]?'read':sid===nx?'new':'lock';
    return `<button class="btn${r==='new'?' y':''}" data-s="${r==='lock'?'':sid}" ${r==='lock'?'disabled':''} style="text-align:left">${r==='lock'?'🔒 ？？？':c.title}${r==='new'?'（NEW）':''}</button>`}).join('');
  const html=`<div style="display:flex;flex-direction:column;gap:6px">${rows}</div>`;
  if(typeof openModal!=='function')return;openModal('物語',html);
  const m=document.getElementById('mod')||document.body;
  m.addEventListener('click',function h(e){const b=e.target.closest('[data-s]');if(!b||!b.dataset.s)return;m.removeEventListener('click',h);try{closeModal()}catch(_){}playStory(b.dataset.s)})}

// ---- スタイル
(function(){const st=document.createElement('style');st.textContent=`
#vn{position:fixed;inset:0;z-index:9000;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none;font-family:inherit;-webkit-tap-highlight-color:transparent}
#vn .vn-st{position:absolute;inset:0}
#vn .vn-bg{position:absolute;inset:0;transition:background .6s}
#vn .vn-p{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:96%;max-width:70%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 6px 12px rgba(0,0,0,.4));animation:vnin .3s ease-out;transition:opacity .3s}
#vn .vn-sil{--sc:#333;position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(34vh,240px);height:86%;opacity:.9;transition:opacity .3s;
 background:radial-gradient(ellipse 30% 15% at 50% 15%,rgba(12,12,24,.88) 97%,transparent 100%),radial-gradient(ellipse 48% 58% at 50% 74%,rgba(12,12,24,.88) 97%,transparent 100%);
 filter:drop-shadow(0 0 6px var(--sc))}
#vn .vn-box{position:absolute;left:50%;transform:translateX(-50%);bottom:10px;width:min(820px,94%);min-height:30%;background:rgba(20,14,8,.88);border:3px solid #c99a2e;border-radius:16px;padding:14px 20px 18px;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.5);box-sizing:border-box}
#vn .vn-name{position:absolute;top:-17px;left:18px;padding:3px 14px;border-radius:10px;font-size:15px;font-weight:700;color:#fff;border:2px solid #fff;text-shadow:0 1px 0 rgba(0,0,0,.4)}
#vn .vn-tx{font-size:clamp(15px,2.3vw,19px);line-height:1.6;margin-top:6px;transform-origin:left center}
#vn .vn-tx.vn-big{font-size:clamp(20px,3.6vw,30px);font-weight:800;text-align:center;letter-spacing:.06em;line-height:1.45}
#vn .vn-next{position:absolute;right:16px;bottom:6px;color:#ffd23f;animation:vnb 1s infinite alternate}
#vn .vn-skip{position:absolute;top:10px;right:12px;z-index:9;background:rgba(0,0,0,.5);color:#fff;border:2px solid rgba(255,255,255,.5);border-radius:20px;padding:6px 14px;font-size:13px;cursor:pointer;font-family:inherit}
#vn .vn-ch{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.82);z-index:8;transition:opacity .6s}
#vn .vn-title{font-size:clamp(22px,4.6vw,38px);color:#ffe7a8;letter-spacing:.1em;text-shadow:0 2px 0 #000;padding:0 20px;text-align:center}
#vn .vn-black{position:absolute;inset:0;background:#000;display:none;place-items:center;z-index:6}
#vn .vn-btx{color:#f4f0e8;font-size:clamp(18px,3.4vw,28px);line-height:1.7;text-align:center;letter-spacing:.08em;padding:0 24px}
#vn .vn-bad{display:inline-block;font-size:clamp(30px,7vw,56px);color:#ff4a4a;letter-spacing:.14em;font-weight:900;text-shadow:0 3px 0 #400}
#vn .vn-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:7}
#vn .vn-card{display:none;position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);width:min(30vh,170px);aspect-ratio:3/4;border-radius:14px;padding:10px;box-sizing:border-box;text-align:center;color:#fff;border:3px solid #fff;box-shadow:0 8px 24px rgba(0,0,0,.5);z-index:2;overflow:visible}
#vn .vn-cn{font-size:14px;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.6)}
#vn .vn-cr{font-size:clamp(34px,9vh,56px);font-weight:900;margin-top:14%;letter-spacing:.04em;text-shadow:0 3px 0 rgba(0,0,0,.35)}
#vn .vn-cnote{position:absolute;left:0;right:0;bottom:8px;font-size:11px;opacity:.9}
#vn .vn-r-SSR{background:linear-gradient(135deg,#ff7ab0,#ffd23f 30%,#7affc8 55%,#7ab8ff 80%,#d07aff);animation:vnshine 1.6s linear infinite;background-size:200% 200%}
#vn .vn-r-SR{background:linear-gradient(135deg,#a87a10,#ffd86a 45%,#c08a1a)}
#vn .vn-r-R{background:linear-gradient(135deg,#7a8494,#dfe6ee 45%,#8a94a4)}
#vn .vn-r-N{background:linear-gradient(135deg,#6a4a2a,#a8805a 50%,#5a3a1a)}
#vn .vn-r-Nm{background:repeating-linear-gradient(35deg,#555 0 6px,#4a4a4a 6px 12px);color:#ccc;filter:saturate(.3)}
#vn .vn-flake{position:absolute;width:12px;height:9px;background:linear-gradient(135deg,#fff3a8,#d8a420);border-radius:2px 5px 1px 4px;pointer-events:none}
#vn .vn-letter{display:none;position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) rotate(-1deg);width:min(420px,70%);max-height:60%;overflow:hidden;background:linear-gradient(#fbf3dc,#efe0b8);color:#3a2a14;border-radius:6px;padding:12px 20px;box-sizing:border-box;box-shadow:0 10px 30px rgba(0,0,0,.55);font-size:clamp(12px,2vw,15px);line-height:1.55;z-index:2;border:1px solid #c8b080}
#vn .vn-lt-h{display:block;text-align:center;font-size:1.3em;letter-spacing:.3em;margin-bottom:6px;color:#5a1a1a}
#vn .vn-lt-s{text-align:right;margin-top:6px;font-style:italic}
@keyframes vnin{from{opacity:0;transform:translate(-50%,10px)}}
@keyframes vnb{to{transform:translateY(4px)}}
@keyframes vnshine{to{background-position:200% 200%}}
`;(document.head||document.documentElement).appendChild(st)})();
