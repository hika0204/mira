# PMの指示への報告（書き手：luna だけ）

形式：`O-番号: TODO | DOING | DONE | BLOCKED — 一言（コミットID・理由など）`

O-001: DONE — T101のFigma実測・項目別結果記入・公開版確認を完了（4676fc9）。比較画像はブラウザ上で照合済み、ローカル保存不可の制約はtasks.mdへ記録。指示書は既に追跡済み。
O-002: DONE — T98〜T100の仕様書とtasks.md行は既に存在し、参照先を確認済み（4676fc9）。
O-003: DONE — Figma 18:5189の128×128製品画像枠へユーザー画像を取り込み、T102でalt／仮素材ラベルを調整。Chrome確認後、`debbc78`を`9a5e873`で統合し、記録を`cc8a566`としてpush。
O-004: DONE — `cc8a566` をmainへpushし、公開URL `https://hika0204.github.io/mira/` をブラウザで再度開いて表示を確認。T101を含む直近Pages run 40も成功済み。
O-005: DOING — T99共通基盤を`2b36402`としてcommit・push。O-007に従いT100を先行してからT98へ進む。T99の画面別アイコン置換は残る。
O-006: DONE — Adobe family／weight待ちの間T99基盤をcommit・push（`2b36402`）。O-007でT100の値が確定したため保留を解除。
O-007: BLOCKED — `fot-udkakugo-large-pr6n`、本文500・見出し600を実装済み。公開版でkit CSSが412 `precondition failed`。Adobe Fonts Web Projectの`hika0204.github.io`・`localhost` allowlist登録後に再確認する。
O-008: DOING — T100のチェックポイントをd02ac37として記録。O-011に従いrootはR5・R6を担当し、R1〜R4はSonnetのREADY_TO_MERGEを待つ。
O-009: DOING — R3はReact実装だけを12時始まり・時計回りにし、Figma/PF/モックアップとの差を意図的な差として記録する。
O-010: DOING — Figma/PF/モックアップは変更しない。R3統合後にimplementation-notesの記述を確認する。
O-011: DOING — root担当のR5/R6は実装・公開確認済み。T100はAdobe Fonts kit CSSの412により公開適用・computed確認がBLOCKED。4 Sonnetレーンは統合済み。
O-012: DONE — 指定4レーンを統合し`20b21e4`までpush。typecheck/build成功。公開版の4タブ、記録初期表示、診察券切替とQRデモを確認。確認結果を`c07b4b3`で記録。T98の中央幅345px修正はSonnetへ依頼中。
O-013: DONE — `20b21e4`をpush後、公開版でR1〜R4とT98のタブ遷移・初期表示・プロフィールloop・QRデモを確認。R5も4タブで確認し、結果を`c07b4b3`で記録。
O-014: DONE — `sonnet/carousel-2`（`4477379`・`90ae288`）を`0cfe202`でマージ・push。typecheck/build成功、Pages run #46成功。公開版を402×874で実測し中央カード345pxを確認。結果を`5beb52a`に記録してpushし、carouselロックを解除。T100はユーザー指示どおりBLOCKEDのまま。
O-015: DONE — T104 S0〜S9を項目別実測・実装・公開確認。checkpoint push（`70b9cdb`、`e80b278`、`bd4541c`、`4dfca39`）、S3縮小幅補正`0ed1300`、結果記録`5d7e8e2`をmainへpush。Playwright WebKit iPhone相当／PC Chromeで確認。
O-016: DONE — S10・S11をS8と合わせて実装・確認。診察panel白80%／blur30px／radius32px、R5 inset適用後y230px。Embla viewport上下padding40pxでcard shadow表示。source Pages run `46684005818`、結果docs `5d7e8e2`後のrun `46685643635` 成功。
O-017: DONE — 指定5段階のcheckpointをcommit/pushし、各push後に公開版をWebKit iPhone相当で確認。追加のS3 PC縮小幅ずれを測定して修正。最終source `0ed1300`、結果記録`5d7e8e2`、最終Pages run `46685643635` とWebKit公開4タブ確認済み。
O-018: DONE — 全画面スタイル表を作成・更新し、共通icon button gapを0に修正。`b7e88a4`・完了記録`695e807`をmainへpush、T105のPages run `46704841519` success。公開版をPlaywright WebKit iPhone相当390×844／Chrome PCで確認：4タブの選択・非選択アイコン、ナビ#010035 10%・白25% border・blur20（Safari白飛びなし）、丸ボタン48×48・白25% fill/stroke・radius32・gap0、scan camera→result・送信padding16/0。両エンジンでアプリエラー0件。未収集フレーム・MCPとユーザー実測差・corner smoothing近似・視力デモ値差は`docs/figma-styles.md`に記録。統合済み appointment/vision/scan/medication の各ロックを解除。
O-019: DONE — 共通`useSheetDrag`をhome・records・medicationに統合。実装SHA `b95c08c`、結果記録`bd33e18`をmainへpush。typecheck/build成功、Pages run `46713067410`（実装）と`46714526615`（docs）success。公開版で4タブとホーム／記録のsheet開閉を確認。3画面×5項目をWebKit touch emulation／PC Chromeで検証し、結果とsynthetic touch／実機未確認の制約を`docs/tasks.md`へ記録。home／records／medicationのlockを解除。
O-020: DONE — ユーザー指示でheader側 `.mira-top-glass` のbackdrop blurを削除し、safe-area専用overlayのみ維持。実装 `30bbbcd`、結果記録 `72bcebd` をmainへpush。公開WebKit 390×844（62px safe-area emulation）／PC Chromeで4タブ確認、header filter none・pageerror 0件。
O-021: DOING — Safari上下バー用の画面背景追従とlvh対応を実装・検証中。
O-021: DONE — `07b3fc4`をmainへpush。typecheck/build成功。Playwright WebKit 27.2・iPhone相当390×780/844で4タブを両viewport状態で確認し、html/body背景追従・appViewport/appShell全高・theme-colorを確認、pageerror 0件。SafariネイティブUIはWebKitに含まれないため実機バーの目視は未確認。
O-022: DOING — O-021のpush後に追加されていたP0指示を優先し、home/records/medicationのシートとヘッダーの重なりを修正・確認中。
O-022: DONE — `eeca6e3`をmainへpush。typecheck/build成功。WebKit 27.2 iPhone相当390×844とGoogle Chrome 1440×900で、home/records/medicationのシート下げ・引き上げ、ヘッダーとの重なり、ナビ前面を確認。sheet/header/navのhit-test成功、pageerror 0件。
O-025: DOING — O-021の全画面背景は維持し、ナビと3シートの下位置をvisual viewport基準に分離中。
O-025: DONE — `c8871da`をmainへpush。typecheck/build成功。Playwright WebKit iPhone相当390×844でvisualViewport高さ700/844を模擬し、4タブすべてでナビ全体の可視性・操作、背景キャンバス全高、シート下位置追従を確認。SafariネイティブUI自体はPlaywrightに描画されないため、実機のバー透過は未目視。
O-023: DOING — O-024のFigma照合に従って独自のreset・demoラベルを整理中。
O-024: DOING — 最新mainとPF参照をMCPで確認。画面の無い予約編集・QR受付・点眼設定は保持してBLOCKED記録を作成中。
O-023: DONE — O-024のFigma基準に従い、Figmaに無いreset link/sheet/action、スキャンのdemo/sample tag、視力の重複注記、仮素材badgeを除去。診察券・受診後メモを修正。`930828e`をmainへpush。
O-024: BLOCKED — 予約編集、QR受付sheet、点眼設定の専用Figma frameが無く、既存の模擬／医療注意文は保持。診察header設定icon `20:11302` はprototype reactionなし。参照Node IDと未解決項目を`docs/tasks.md`に記録。`930828e`をmainへpush。
O-028: DOING — 記録シートの下端帯を先に修正する。先に未コミット6ファイルをcheckpoint pushし、O-027/O-026の動的位置計算とまとめて検証する。
O-027: DOING — Figma実測の隠せない部品下端から、home +30px・records +206px・medication +32pxでstopを計算する。
O-026: DOING — 3画面の画面下端までパネルを伸ばし、指定viewportと上げ下げ状態を検証する。

## O-028 / O-027 / O-026 実測結果（2026-12-02）

- チェックポイントとして未コミット6ファイルを `79ce169` で先にcommit・push済み。その後、sheet stopを部品の`getBoundingClientRect()`基準に変更。
- Figma: `5:1544` profile switcher bottom 532px → home sheet top562px = 30px。`5:1806` x-axis labels bottom485px → records sheet top691px = 206px。Medication `20:12444` control row〜`18:5168` Details = 32px。
- Playwright WebKit（390×844 / 390×664 / 402×874）でhomeは470.28→500.28（30px）、recordsは454→660（206px）、medication settled month controls 522→554（32px）。Records panel bottomは各viewportの高さと一致。`document.elementFromPoint(195, innerHeight - 10)` は390×844でsheet child、390×664でsheet panel、402×874でsheet childを返した。ナビも各サイズで全体がviewport内。
- Records day/week/month/yearはいずれも同じ206px gap。Medication year view（402×874）は495.63→527.63（32px）。390×664でmedicationのsettled panel bottomは664px。
- Expanded stop（WebKit 402×874）: home y37px、records y38px、medication y178px。pageerror 0件。
- `npm run typecheck`、`npm run build`、`git diff --check`成功。Viteは既存JS chunk 568.12KBのwarning。実機iPhone Safariは未確認。PlaywrightのWebKitでSafariネイティブtoolbarの描画はないため、O-028指定のbottom hit-testで被覆を確認。

O-028: DONE — `4b230b8`をmainへpush。公開Pages HTTP 200を確認。Playwright WebKit 390×664でRecords panel y=660〜664、gap206px、`elementFromPoint(195,654)`はpanel内、ナビ可視、pageerror 0件。
O-027: DONE — `4b230b8`。WebKitで3画面の部品下端からの間隔を測定：home30px、records206px、medication32px。期間切替と目薬の年表示でも同じFigma間隔。
O-026: DONE — `4b230b8`。WebKit 390×844／390×664／402×874で3画面、ナビ可視・背景パネル下端・collapsed hit-testを確認。拡大位置もWebKit 402×874でhome37px、records38px、medication178px。実機iPhone Safariは未確認。

O-029: DONE — `b206557`をmainへcommit・push。V1〜V7を修正・検証し、`docs/tasks.md` T109と`docs/figma-map.md`を更新。main lock解放済み。

### O-029 V1〜V7 検証結果（WebKit iPhone相当）

- V1（390×844／390×664）：「日・週・月・年」各ボタン32px高。文字範囲は上7.5px／下8.5px、差1.0px。4セグメントすべて一致。
- V2：plot高は390×844で149px（Figma上限）、390×664で100px（下限）。390×664でも「デバイス別の記録」見出し y=637.1〜657.1 が表示内。
- V3：Figma `93:1080` に合わせた質問カード・回答メモ。カード上に編集／削除なし。カードtapで編集sheet、削除ボタンはsheet内。390×844／390×664で確認。
- V4/V5：V5は末尾までスクロールした最終カード下端とナビ上端の間隔。390×844／390×664とも、home 214/214px、records 24/24px、medication 24/24px、consultation 40/40px。すべて16px以上。
- V6：今日のログでalertアイコンはオレンジ `rgb(255,161,0)`、returnedは紫 `rgb(117,101,251)`。SVG stroke属性は`currentColor`。home/recordsのデバイスアイコンも紫・スマホはオレンジ。
- V7：Yukiの使用中目薬の画像は両サイズで`/mira/assets/medications/eye-drop-product.jpg`、naturalWidth 128px。旧persist v3を読み込み、v4へ移行して画像を更新。
- `npm run typecheck`、`npm run build`、`git diff --check`成功。production JS chunk 572.17kBの既存warning、pageerror 0件。実機iPhone Safariは未確認。
- GitHub Pages公開URLはHTTP 200。公開HTMLがO-029ビルドの`assets/index-Do4o59NK.js`を参照していることを確認。
- WebKit screenshots（390×844／390×664）：V2 [844](o029-evidence/V2-records-390x844.png)・[664](o029-evidence/V2-records-390x664.png)、V3 [質問カード844](o029-evidence/V3-consult-390x844.png)・[664](o029-evidence/V3-consult-390x664.png)・[編集sheet844](o029-evidence/V3-edit-390x844.png)・[664](o029-evidence/V3-edit-390x664.png)、V6 [844](o029-evidence/V6-records-390x844.png)・[664](o029-evidence/V6-records-390x664.png)、V7 [844](o029-evidence/V7-medication-390x844.png)・[664](o029-evidence/V7-medication-390x664.png)。V1の確認画面も同フォルダに保存。
