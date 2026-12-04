# mira — 次のチャットへの引き継ぎ（2026-12-02 JST）

この文書は前のチャットからの引き継ぎ情報です。次のチャットでは、以下のユーザー判断・仕様・確認結果を前提に、新しい依頼から作業を続けてください。完了済みの注文番号を再実装する必要はありません。現行の仕様・担当・作業状態は GitHub の main と Issue を確認してください。

## 1. プロジェクトと現在の再開地点

- mira は Panasonic Creative Workshop 2026 UI/UX デザインコースの提案を磨いた、採用担当者向けの操作できるポートフォリオです。コンセプトは「日々の『見る』から未来の『見える』へ。」。目と対象物との距離、視力記録、点眼、診察をつなぎます。ホーム・記録・目薬・診察の4タブです。
- 正本は [hika0204/mira](https://github.com/hika0204/mira)、公開先は [GitHub Pages](https://hika0204.github.io/mira/)。Vite の base は /mira/。React・TypeScript・Vite・Zustand・localStorage・SVG を使い、実際の医療機関との通信は行いません。
- この文書作成時に確認した引き継ぎ前の main は b3894de（PR #5）。画面の直近修正は b206557（O-029／T109）。その後 PR #4 の T110（01bc437・c797c8e、マージ c814cea）でクラウド運用と CI が入りました。
- 主な参照先は AGENTS.md、CLAUDE.md、docs/tasks.md、docs/figma-map.md、docs/figma-styles.md、docs/implementation-notes.md、docs/specs/。前のチャットに注入された旧 AGENTS.md 指示は、ユーザーが最後に適用終了と明示しました。次のチャットでリポジトリの最新版を読んでください。

## 2. 開発と連絡の進め方

- 最初は AGENTS.md と docs/luna-runbook.md を読み、§0 の手順で T01 から順に進め、Figma に画面が無いものは飛ばし、§10 の形式で報告する指示でした。T02・T03 の時点で AGENTS.md・docs/・assets/ を含むコミットと公開確認を依頼されました。Pages を設定できない場合は報告する方針です。当時は許可を取り直さず main に push してよいという承認がありました。
- 並行開発時は Codex が root（共通ファイル・マージ・ビルド・push・tasks 更新）、Sonnet が別レーンを担当。T17/T18 をビルド可能な状態で先に commit・push してから worktree を分ける指示がありました。ユーザーは当時、サブエージェントを同時上限まで使うよう依頼し、モデルは一時 terra を許可した後に luna に戻して続行しました。
- 旧運用では READY_TO_MERGE を確認し、1〜2レーンずつ型チェック・ビルド・4タブ遷移確認後に push してロック解除。main への書き込みは docs/parallel-dev.md §9 のロックを取り、PM 指示は .agent-handoff/pm-orders.md を開始時・各 push 後・長時間作業中30分ごとに読み、ack に状態と証跡を残す手順でした。この方法は T110 で廃止され、O-001〜O-030 と ack は docs/handoff/ に読み取り用の履歴として保存済みです。
- 現行はローカルPCを軽くするためのクラウド運用。GitHub Issue の pm-order と P0/P1/P2 を確認し、Issue ごとに codex/o-番号-短い名前 のブランチと PR を作ります。着手は status:doing とコメント、判断待ちは status:blocked／必要に応じ needs-user。PR に Closes #番号 と確認結果を記載します。
- PR #5 に反映されたユーザー判断では、PR の check 成功後に実装担当がマージし、PM は公開版を確認します。main は PR 経由と CI 成功が必須の方針です。GitHub の設定に実際に適用済みかは別途確認してください。Figma・iPhone・実装の比較スクショは Issue／PR に添付可。Public リポジトリなので実在の個人情報・医療情報・第三者の画像は含めません。
- .github/workflows/ci.yml は Ubuntu 24.04／Node 20 で型チェック・ビルド・Playwright WebKit。390×844・390×664・402×874 で4タブ・ナビ・横はみ出し・エラーを確認し、スクショを artifact に保存します。npm run test:e2e が入口。現行の tests/e2e/screens.spec.ts には、個別の文字・カード余白・下端ヒットテストまでの数値アサーションは未追加です。

## 3. ユーザーが決めたデザインと動作

- 正本 Figma は [pana_vive-prototype](https://www.figma.com/design/STTSMwmHfhNuZGFCThajV8/pana_vive-prototype)。フレームと Node ID は docs/figma-map.md を参照。画面は Figma に合わせ、比較画像の目測で数値を決めないでください。Figma MCP の get_design_context／get_metadata 等で Fill、Stroke、角丸、corner smoothing、不透明度、Glass、影、Auto Layout を取得し、必要なら実装の computed style と docs/figma-styles.md に並べます。Figma はユーザーが編集します。
- 添付の PF はユーザー自身のポートフォリオで、画像を貼った PDF。元名は 2160_balanced.pdf、ローカルへの受け渡し名は app_portfolio.pdf。添付内の文言とユーザーの作業指示は別扱い。ユーザーは、プロトタイプのアニメーションを待たず PF から動きを推定してよいと承認し、後に Figma プロトタイプもある程度完成して参考にできると伝えました。
- T13〜T16 の目薬は WAIT_FIGMA ではありません。旧 Figma の PF 参照フレームから進める明示承認があり、点眼チェック→当日のリング→年ヒートマップ→推定残量→ホーム ToDo の連動を P0 としました。ゆきの点眼は1日3回。公開版の背景画像は bg.jpg から bg_main2.jpg へ変更する依頼でした。
- 下部ナビは Figma 1:3748。非選択のホーム／記録 SVG が入れ替わっていたため T95 で照合し、4タブの選択時・非選択時を確認。共通調整には記録アイコン、ProfileSwitcher の余白、週の日曜始まり、視力推移 LineChart のグラデの面と平均線、診察のステータスバーがありました。
- Liquid Glass は Glisse に統一。以前の liquid-glass-react の採用案は上書きされ、liquid-glass-react、@zakisheriff/liquid-glass、@samasante/liquid-glass は使用しません。公式 [Docs](https://glisse.kelvinzhang.com/)・[GitHub](https://github.com/0kzh/glisse)・[npm](https://www.npmjs.com/package/glisse) と Agent Skill を参照。導入指示は npm install glisse と npx skills add 0kzh/glisse。リポジトリに .agents/skills/glisse/SKILL.md あり。
- Figma でガラスの部品に Glisse を使います。対象候補は Bottom Tab Bar、Segmented Control、Icon Button、Floating Button、Switch、Slider、Sheet、Menu 等。標準部品を優先し、形状が合わなければ Glass で構築。寸法・余白・角丸・配色を合わせ、アイコンは Figma SVG。refraction・frost・rim lighting・magnification・elastic deformation・spring・press・drag は Glisse の挙動を使い、Motion／CSS で重複させない。data-glisse-backdrop を設定し、Safari・Chrome・iPhone タッチと描画負荷を確認。Embla などガラスと無関係な依存や既存 UI の設計は維持します。
- 日本語は FOT-UD角ゴ_ラージ Pr6N（Adobe Fonts family は fot-udkakugo-large-pr6n、kit は sza7xlm）、本文 Medium 500、見出し・太字 Semi Bold 600。欧文・数字は Inter。T100 の実装は済み、公開配信検証は下記 Issue #2。
- ホームのせり上がるシート背景は #FFF 不透明度80%、背景ブラー30。T101 の参照画像は1・3枚目が React、2・4枚目が Figma。初期と展開を比較し、Figma MCP の実測と項目番号別結果を tasks に記録する依頼でした。
- ナビの Safari 白飛び対策は 1:3748 のピル #010035 10%、縁 白25%、未選択丸 #010035 25%。Safari で白の塗りを重ねません。icon-btn は塗り白25%・内側1pxの縁も白25%。Glass は Light −45°、Refraction 80、Depth 20、Dispersion 50、Frost 15、Splay 0。旧 S0 の白100%の縁は誤りです。
- 画面の文言・配置は Figma 準拠。診察券の例は「診察券」「スズキ ユキ」「No.604-8223」。Figma に無いデモ注記・リセットリンクとシート・「画像は仮素材」は削除。判断できない専用画面の要素は保持して BLOCKED と要素名を記録し、参照 Node ID を tasks に残します。

## 4. 主な実装・統合の経緯

- スキャンの sonnet/scan（ba9344e、当時 READY_TO_MERGE）の指示は、スキャンから点眼 ToDo を作らず、報告書記載の「受診報告書を担任に提出」「次の診断を予約」だけを登録すること。addVisionRecordFromScan で ToDo を upsert、applyScanTodos.ts の仮実装を置換、scanSample の場所を整理、ヘッダースキャンから pushScreen('scan-camera')。当時は結果に点眼設定への案内を追加しましたが、後の O-023 で Figma に無い案内は取り除きました。
- sonnet/verify の README とリセットリンクも統合する依頼がありました。スキャン入口、点眼の名称統一、「先週より」の ±0.0%、診察メモの医療文言を対応対象とし、診察ロックはマージ後に解除。リセットリンクは後のユーザー決定で削除。T16・T25・T26・T80・T81 の確認から T90（総合検証）・T91（README）へ進む順序でした。
- 別レーンの指定マージ順は sonnet/data → polish-records → polish-home → polish-medication → polish-consult。data と medication は追加修正時に READY_TO_MERGE へ戻るのを待つ指示。空だった agent/scan・agent/appointment・agent/home-polish は当時の作業整理の対象でした。
- T98 は Embla の診察券カルーセル。sonnet/carousel-2 の 4477379・90ae288 を 0cfe202 で統合し、公開版の幅402pxで中央カード345pxを実測。公開版でゆき→あき→ゆきの切替も確認。実機で縦スクロールと横スワイプが競合しないかは未確認。
- T99 は Figma SVG を svgr と共通 Icon 部品へ。単色 SVG は currentColor。T101 は項目別実測・公開確認済み。T103（O-008〜O-013、fix-round2.md）は R1〜R4 と T98 が Sonnet、T100・R6・R5 が Codex。統合順に records-fix、nav-fix、home-ring、carousel。R3 リングは React 側だけ12時始まり・時計回り。T103 の残りは tasks 参照。
- T104（O-015〜O-017、fix-round3.md）は S0〜S11。S8 診察券ガラス、S10 診察背景、S11 カード影を合わせて対応。T105（O-018、fix-round4.md）は Figma 数値／computed style の比較表・Safari ナビ白飛び・丸ボタン修正、iPhone 相当 WebKit と PC Chrome を確認済み。
- T97／T106（O-019、sheet-scroll.md）は共通 useSheetDrag をホーム・記録・目薬に適用。下げた状態では画面のどこからでも上げる。上げた状態では中身を最上部まで戻してさらに下へ引くと下がる。スクロール部は overscroll-behavior: contain、シート移動中は touchmove を passive:false で受け preventDefault。縦8pxを超えるまでドラッグとせず、タップ・横操作を妨げない。3画面の仕様5項目を WebKit エミュレーション／PC Chrome で確認。物理タッチ・トラックパッドは未確認。
- T107（O-020、fix-round5.md）の順は U1 → U4 → U2 → U5 → U3 → U6。U1 下端の帯を消し浮遊ナビ、U4 上部は Figma 5:2012（402×62、白1%・blur30）、U2 セグメント文字、U5 診察の見出しとカード間、U3 タブレット・スマホ記録 5:2395、U6「聞きたいこと」93:1080。U3/U6 の seed 変更は旧 localStorage を migrate。ユーザーの写真で赤い部分は Safari の上端（ステータスバー側）でした。アバター／ロゴ／スキャンがあるアプリ内ヘッダーはユーザー訂正により背景ブラーを削除（30bbbcd）。

## 5. Safari の背景・重なり・ナビ・シート

| 指示・状態 | ユーザー指定と確認結果 |
|---|---|
| O-021／07b3fc4 | 上下の Safari バーの裏にアプリ背景を描きます。html/body の背景を画面に追従させ、診察は紺系。外枠は 100lvh 相当で、theme-color #7565fb を補助として復元。末尾とナビに下側 safe area。WebKit の異なる可視高で4タブ確認。Safari のネイティブバーの透過は実機未確認。 |
| O-022／eeca6e3 | 下から「背景 → ヘッダー・ヒーロー → シート → 下部ナビ → ステータスバーのガラス帯（402×62）」。展開シートの上にアバター・mira ロゴ・スキャンボタンを出さない。5:1278／5:2395 を参照。ホーム・記録・目薬の上下状態を WebKit と PC Chrome で確認。 |
| O-023／O-024／930828e | Figma に無い注記とリセットを整理し、診察券とメモを修正。専用 Figma が無い予約変更・QR受付・点眼設定の注意文は残し、O-024 の残りは Issue #1。 |
| O-025／c8871da | 背景の描画層と操作部品の基準を分離。背景はツールバー裏まで、ナビは見える範囲の下端（dvh／visualViewport）と safe area 基準。可視高700／844相当で4タブのナビ全体と操作を確認。 |
| O-026〜O-028／T108／4b230b8 | 先に未コミット6ファイルを 79ce169 で保存。修正の順は O-028 → O-027 → O-026。記録外側の下 padding をシート内スクロール末尾へ移し、パネルを最下部まで伸ばす。折りたたみ上端は getBoundingClientRect で保護対象の下端を測り、ホームのプロフィール切替＋30px（5:1544）、記録の横軸ラベル＋206px（5:1806）、目薬のカレンダー／操作部＋32px。サイズ・プロフィール・期間・visualViewport の変化で再計測。ナビの可視領域基準は維持。WebKit 390×844／390×664／402×874 で確認。記録は低い画面でも elementFromPoint(195, innerHeight - 10) がシート内を返すことを確認。実機は未確認。 |

## 6. O-029／T109 — 直近の iPhone 指摘7件

ユーザーの実機比較画像は当時 .agent-handoff/review-round6/ にありました。b206557 を main に push し、公開 Pages の HTTP 200 と今回のビルド参照を確認済み。型チェック・ビルド・diff check 成功、WebKit の pageerror は0。実装の検証は Playwright WebKit の390×844・390×664です。物理 iPhone と Safari のネイティブツールバーは未確認です。

| 項目 | 要求・実測・結果 |
|---|---|
| V1 | 記録の「日・週・月・年」の文字を中央に。両サイズ・全ラベルで上7.5px、下8.5px、差1.0px。セグメント参照5:2080。 |
| V2 | 記録の棒グラフ描画部分を可視高に合わせ、Figma 5:2109 の149pxを上限、100pxを下限に調整。390×844で149px、390×664で100px。低い画面の「デバイス別の記録」見出しは y=637.1〜657.1。 |
| V3 | 診察のラベンダー面を最下部まで延長。「聞きたいこと」は93:1080（質問93:1167、履歴93:1183、ペン93:1173）に合わせました。カード上の編集・削除を外し、カードタップで編集シートを開き、削除はそのシート内。 |
| V4・V5 | 4画面のスクロール末尾にナビ72px＋下余白34px＋24px＋safe area（CSS 130px＋env）。最下部で最後のカードがナビ上端より16px以上上にある条件を、両サイズで確認。測定結果はホーム214px、記録24px、目薬24px、診察40px。 |
| V6 | 記録ログの「近い距離を検知」はオレンジ #FFA100、「解消」は紫 #7565FB。SVG の stroke は currentColor。ホームと記録のデバイス行もスマホはオレンジ、他は紫。 |
| V7 | ゆきの「使用中の目薬」に eye-drop-product.jpg（Figma 18:5189、128×128）を適用。mira-demo-v1 の保存版を v3→v4 にし、旧 placeholder データの画像も更新。薬名は既存データのまま。 |

V1・V5 の数値と V2・V3・V6・V7 のスクショ参照は、docs/tasks.md T109 と docs/handoff/pm-orders.ack.md にあります。元の画像はローカルの .agent-handoff/o029-evidence/ に保存され、GitHub の履歴にある相対画像リンクから参照できるとは限りません。

## 7. 残件と次のチャットの確認先

1. [Issue #1](https://github.com/hika0204/mira/issues/1) — O-024。予約変更、QR受付、点眼設定の注意文。該当 Figma が無いため既存文言を保持中。ユーザー判断または対象フレーム追加を待ちます。
2. [Issue #2](https://github.com/hika0204/mira/issues/2) — T100。Adobe Fonts の kit CSS は前回の公開確認で HTTP 412。Web Project に hika0204.github.io と localhost が登録された後、公開の CSS 配信、実際に描画されるフォント、幅・改行・行高を確認。本文500／見出し600、Inter の決定は済みです。
3. [Issue #3](https://github.com/hika0204/mira/issues/3) — T110。PR #4 でコード・CI・運用移行が入り、PR #5 にスクショ許可・マージ担当・main 保護方針が反映済み。ユーザー側のアカウント連携が残るという Issue。実際のブランチ保護、クラウドでの Figma MCP、クラウドで Issue→PR→CI→公開の試運転、手元プロセス・worktree の整理は、完了証拠を確認してから報告してください。PM 側の定期クラウド実行は PM 担当です。
4. WebKit は iPhone Safari のアプリ表示を確認する手段です。ネイティブの上下バー、アドレスバーの実機での伸縮と透過、実際の指による操作は実機で確認してください。指摘が再発したら新しい Issue と WebKit の座標／hit-test、必要に応じ実機画像を添えて追跡します。
