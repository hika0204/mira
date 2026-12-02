# Figma マップ

正本：pana_vive-prototype（File Key `STTSMwmHfhNuZGFCThajV8`）
https://www.figma.com/design/STTSMwmHfhNuZGFCThajV8/pana_vive-prototype

更新方法：docs/luna-runbook.md §2。**毎セッション最初に同期し、最終同期日時を書き換える。**

## 最終同期

| 日時 | 実施者 | 内容 |
|---|---|---|
| 2026-12-03 00:16 JST | Codex | O-033開始時にページ一覧を再取得（`main` `0:1` のみ）。トップレベル画面フレームは前回から変更なし。ホーム `5:1544`、診察 `20:11289`、スキャン中 `20:14226`・結果 `20:14251`（各402×874）を再照合。遷移ノード `20:14810 → 20:11289`（scan-result→consultation、CUSTOM_SPRING 645.56ms）と、結果画面の「戻る」`20:14253 → 20:14226`（scan-result→scan-camera）を確認。Figmaは編集していない。 |
| 2026-12-02 21:50 JST | Codex | O-032開始時に正本のページ一覧と`main`（`0:1`）全トップレベルフレームを再取得。home `5:1544`/`5:1278`、records `5:1806`/`5:2739`/`5:2395`/`18:3751`、medication `18:4742`/`18:6699`、consultation `20:11289`/`93:1080`、vision `20:9981`/`20:10406`、scan `20:14226`/`20:14251`を確認。現行Figmaのreactionを対象フレームの子孫まで読み取り、サブ画面遷移のあるノードと値は下記「O-032 motion reactions」に記録。予約編集・オンライン診療・点眼設定・検査詳細の専用フレームは無い。Figmaは編集していない。 |
| 2026-12-02 17:48 JST | Codex | O-029開始時にページ一覧を再取得（`main` `0:1` のみ）。records `5:1806` の記録期間Selector `5:2080` は370×40px、各ボタン90.5×32px、Data Bars `5:2109` は149px高。診察展開 `93:1080` のQuestions Section `93:1160`、Questions List `93:1166`、Question Card `93:1167`、History Card `93:1183` と、Product Image `18:5189`（128×128px・角丸16px）をコンテキスト／スクリーンショット付きで確認。ペンアイコン`93:1173`のFigma SVGを取得。 |
| 2026-12-02 13:14 JST | Codex | O-023/O-024対応でページ一覧と`main`（`0:1`）の全トップレベルフレームを再取得。点眼展開`18:6699`、診察`20:11289`・展開`93:1080`、視力`20:9981`/`20:10406`、スキャン`20:14226`/`20:14251`、ホーム展開`5:1278`をスクリーンショット付きで再確認。スキャンのデモタグ、結果の点眼案内、視力の別凡例、reset linkは各フレームに無い。診察券UIは存在する。予約編集・QR sheet・点眼設定の専用フレームは無し。設定icon `20:11302` のprototype reactionsは0件、QR開始のicon `20:11299` はscan `20:14226` へ遷移。現main `20:11289` の試作氏名は「松下 雪」、PF `35443:93525` は「鈴木 雪」。 |
| 2026-12-02 12:13 JST | Codex | ユーザー指示によりT107/U4のheader側 `.mira-top-glass` からbackdrop blurを削除。白1%面は維持し、Figma Status Bar `5:2012` 対応のsafe-area専用blurだけ残す。 |
| 2026-12-02 04:47 JST | Codex | T107/U4のユーザー再指摘を反映。Status Bar `5:2012` はmainページ上のx=0,y=0,402×62px。赤く示された最上部領域を下のheader glassとは別のsafe-area overlayとして実装し、既存glassはsafe-areaの下から開始させる。Safari UIを紫で塗っていたopaque `theme-color`指定を除去。Figma MCP contextでは `StatusBarIPhone` componentとして返る。 |
| 2026-12-02 04:18 JST | Codex | O-020/T107のU1〜U6を再測定。home `5:1544`・診察 `20:11289` は402×874。診察header `20:11296` はy=62・402×80、タイトル`20:11297` はローカルy=24・64×32→画面y=86〜118、Patient Card Carousel `20:11305` は画面y=142、見出し〜カード間24px。記録展開`5:2395` の良好時間はMira268分・タブレット31分・スマホ52分、表示合計は298/32/83分。selector `5:2080` は370×40、padding4、各button90.5×32。入力済み質問`93:1080`はゆき（Figma表示名：松下 雪）のフレーム。Status Bar `5:2012` は402×62、`93:1189` のコンテキストは白1%・blur15px。T107仕様書のblur30px指定を実装し、差を記録。 |
| 2026-12-02 00:54 JST | Codex | T104公開確認を追記。S1 `5:1300` badge141×71、S3 `5:2080` selector370×40／button90.5×32、S8 `20:11963` card345×214・radius16・shadow0/4/30/#00025%、S10 `20:11361` content y292・top radius32・white80% overlayを実装値と照合。S3のPC縮小幅はlayout CSS pixels基準へ修正し、WebKit／Chromeの4状態で選択中心差0px。 |
| 2026-12-01 23:53 JST | Codex | T104追加実測：records Percentage `5:2077` の `74` はInter Bold 48px・letter-spacing -5%、`%` はInter Bold 32px・letter-spacing -3%。Medication schedule icon `I18:6791;35351:107064`（未完了）と`I18:6792;35297:53852`（完了）は各48×48px。未完了フレームの塗りは白100%＋#7565FB 10%、完了フレームは#F6F7FB。 |
| 2026-12-01 22:40 JST | Codex | O-015/O-016開始時にページ一覧と`main`（0:1）のトップレベルフレームを再同期。home `5:1544`、records `5:1806`、medication `18:4742`、hospital `20:11289` は402×874px、navigation `1:3748`、表情set `1:3600`、Patient Card Carousel `20:12069` を確認。各対象でdesign contextとスクリーンショットを取得。追加実測：Time Range Selector `5:2080` は370×40、4ボタンは各90.5×32（x=4/94.5/185/275.5）。Distance Percentage `5:1300` は141×71、数字32px・%20px・説明12px/letter-spacing 0.6px。中央Patient Card `20:11963` は345×214、角丸16px、塗り#7565FB 50%、内側白25% 1px線、shadow 0/4/30/0 black25%。hospital Main Content `20:11361` は画面内y=292、402×1188px、上角32px・下角0px、画像fill＋白80% overlay。 |
| 2026-12-01 20:38 JST | Codex | O-011継続時にページ一覧を再取得。`main`（0:1）だけで、主要画面ID／402×874pxは維持。records day `5:1806` はroot上余白62px。`Patient Card Carousel` `20:12069`（442×804.875）と中央カード`20:11963`（345×214）、縮小カード`20:11981`（258.75×161.5）を測定。 |
| 2026-12-01 20:08 JST | Codex | 作業再開時にページ一覧を再取得。`main`（0:1）のトップレベル画面ID・寸法を確認し、home `5:1544` のデザインコンテキスト／スクリーンショットとStatus Bar `5:1750` のメタデータ／コンテキストを再取得。Status Barはx=0,y=0,402×62px、homeの上余白は62px。home `5:1544`、records `5:1806`、medication `18:4742`、consultation `20:11289` は402×874px。 |
| 2026-12-01 19:29 JST | Codex | T100着手時にページ一覧（`main` 0:1）とトップレベルフレームを再取得。home 5:1544、records 5:1806、medication 18:4742、consultation 20:11289 はすべて402×874で維持。4画面のdesign context／スクリーンショットと文字スタイルを再確認し、A P-OTF UD Shin Go Pr6N R/M/DB、Inter Regular/Medium/Semi Bold/Boldを観測。Adobe kitはユーザー指定のFOT-UDKakugoへ差し替え、既存Figmaウェイト差は維持する。 |
| 2026-12-01 18:41 JST | Codex | `main` ページの目薬月カレンダー（18:4742）を再確認。使用中の目薬カード `Medication Summary` 内 `Product Image`（18:5189）は128×128px、角丸16px、object-cover。ユーザー提供の点眼製品画像をこの領域へ割り当てた。 |
| 2026-12-01 19:16 JST | Codex | T99用に `home` のToDo／デバイス（5:1410、5:1429）と読み取り結果（20:14251）を再取得し、各アイコン枠とサイズを確認。各SVG素材は24×24の原寸を保持して使う。 |
| 2026-12-01 17:27 JST | Codex | T101でページ `main`（0:1）と全トップレベルフレームを再取得。home初期 `5:1544`・引き上げ `5:1278`、navigation `1:3748`、距離スコア `5:1556`、記録カード `5:1575`、ToDo `5:1410`、デバイス `5:1429` のコンテキストとスクリーンショットを取得し、実測値をtasks.mdに転記。 |
| 2026-12-01 17:07 JST | Codex | T96対象画面 `18:4742`（目薬）、`20:11289`（診察）、`20:9981`（視力履歴）の最新コンテキストとスクリーンショットを取得。ページ構成・画面IDは変更なし。|
| 2026-12-01 16:47 JST | Codex | 最新ページ一覧・`main` のトップレベルフレームを再取得。T96対象の `Distance Percentage` `5:1300`、記録の `Time Range Selector` `5:2080`、`toggl` `20:14615`、`Patient Card Carousel` `20:12069` をスクリーンショット付きで確認。|
| 2026-12-01 16:00 JST | Codex | Figma `main` の navigation `1:3748` のアイコン割当てを再確認。glassEffect を持つレイヤーIDを T96 の一覧へ記録。|
| 2026-12-01 15:21 JST | Codex | `main`（0:1）のトップレベルを再取得。ホーム・記録・目薬・診察・スキャンの既存参照IDを確認。 |
| 2026-12-01 09:44 JST | Codex | `AGENTS`（0:1）のページ・全トップレベルフレームを再取得。点眼18:4742/18:6699、診察20:11289、視力20:9981/20:10406、スキャン20:14226/20:14251を確認し、デザインコンテキストとスクリーンショットを取得。keyframe motion は検出されず、画面遷移はmotion-specと利用可能なFigmaプロトタイプを参照する。 |
| 2026-12-01 09:03 JST | Codex | `AGENTS`（0:1）のページとフレームを再同期。記録週5:2739・日5:1806・週展開18:3751・日展開5:2395（全402×874）を確認し、スクリーンショットを取得。T17/T18で参照。 |
| 2026-12-01 08:42 JST | Codex | home 5:1544（402×874）をT11・T12の実装時に再確認。距離リング5:1556、表情set 1:3600、詳細sheet 5:1309、ToDo 5:1406、端末別5:1429。静止74%にはヒント無し。 |
| 2026-12-01 08:17 JST | Codex | `AGENTS`（0:1）のページ一覧とトップレベルフレームを再同期。home 5:1544 / 展開状態5:1278、記録5:1806・5:2739・5:2395、hospital 1:6965 を確認。header 5:1546 とプロフィール切替行5:1570の構造・寸法・スクリーンショットを取得 |

## ページとフレームの構成（今回の同期）

- 2026-12-02 O-032開始時に再取得。ページ `0:1` の現名称は `main`。下記画面ID・フレームID・寸法は維持。背景 `bg_main2` は `40:14969`。

- ページ一覧：`main`（0:1）の1ページ。画面ID表の旧ページ名 `AGENTS` は同じページを指す。
- `home` セクション（1:5539）：ホーム初期状態は `home`（5:1544、402×874）。展開状態は `home/scroll-up`（5:1278、402×874）で、今日の記録・やることリスト・デバイス別記録が展開される。T101で両状態を再取得。
- `detail` セクション（1:5541）：日（5:1806）・週（5:2739）・日展開（5:2395）・週展開（18:3751）、全402×874。
- `calender` セクション（18:5084）：点眼の月カレンダー（18:4742）と下部詳細を展開した状態（18:6699）、両方402×874。年ヒートマップはこのFigmaページに無い。
- `hospital` セクション（1:6683）：診察画面（20:11289）および視力画面（20:9981、20:10406）、いずれも402×874。20:9981は検査履歴が一部見える状態、20:10406は履歴を展開した状態。
- `scan` セクション（20:12453）：読み取り中（20:14226）と読み取り結果（20:14251）、両方402×874。
- `assets` セクション（1:6964）：背景 `bg`（1:4844、402×874）、プロフィール素材 `user-icon_matsushita`（1:7163、256×256）。
- `Components` セクション（1:3569）に `header`（1:3686）、`navigation`（1:3748）、`icon-btn`（5:1268）。
- 名前に `WIP` を含む画面フレームは見つからなかった。

## T95 / T96 ナビゲーションと glassEffect（2026-12-01 16:00 JST）

- Figma navigation `1:3748` の Default variant は、左のアイコン（`1:3750` / 子画像 `1:3751`）がホーム、次のアイコン（`1:3753` / 子画像 `5:1232`）が記録。参照アセットは順に `d7084.svg`、`491d4.svg`。実装の非選択 `nav-home.svg` と `nav-records.svg` をこの並びに合わせた。選択状態のSVGは正しいため変更なし。
- ライブラリの再利用元は navigation の Default `1:3749`・Variant2 `1:3761`・Variant3 `1:3773`・Variant4 `1:3785`、icon-btn の Tap `5:1266`・Default `5:1267`。以下は各画面で glassEffect が表示中のレイヤー（ノードID、レイヤー名）。

| Figmaセクション | glassEffect レイヤーID（レイヤー名） |
|---|---|
| home `1:5539` | `5:1287` (icon-btn), `5:1300` (Distance Percentage), `I20:12348;20:12302` (icon-btn), `I20:12348;20:12304` (icon-btn), `5:1484` (navigation), `5:1553` (icon-btn), `20:14931` (Distance Percentage), `I20:12339;20:12302` (icon-btn), `I20:12339;20:12304` (icon-btn), `5:1752` (navigation) |
| detail `1:5541` | `I20:12393;20:12302` (icon-btn), `I20:12393;20:12304` (icon-btn), `5:2080` (Time Range Selector), `5:2184` (Insight Message), `5:2186` (Ellipse 2856), `5:2187` (Ellipse 2857), `5:2188` (Ellipse 2858), `5:2014` (navigation), `I20:12426;20:12302` (icon-btn), `I20:12426;20:12304` (icon-btn), `5:3084` (Time Range Selector), `5:3161` (Insight Message), `5:3163` (Ellipse 2856), `5:3164` (Ellipse 2857), `5:3165` (Ellipse 2858), `5:3025` (navigation), `I20:12427;20:12302` (icon-btn), `I20:12427;20:12304` (icon-btn), `18:3768` (Time Range Selector), `18:3883` (Insight Message), `18:3885` (Ellipse 2856), `18:3886` (Ellipse 2857), `18:3887` (Ellipse 2858), `18:4048` (navigation), `I20:12417;20:12302` (icon-btn), `I20:12417;20:12304` (icon-btn), `5:2412` (Time Range Selector), `5:2516` (Insight Message), `5:2518` (Ellipse 2856), `5:2519` (Ellipse 2857), `5:2520` (Ellipse 2858), `5:2681` (navigation) |
| calender `18:5084` | `I20:9254;20:8134` (Time Range Selector), `I20:12444;20:12302` (icon-btn), `I20:12444;20:12304` (icon-btn), `18:5029` (navigation), `18:6712` (Time Range Selector), `18:6777` (icon-btn), `18:6780` (icon-btn), `18:6828` (navigation) |
| vision-history `20:9981 / 20:10406` | `20:10208` (icon-btn back), `20:10211` (icon-btn right spacer), `20:10112` (navigation), `20:10409` (icon-btn back), `20:10412` (icon-btn right spacer), `20:10601` (navigation) |
| consultation `20:11289` | `I20:12244;20:11945`, `I20:12244;20:11963`, `I20:12244;20:11981` (Patient Card), `20:11291` (navigation), `20:11299` (icon-btn scan), `20:11302` (icon-btn settings) |
| scan `20:12453` | `20:14241` (Frame 427320701), `20:14248` (icon-btn), `20:14253` (Frame 427320701), `20:14260` (icon-btn) |

Figma の icon-btn は Glisse `Button`、navigation は Glisse `TabBar`、Time Range Selector は Glisse `SegmentedControl`、操作トグルは Glisse `Switch`、Distance Percentage・Insight Message・Patient Card は Glisse `Glass` で実装する。サイズ・アイコン・余白は各Figmaレイヤーの寸法に合わせる。

### Liquid Glass component masters

| Figma component | glassEffect layer IDs |
|---|---|
| navigation variants | `1:3749`, `1:3761`, `1:3773`, `1:3785` |
| icon-btn variants | `5:1266` (Tap), `5:1267` (Default), `20:12302/12304` (yuki), `20:12310/12312` (misaki), `20:12318/12320` (lulu) |
| Calender Time Range Selector | `20:8134`, `20:8694` |
| Patient Card Carousel | `20:11890`, `20:11908`, `20:11926`, `20:11945`, `20:11963`, `20:11981`, `20:12000`, `20:12018`, `20:12036` |

Figma icon-btn instances map to the home/common-header scan control, profile switches on home/records/medication, medication year arrows, consultation scan/settings, scan close/next/back, and the vision-history back button. The `20:10211` and `20:10412` vision-history icon-btn instances are opacity-zero spacer layers; they are recorded but not rendered as controls. The navigation, Distance Percentage, Time Range Selector, Insight Message, Patient Card, and decorative ellipse layers are glass surfaces and use Glisse components where they have an interactive or visible counterpart.

## 状態の意味

- `READY`：実装してよい（名前に WIP を含まないトップレベルフレーム）
- `WIP`：名前に WIP を含む。実装しない
- `CHANGED`：実装後にFigma側が更新された可能性あり。スクショを取り直して差分を直す
- `DONE`：実装・比較済み
- `REMOVED`：Figmaから消えた
- `PF_REF`：新Figmaに無いため、下の「PF参照フレーム」（旧ファイル）から推定して実装する／した

## 画面ID 一覧（コードの ScreenId と同じ文字列）

フレームが出てきたら「Frame ID」以降を埋める。Figmaの画面が下の一覧に無い場合は行を追加する。

| 画面ID | 画面 | タブ | Figmaページ | Frame ID | フレーム名 | 状態 | 参照日時 | タスク | 不明点 |
|---|---|---|---|---|---|---|---|---|---|
| home | ホーム | home | main | 5:1544 | home | DONE | 2026-12-02 21:50 JST | T11,T12,T100,O-032 | 402×874。O-032でフレーム・reactionを再確認。74%表示。header 5:1546、プロフィール行5:1570、キャラクターset 1:3600。 |
| home-slideup | ホーム（記録シート展開） | home | AGENTS | 5:1278 | home/scroll-up | CHANGED | 2026-12-01 08:17 JST | T81 | 402×874。今日の記録・やることリスト・デバイス別記録が見える展開状態 |
| records | 記録（週表示） | records | AGENTS | 5:2739 | detail_week | DONE | 2026-12-01 09:03 JST | T17,T18 | 402×874。週グラフ・比較値・助言・デバイスsheet。Figma screenshot `docs/figma-shots/records.png`。展開状態18:3751 |
| records-day | 記録（日表示） | records | main | 5:1806 | detail_day | DONE | 2026-12-02 21:50 JST | T17,T18,T100,T103 | 402×874。O-032でフレームを再確認。6:00–0:00日グラフ・助言・デバイスsheet。rootはpt-[62px]。展開状態5:2395 |
| records-week-scroll | 記録（週表示・展開） | records | AGENTS | 18:3751 | detail_week_scroll-up | DONE | 2026-12-02 21:50 JST | T18,O-032 | 402×874。O-032でフレームを再確認。端末別の利用時間・今日のログまで表示。Figma screenshot `docs/figma-shots/records-week-expanded.png` |
| records-day-scroll | 記録（日表示・展開） | records | AGENTS | 5:2395 | detail_day_scroll-up | CHANGED | 2026-12-02 21:50 JST | T18,T107,O-032 | 402×874。O-032でフレームを再確認。Mira 268/298分、タブレット31/32分、スマホ52/83分。下部ナビと今日のログまで表示。 |
| records-device | デバイス別の詳細記録 | records | 旧PF (33459:22) | 35443:98698 | 02_detail_day | PF_REF | 2026-12-01 06:37 JST | T18 | 独立画面は新Figmaに無し。PFの記録画面を参照 |
| medication | 目薬（月カレンダー） | medication | main | 18:4742 | calender | READY | 2026-12-02 21:50 JST | T13,T14,T16,T100,O-032 | 402×874。O-032でフレーム・reactionを再確認。T100で最新contextとスクリーンショットを再確認。 |
| medication-expanded | 目薬（詳細展開） | medication | AGENTS | 18:6699 | calender | READY | 2026-12-02 21:50 JST | T13,T14,T16,O-032 | 402×874。O-032でフレームを再確認。月カレンダー下部に今日の点眼・使用中の目薬・残量・オンライン診療導線 |
| medication-year | 目薬 年カレンダー | medication | 旧PF (33459:22) | 35448:116743 | calender | PF_REF | 2026-12-01 09:57 JST | T15 | 新Figmaに独立フレームは無いが、プロトタイプで18:4742から「年」切替を確認。12か月ヒートマップの挙動は確認できたため、細部の見た目はPF年カレンダーを参照 |
| medication-settings | 点眼設定 | medication | AGENTS §8 | | | PF_REF | 2026-12-01 06:37 JST | T26 | 専用PFフレーム未特定。AGENTS §8から最小構成を推定 |
| consultation | 診察 | consultation | main | 20:11289 | hospital | CHANGED | 2026-12-02 21:50 JST | T19–T21,T100,T107,O-032 | 402×874。O-032でフレーム・reactionを再確認。header y=62 h=80、中央カード上端y=142。展開 `93:1080` は402×1480。 |
| consultation-notes | 聞きたいことの追加・編集 | consultation | 旧PF (33459:22) | 35443:93525 | 04_hospital | PF_REF | 2026-12-01 06:37 JST | T21 | 専用画面なし。診察PFの部品・トークンを参照 |
| appointment | 診察予約・確認・変更 | consultation | 旧PF (33459:22) | 35443:93525 | 04_hospital | PF_REF | 2026-12-01 06:37 JST | T25 | 専用画面なし。診察PF内の予約カードを参照 |
| vision-history | 視力の推移 | consultation | AGENTS | 20:9981 | hospital_eyesight | READY | 2026-12-02 21:50 JST | T22,O-032 | 402×874。O-032でフレーム・reactionを再確認。グラフ＋検査履歴。将来年齢10–11歳の目盛りに値を描かないこと |
| vision-history-expanded | 視力の推移（履歴展開） | consultation | AGENTS | 20:10406 | hospital_eyesight | READY | 2026-12-02 21:50 JST | T22,O-032 | 402×874。O-032でフレーム・reactionを再確認。過去4件の検査履歴を表示 |
| vision-detail | 検査結果の詳細 | consultation | AGENTS §8 | | | PF_REF | 2026-12-01 06:37 JST | T22 | 専用フレーム未特定。AGENTS §8から推定 |
| scan-camera | 受診報告書スキャン | consultation | AGENTS | 20:14226 | scan_step01 | DONE | 2026-12-03 00:16 JST | T23,O-032,O-033 | 402×874。O-033でフレーム・reactionを再確認。Figmaの背景・サンプル報告書素材を使用。 |
| scan-result | 読み取り結果の確認 | consultation | AGENTS | 20:14251 | scan_step02 | DONE | 2026-12-03 00:16 JST | T24,O-032,O-033 | 402×874。O-033でフレーム・reactionを再確認。登録→診察 `20:14810`、戻る→カメラ `20:14253`。 |

### O-032 motion reactions（2026-12-02 21:50 JST）

正本の`main`ページで反応を持つ子レイヤーを読み取り専用で確認。以下は`SMART_ANIMATE` / `CUSTOM_SPRING`（mass 1、stiffness 300、damping 35）、duration `0.6455606818s`（約645.56ms）。T92のM03は、該当遷移にreactionがある場合はこの値を優先する。

| Source node | 遷移先 | 関連するアプリ画面 | Trigger |
|---|---|---|---|
| `5:1553` | `20:14226` | home → scan-camera | `ON_CLICK` |
| `20:11299` | `20:14226` | consultation → scan-camera | `ON_CLICK` |
| `20:11396` | `20:9981` | consultation → vision-history | `ON_CLICK` |
| `20:10208` | `20:11289` | vision-history → consultation | `ON_CLICK` |
| `20:14248` | `20:14251` | scan-camera → scan-result | `ON_CLICK` |
| `20:14241` | `5:1544` | scan-camera → home | `ON_CLICK` |
| `20:14253` | `20:14226` | scan-result → scan-camera | `ON_CLICK` |
| `20:14810` | `20:11289` | scan-result → consultation | `ON_CLICK` |

`appointment-edit`、`appointment-online`、`medication-settings`、`vision-detail`には新Figmaの遷移元・遷移先フレームが無いため、承認済みの`docs/motion-spec.md` M03（400ms、ease-out）を使う。旧PFの`35443:93525`にも予約画面への画面遷移reactionは無く、既存の3件は診察券等の状態切替（300ms、ease-in-out）。

タブの正式名称はFigmaに従う（上の「ホーム・記録・目薬・診察」は仮）。

## T08 トークン参照（2026-12-01 07:56 JST）

- Figmaローカル変数コレクション：なし。ローカルテキストスタイル：なし。色・タイポグラフィはレイヤーに直接設定されているため、ホーム `5:1544` の実値をCSSトークンへ写す。
- 色：`#010035`（文字・濃色）、`#7565FB`（紫）、`#FFA100`（橙）、`#35C759`（緑）、`#FFFFFF`、`#F6F7FB` とFigma上の各透明度。
- フォント：`A P-OTF UD Shin Go Pr6N`（R/M/DB）、`Inter`（Regular/Medium/Semi Bold/Bold）、`DIN 2014`（Demi）。観測したサイズは10/11/12/13/16/17/20/24/32px。行高100%/150%、letter spacing 0/-3%/3%/5%。
- `get_screenshot`でホーム（5:1544）と展開状態（5:1278）を確認。ローカル比較PNGは各画面実装時に現行フレームから再取得する。

## T100 タイポグラフィ再確認（2026-12-01 19:29 JST）

- 最新のFigmaページ一覧は `main`（0:1）の1ページ。トップレベルの対象フレームIDは維持され、home `5:1544`、records day `5:1806`、medication `18:4742`、consultation `20:11289` はすべて402×874。
- 各画面のFigma contextを再取得。ホームと記録のプロフィール名はUD Shin Go Medium、点眼セレクターはUD Shin Go Medium、年表示はInter Semi Bold、診察券のラベル／氏名はUD Shin Go Regularのレイヤーを確認。R6以降はユーザー指定の本文500・太字／見出し600を全画面で優先する。
- 実装familyはユーザー提供の `fot-udkakugo-large-pr6n` に変更。Figmaの現行指定ファミリーと異なるため、画面全体の文字幅・改行位置はローカル表示確認後にtasksへ結果を記録する。

## T103 R5 Figma実測（2026-12-01 20:08 JST）

- Figmaページ `main`（`0:1`）のStatus Bar `5:1750` は x=0, y=0, **402×62px**。home `5:1544` のrootも `pt-[62px]` を持ち、ヘッダー `5:1546` はその下に配置される。
- 対象画面はhome `5:1544`、records `5:1806`、medication `18:4742`、consultation `20:11289`（すべて402×874px）。実装ではアプリ内のiOSステータス表示を置かず、62px分を詰める。iPhoneのSafe Area分だけは保持する。
- R5では画面上端からの共通シフトをCSS変数 `--mira-top-inset` で行い、画面下端は維持する。診察画面に独自の時刻表示は見つからず、追加削除は不要。

## T98 カルーセル寸法（2026-12-01 20:38 JST）

- `main`（`0:1`）のComponents内に `Patient Card Carousel`（`20:12069`、442×804.875）。3つの variant frame は `20:12068`（402×200.875）、`20:12067`（402×214）、`20:12066`（402×200.875）。
- 中央カード `20:11963` は345×214、左右の縮小カード `20:11981` は258.75×161.5（75%）。中央カードを345pxにし、左右が画面端から少し見える構成がFigma寸法に合う。
- Sonnet実装のCSSは `--card-w: 344px` を上限にしているためFigmaより1px短い。統合後、Sonnetへ345pxへ揃える依頼をhandoff replyに記録。

## PF参照フレーム（旧ファイル `9AE2zyceyqWyfGdOfHOfKk`）

2026-12-01 Claude Code 調査。新Figmaに画面が無いときはここから作る（AGENTS.md §4）。
セクション `UI_bu`（35295:21397）＞ `Frame 427323240`（35362:116949）に、タブごとに横1列で並んでいる。
**各列は左端（x が小さい方）ほど新しい版。** 迷ったら左端、同じ位置ならノードIDの数字が大きい方を選ぶ。

| 列 | 列のFrame ID | 内容 |
|---|---|---|
| 1 | 35295:21556 | ホーム・スキャン |
| 2 | 35322:68988 | 記録 |
| 3 | 35333:72993 | 目薬（月／年カレンダー） |
| 4 | 35297:54940 | 目薬（別案）・診察 |

| 画面ID | 第一候補 Frame ID（名前） | 確認した内容 | 予備の候補 |
|---|---|---|---|
| home | 35367:117755（iPhone 16 & 17 Pro - 104） | 74%リング、キャラ、`< ゆき >`、今日の記録（24時間バー）、やることリスト、4タブ（ホーム／記録／目薬／診察） | 新Figma 1:5018 を優先 |
| records | 35443:98698（02_detail_day, 402×1890） | `< ゆき >`、日/週/月/年、積み上げ棒、アドバイス、デバイス別の記録、デバイスごとの利用時間、今日のログ | 35443:96809, 35436:79061〜74589 |
| medication | 35456:30505（02_detail_day） | 週の日付リング＋月/年切替、今日の目薬（朝・昼・夜）、使用中の目薬、残り7日分ほど、オンライン診療を予約 | 35436:65956（eye-care：月カレンダー一体型の案） |
| medication-year | 35448:116743（calender） | 2026年の12か月ヒートマップ、`< あき >`、今日の目薬、使用中の目薬 | 35458:24771, 35458:32725, 35458:24384 |
| medication（月カレンダー） | 35436:65956（eye-care） | 10月の日ごとリング（3分割） | 35448:109146 ほか |
| consultation | 35443:93525（04_hospital） | 診察券（すずき ゆき）、QR受付、眼科の予約（さくら眼科 1/27(水) 10:30）、現在の視力、聞きたいこと、過去に聞いたこと | 35373:121279, 35367:119337（前回の診察を球面度数などで表示する案） |
| scan-camera | 35436:71212（01_top_scan01） | 黒背景のカメラ風、受診報告書、四隅の枠、「読み取り中…」 | — |
| scan-result | 35436:71443（01_top_scan02） | 読み取り完了、診察日、診断結果（裸眼・矯正・メガネCL）、やることリストに追加（トグル3つ）、登録する | 35380:121637（eye-care） |
| vision-history | 列4の中から探す（未特定） | — | luna が列4・列2を確認して記入 |
| vision-detail / appointment / consultation-notes / medication-settings / records-device | 未特定 | — | 見つからなければ AGENTS.md §8 と同じタブの部品で推定 |

対象外：`Frame 427323388`（35458:39619）＝ Dynamic Island・ロック画面・iOSホームのモック。

### PFとデモデータの食い違い（AGENTS.md §9 を正とする）

| 場所 | PFの値 | 採用する値 |
|---|---|---|
| scan-result の診察日 | 2026年10月17日 | 2026年10月27日（報告書画像の日付も10/27） |
| consultation の現在の視力 | 裸眼 0.8 / 0.5、メガネCL 1.2 / 1.0 | 裸眼 0.80 / 0.70、矯正 1.2 / 1.2、メガネCL ― / ― |
| records の今日のログ | 17:58 の記録がある | 17:42 より後の記録は出さない |
| home の今日の記録の% | 74% | セレクタの計算値（シードを74%前後になるよう作るのは可） |

## 共通コンポーネント

| 名前 | Figma Node ID | 実装ファイル | 備考 |
|---|---|---|---|
| header | 1:3686 / 5:1546 | `src/components/common/Header.tsx` | 画面上部の共通コンポーネントとhome用インスタンス。home行は402×80、avatar 48×48、ロゴ56.1554×16、scan 48×48（内部アイコン24×24）。 |
| profile-switcher | 5:1570 | `src/components/common/ProfileSwitcher.tsx` | home 5:1544内の独立行。x=16, y=340, 370×48。矢印＋名前で前後のプロフィールを切り替える。headerのavatarは切替ボタンではない。 |
| home-hero | 5:1556 / 1:3600 | `src/pages/home/HomeHero.tsx` | 日比率リング・バッジ・表情セット・メッセージ。動きは `docs/motion-spec.md` H01–H06。 |
| home-details | 5:1309 / 5:1406 / 5:1429 | `src/pages/home/HomeDetails.tsx` | 今日の距離記録・ToDo・端末別。homeの5:1278展開画面を参照。 |
| navigation | 1:3748 | `src/components/navigation/BottomNavigation.tsx` | 4タブ、外枠276×72、丸ボタン64×64、間隔4。比較画像 `docs/figma-shots/navigation.png` |

## T101 ホームの実測値（2026-12-01）

Figma MCP sessionで現行 `main` ページ（0:1）を再取得し、画面フレーム・各対象ノードの `get_design_context` とスクリーンショットで測定した。スクリーンショット比較は `.agent-handoff/review-home/` の402×874画像を使う。

| 対象 | Figma Node ID | 実測値 |
|---|---|---|
| 初期・展開フレーム | `5:1544`, `5:1278` | 402×874。初期シート上端 y=562、展開時 y=99。 |
| 距離スコア | `5:1556`, `20:14924`, `20:14928` | スコア領域 x=0, y=80, 402×420。リング画像200×200、領域内x=0,y=0。目パーツ112.5×57.143、x=42.857,y=71.429、影0 0 3.125px white。 |
| 割合バッジ | `20:14931` | グラフィック領域内x=144.977,y=-32、141×71。74:32px、%:20px、ラベル12px・tracking 0.6px。padding 20px 14px、gap 8px、角丸16px（左下2px）。 |
| メッセージ | `5:1569` | スコア領域内x=75.5,y=264、251×60。20px Medium、line-height 1.5、letter-spacing 1px、2行。 |
| プロフィール切替 | `20:12339` | スコア領域内x=16,y=340、370×48。左右ボタン48×48、名前20px Medium（x=165,y=14の40×20）。 |
| ヘッダー | `5:1546` | 402×80。avatar 48×48（x=16,y=16）、logo 56.155×16（x=172.922,y=32）、scan button 48×48（x=338,y=16）、icon 24×24。フレームの上に62pxの余白。 |
| 今日の記録・タイムライン | `5:1575`, `5:1581`, `5:1596` | シート内 x=0,y=0,402×312、背景rgba(255,255,255,.8)、`get_design_context`再取得ではblur15px、上角32px。2026-12-01のユーザー最新確認は#FFF/80%/blur30pxのため実装目標を更新。カード370×108、白・radius16px。グラフはx=16,y=54、338×24、帯高24px/radius4px。位置は x=0/w17、x=21/w53、x=78/w35、x=117/w115、未来帯はx=236からhairline幅2pxを6px間隔。線色rgba(1,0,53,.2)、オレンジ線はイベント時刻に1〜4px、紫グラデは#7565fb〜rgba(117,101,251,.5)。 |
| ToDo | `5:1410`, `5:1411`, `5:1412` | カード338×160、2行各338×80、水平padding16px、行間区切り0.5px rgba(1,0,53,.1)、内容gap16px。点眼チェック32×32。スキャンアイコン背景48×48、アイコン24×24、NEW 11px。 |
| デバイス記録 | `5:1429` | カード370×263、radius24px、padding16px 20px。各デバイス行338px、icon48px、詳細幅274px、bar274×8、summary13px。見出し16px/weight DB/tracking .48px、利用時間20px + 単位16px。スマホ警告アイコン13×13。 |
| シートハンドル | `5:1540` | 幅54px、高さ4px、上から8px、radius2px、rgba(0,1,53,.25)。 |

## アセット対応

| assets/ の元ファイル | 配置先 public/assets/... | 使用箇所 | Figma Node ID |
|---|---|---|---|
| `assets/bg_main2.jpg` | `public/assets/backgrounds/bg-main2.jpg` | ホーム背景／アプリ枠 | 1:4844 |
| `assets/hospital_bg.jpg`（ユーザー提供） | `public/assets/backgrounds/hospital-background.jpg` | 診察画面の背景候補（T19/T20） | 1:6965 |
| Figma `user-icon_matsushita`（assets/提供） | `public/assets/profiles/yuki-family-avatar.png` | ホームのゆきプロフィール画像 | 1:7163 / 1:5023 |
| Figma navigation icons (8 SVG variants) | `public/assets/icons/nav-*.svg` | 下部ナビの4アイコン（選択／未選択） | 1:3748 |
| Figma device icons（lamp-desk / smartphone / tablet） | `public/assets/icons/device-*.svg` | ホームのデバイス一覧 | 1:5180 / 1:5214 / 1:5197 |
| Figma `MIRA` logo | `public/assets/logos/mira.svg` | home header中央ロゴ | 5:1548 |
| Figma `lucide/scan-line` | `public/assets/icons/scan-line.svg` | home header右側のスキャンアイコン | 5:1554 |
| Figma `icon-btn` chevron | `public/assets/icons/profile-chevron-left.svg` | homeプロフィール切替の左右ボタン（右は左右反転して表示） | 5:1571 / 5:1574 |
| `assets/calender_eyedrop-img.jpg`（ユーザー提供） | `public/assets/medications/eye-drop-product.jpg` | ゆき・あきの「使用中の目薬」カード画像（Figma `Product Image` 128×128、角丸16px） | 18:4742 / 18:5189 |
| 仮枠（SVG） | `public/assets/profiles/profile-placeholder.svg`、`public/assets/medications/medication-placeholder.svg` | 素材未提供時のプロフィール／目薬画像 | — |
| Figma character expressions | `public/assets/characters/eye-*.svg`（9点） | ホーム表情・瞳・きらめき | 1:3600 |

### T99 アイコンのFigma対応（2026-12-01）

| assets/icon/ の素材 | Figmaノード | Figmaで確認した表示枠 | 実装時の色 |
|---|---|---|---|
| `eye-drop.svg` | home ToDo `I5:1411;35351:107064` | 48×48の丸アイコン領域内。素材SVGは24×24 | 親要素の紫色を`currentColor`で継承 |
| `scan-line.svg` | home ToDo `5:1414`、scan result `20:14735` | homeは48×48の丸領域内24×24、scan resultノードは48×48 | 各画面の既存トークン色を`currentColor`で継承 |
| `lamp-desk.svg` | home device `5:1432` | 48×48の丸領域内24×24 | Figmaの紫 |
| `tablet.svg` | home device `5:1449` | 48×48の丸領域内24×24 | Figmaの紫 |
| `smartphone.svg` | home device `5:1466`、scan result `20:14786` / `20:14795` / `20:14804` | 48×48の丸領域内24×24 | homeはFigmaの橙、scan resultは紫 |
| `calendar-days.svg` | scan result `20:14744` | 24×24 | Figmaの既存アイコン色を`currentColor`で継承 |
| `hospital.svg` | 現行フレームに同形状のアイコンレイヤーを確認できず | 未配置 | 一致するレイヤーが見つかるまで未使用 |

MCPコンテキスト／スクリーンショットを基準に記録。アイコンの形状・root width/heightは変更せず、白strokeのみコピー先で`currentColor`にした。`assets/icon/` の原本は保持。

## 未移行の候補（旧ファイル 9AE2zyceyqWyfGdOfHOfKk）

新ファイルに無く、PF参照フレームも未特定の画面を実装前に調査する。PF候補から実装する場合は上表にFrame IDと `PF_REF` を記録する。

| 旧Frame ID | 内容 | 必要な理由 |
|---|---|---|
| | | |

参考：旧ファイルのページ `Panasonic-CreativeWS`（33459:22）には iPhone 16 Pro（402×874）のフレームが約290枚あり、
旧版とスライド埋め込み用が混在している（2026-12-01 Claude Code 確認）。
