// アプリ版だけで動く橋渡し。ゲーム側の adShow() / buyGem() はここの KR_NATIVE があれば本物を使う。
// ブラウザ版では Capacitor がいないので何もしない（仮の広告・想定購入のまま）。
(function(){
  const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
  const P=C.Plugins||{};
  // ▼ AdMob のリワード広告ユニットID（AdMob 登録後に差し替え）。今は Google 公式のテスト用ID。
  const REWARD_ID={android:'ca-app-pub-3940256099942544/5224354917',ios:'ca-app-pub-3940256099942544/1712485313'};
  const plat=C.getPlatform();
  window.KR_NATIVE={
    showRewardAd(cb){const A=P.AdMob;if(!A){cb(false);return}
      let done=false;const fin=ok=>{if(!done){done=true;cb(ok)}};
      A.addListener('onRewardedVideoAdReward',()=>fin(true));
      A.addListener('onRewardedVideoAdDismissed',()=>setTimeout(()=>fin(false),300));
      A.prepareRewardVideoAd({adId:REWARD_ID[plat],isTesting:true}).then(()=>A.showRewardVideoAd()).catch(()=>fin(false))},
    // ▼ 課金：ストアの課金プラグイン導入後にここを実装（商品ID例 gems_80, gems_500 ...）
    buy(productId,cb){alert('課金はまだ準備中です');cb(false)},
    // ▼ 通知：建設完了・金庫満タン・襲撃など
    notify(id,title,body,atMs){const N=P.LocalNotifications;if(!N)return;N.schedule({notifications:[{id,title,body,schedule:{at:new Date(atMs)}}]})}
  };
  if(P.AdMob)P.AdMob.initialize({initializeForTesting:true});
})();
