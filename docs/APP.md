# キングダムレイド アプリ化メモ

## しくみ
- アプリは「入れ物」。中身は `capacitor.config.json` の `server.url`（GitHub Pages）から毎回読みこむ。
  → ゲームを直して push すれば、アプリにもそのまま反映（ストアの出し直し不要）。
- ストアの出し直しが要るのは、アプリ名・アイコン・課金や広告の仕組みを変える時だけ。

## Android 版を作る手順（Mac / Windows どちらでも可）
1. Node.js と Android Studio を入れる
2. このリポジトリで
   ```
   npm install
   npx cap add android
   npm run android
   ```
3. Android Studio が開くので、上の ▶ でスマホ/エミュレータに入れて確認
4. 公開用は Build → Generate Signed App Bundle（.aab）→ Google Play Console にアップロード

## iPhone 版
- Mac と Xcode が必要（ない場合は Codemagic などのクラウドビルドで代用）
- `npx cap add ios` → `npm run ios`

## 広告・課金・通知の差し込み口
| 何 | ゲーム側（ui.js） | アプリ側（native/bridge.js） |
|---|---|---|
| リワード広告 | `adShow(onDone)`（1日8回まで、`AD_MAX`） | `KR_NATIVE.showRewardAd` → AdMob |
| 竜晶石の購入 | `buyGem(pack, onDone)` | `KR_NATIVE.buy`（課金プラグイン導入後に実装） |
| 通知 | （これから） | `KR_NATIVE.notify` → ローカル通知 |

- ブラウザ版では `KR_NATIVE` が無いので、仮の広告（3秒）と想定購入のまま動く。
- `index.html` で `native/bridge.js` を読みこむ（Capacitor がいない時は何もしない）。
- AdMob 登録後、`bridge.js` の `REWARD_ID` を本物のIDに替え、`isTesting` を false にする。

## 根岸さんがやること（出す時）
- Google Play 開発者登録（初回 25ドル）
- AdMob 登録 → アプリを登録してリワード広告ユニットIDを取る
- （iPhone 版）Apple Developer Program 登録（年 99ドル）
