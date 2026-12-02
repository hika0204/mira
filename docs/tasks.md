# タスクボード

担当：codex_luna（実装） / Claude Code（PM・レビュー） / ユーザー（Figma・素材）
進め方：docs/luna-runbook.md §0 と §6

状態：`TODO` → `DOING` → `DONE` ／ 例外：`WAIT_FIGMA`（使わない：新Figmaに無い画面はPF参照フレームから作る）`WAIT_ASSET`（素材待ち・仮枠で先に進めた場合は DONE(仮)）`BLOCKED`（ユーザー判断待ち）

上から順に実行する。`WAIT_*` のタスクは飛ばして次へ。各セッションの最初に `WAIT_*` が解消していないか確認する。

## フェーズ0：基盤（Figma不要）

| ID | 内容 | 完了条件 | 優先 | 状態 | 確認 |
|---|---|---|---|---|---|
| T01 | git初期化・.gitignore・remote設定 | runbook §4 T01 の通り | P0 | DONE | origin設定済み。GitHub側は空で main なし |
| T02 | Vite+React+TS+Zustand 雛形 | `npm run build` 成功、`base:'/mira/'` | P0 | DONE | React/TS/Vite 8.4.0・Zustand、typecheck/build 成功（Node 26） |
| T03 | GitHub Pages 自動デプロイ | 公開URLで白画面でなく表示、コンソールエラー0 | P0 | DONE | Run 46516950690 build/deploy success、URL HTTP 200、ブラウザconsole error/warn 0 |
| T04 | アプリ枠（PC中央402×874／スマホ全面・Safe Area） | PC・iPhoneサイズ両方で横スクロール無し | P0 | DONE | Desktop 402×874、iPhone 390×844。横overflowなし、console error/warn 0 |
| T05 | nav状態による画面遷移（tab＋stack） | 4タブ切替、サブ画面push/pop | P0 | DONE | store smoke check・ローカル表示 |
| T04b | 【PMレビュー指摘】PCで画面の高さが874px未満のとき枠を縮小して全体を収める（`scale = min(1, (innerHeight - 32) / 874)`、中央寄せ、resize追従） | 高さ768pxのノートPCでページスクロール無しに下部ナビまで見える | P0 | DONE | 1024×768・1024×874・390×844、ナビ表示・ページscrollなし・console error/warn 0 |
| T06 | 型・seed・ストア・persist・reset | data-schema.md と一致、リロードで状態維持、リセットで初期化 | P0 | DONE | typecheck/build・seed/localStorage smoke check |
| T07 | セレクタと validateDemoData | runbook §8 データ検証が開発時に自動実行 | P0 | DONE | Node 26 typecheck/build・seed smoke check、validator issues 0 |
| T08b | 動きのトークン（motion.ts・`--mira-dur-*` `--mira-ease-*`）と reduced-motion 対応 | motion-spec.md「基本ルール」の表どおり | P0 | DONE | Node 26 typecheck/build、motion-specの値、reduced-motion共通CSS |
| T08 | デザイントークン（tokens.css）とフォント | Figmaの変数・色・文字スタイルを `--mira-*` に転記 | P0 | DONE | Figma map同期・home 5:1544実値をtoken化・Node 26 typecheck/build |

## フェーズ1：共通部品・ナビゲーション

| ID | 内容 | 完了条件 | 優先 | 状態 | 確認 |
|---|---|---|---|---|---|
| T09 | 下部タブバー（タブ名・アイコンはFigma通り） | Figmaと並べて差異なし、選択状態あり | P0 | DONE | Figma navigation 1:3748照合・既存UI一致・Node 26 typecheck/build |
| T10 | ヘッダー／プロフィール切替 | ゆき⇔あきで全画面のデータが切り替わる | P0 | DONE | Figma 5:1546/5:1570一致・ゆき↔あき切替・typecheck/build |

## フェーズ2：基本4タブ

| ID | 内容 | 完了条件 | 優先 | 状態 | 確認 |
|---|---|---|---|---|---|
| T11 | ホーム：キャラクター・リングメーター・割合 | 割合がdistanceRecordsから算出、表情が閾値で変わる | P0 | DONE | 5:1544照合・プロフィール切替・402/390/320幅確認・typecheck/build成功 |
| T12 | ホーム：今日の記録・やることリスト・デバイス別 | やることのチェックが目薬タブと連動 | P0 | DONE | 点眼ToDoチェックで表示が消え、storeのtoggleDoseへ連動。端末別は共通selector。browser console 0 |
| T13 | 目薬：今日の目薬・点眼チェック・当日リング | チェックでリング分割が埋まる（分割数=timesPerDay） | P0 | DONE | 新Figma 18:4742/18:6699参照。mainで2/3→3/3とホームToDo反映を確認 |
| T14 | 目薬：月カレンダー（リング） | 未来日／過去未実施／当日の見た目が別 | P0 | DONE | 新Figma 18:4742参照。未来・過去・当日表示と点眼反映を確認 |
| T15 | 目薬：年カレンダー・ヒートマップ | T13のチェックが即反映 | P1 | DONE | 新FigmaプロトタイプとPF 35448:116743参照。10/29の3/3反映を確認 |
| T16 | 目薬：使用中の目薬・残量の目安・オンライン診療導線 | 残量がログから再計算、「目安」表記 | P0 | DONE | 残量24→23%と目安表記、オンライン診療を初期選択した予約画面への遷移を確認 |
| T17 | 記録：日/週/月/年切替・積み上げ棒グラフ | 4状態を区別、未経過に値なし | P1 | DONE | Figma 5:2739/5:1806を参照。期間切替・4状態・未来時間をselectorに接続。日次重複device時間もselector合計を保持 |
| T18 | 記録：比較・アドバイス・デバイス別・今日のログ | グラフ合計＝デバイス別合計 | P0 | DONE | Figma展開18:3751/5:2395を参照。実測比較・期間別助言・端末sheet・今日ログを統合し、Profiles/period/sheet動作をbrowser確認 |
| T19 | 診察：デジタル診察券・家族切替・QR受付 | 模擬操作のみ、通信なし | P0 | DONE | Figma 20:11289参照。担当レーンで家族切替とデモ受付確認 |
| T20 | 診察：かかりつけ眼科・予約表示・現在の視力 | 値は visionRecords / appointments から | P0 | DONE | mainで視力値と予約変更・視力履歴への遷移を確認 |
| T21 | 診察：聞きたいこと（追加・編集・削除）・過去の質問と回答 | リロード後も残る | P1 | DONE | 担当レーンで追加・編集・削除・リロード後の保持を確認 |

## フェーズ3：サブ画面

| ID | 内容 | 完了条件 | 優先 | 状態 | 確認 |
|---|---|---|---|---|---|
| T22 | 視力の推移（右・左の折れ線、平均線、検査一覧、詳細） | 補完なし・未来なし・A〜D判定と数値を混同しない | P1 | DONE | Figma 20:9981 / 20:10406参照、平均は参考デモ値。mainで診察→履歴→詳細→戻るを確認 |
| T23 | スキャン：カメラ風画面・読み取りアニメ | Figma準拠の文言 | P1 | DONE | Figma 20:14226を参照。ホーム・診察から起動し、自動読み取りとスキップを確認。表示上のサンプル／デモ表記はO-023で除去 |
| T24 | スキャン：結果確認・修正・やること追加・登録 | 登録でT20/T22/検査履歴/ホームに反映、重複なし | P1 | DONE | 編集内容の保持、2回登録の重複防止、ホーム・診察・視力履歴への反映、あきとゆきの分離を確認 |
| T25 | 予約・予約内容の確認／変更 | 変更が診察タブとホームに反映 | P2 | DONE | 1/27 10:30 → 1/28 14:00 に変更し、診察とホームの両方で確認 |
| T26 | 点眼設定 | timesPerDay変更でリング分割が変わる | P2 | DONE | ゆきを3回から1回へ変更。デモ当日のリングだけが1分割となり、前日の3回を保持。あきの薬表示も確認 |

## フェーズ4：仕上げ

| ID | 内容 | 完了条件 | 優先 | 状態 | 確認 |
|---|---|---|---|---|---|
| T80 | motion-spec.md の M01〜M06 を共通部品に入れる（各画面タスクでも該当IDを実装） | 操作を妨げない、Figma定義があれば優先 | P1 | DONE(仮) | 押下、選択ピル移動、タブのフェード、予約画面の出入りと確認シート、ホームの数値変化を確認。全サブ画面へのM03、残量・時間のカウント、ToDoの段階表示は残る |
| T81 | ホーム「直近の記録」シートの2段階ドラッグ（motion-spec H07） | Figma 5:1544 ⇔ 5:1278 の2位置に吸着 | P1 | DONE | 390×844のブラウザでドラッグし、展開位置99pxを測定。ハンドルの開閉を確認。実機タッチは未確認 |
| T95 | 【ユーザー指摘】下部ナビのアイコンの不具合：非選択時のアイコンが入れ替わっている（`public/assets/icons/nav-home.svg` の中身がグラフ、`nav-records.svg` の中身が家。selected 側は正しい）。Figma navigation 1:3748 と照合して差し替え、4タブ全部を選択／非選択の両方で確認 | 4タブを順に何度押しても、各タブのアイコンが常に正しい（記録＝グラフ） | P0 | DONE | 2026-12-01 Codex：Figma `1:3748` の Default/Variant2 の順序に合わせて非選択SVGを修正。ブラウザで4タブの選択／非選択を確認 |
| T96 | 【ユーザー指示】FigmaでLiquid Glassが使われるコンポーネントをGlisseで実装。指定されたMITライブラリとAgent Skillを使い、Glisseの標準Button／TabBar／SegmentedControl／Switch／Glassを利用する。既存画面は再設計せずFigmaの寸法・余白・形状・色に合わせる | Figma glassEffectの全対象をfigma-mapに記録。各対象を適切なGlisseコンポーネントに置換し、背景に`data-glisse-backdrop`を設定。Chrome・Safariで表示、アニメーション中の操作、モバイルタッチを確認 | P1 | DOING | 2026-12-01 Codex：Figma map上のGlisse対象（Button／TabBar／SegmentedControl／Switch／Glass）を実装・main統合。Chromeでhome/records/medication/consultation/scanと視力履歴の操作を確認。Safari・実機タッチ・ピクセル比較は未確認 |
| T97 | 【ユーザー指摘】ホームと記録（detail）のスライドアップするシートの動きを滑らかにする | ドラッグ中は指に追従してカクつかない（60fps目安）、離すと速さと位置で2段階に吸着、引き上げ時はシート内だけスクロール | P1 | DONE | 2026-12-01 Codex：共通`useSheetDrag`をhome・recordsのシートで利用。ドラッグ中はref＋requestAnimationFrameでtransformのみ更新。実装方針は下記「T97 の方針」 |
| T98 | 診察券カルーセル：`docs/specs/card-carousel.md` に従い `embla-carousel-react` のScale/Loopを使って診察券を横スワイプ可能にする。カードの見た目は維持 | 中央100%、左右75%へ位置に応じて連続補間。タッチ・マウス操作、2プロフィールでもloopが破綻しない。動作・位置はFigma準拠 | P1 | DOING | `sonnet/carousel-2` の幅修正（`4477379`・`90ae288`）を`0cfe202`で統合。公開版402×874で中央カード`getBoundingClientRect().width`／computed widthがともに345px、左右peekを確認。公開版で隣カード選択によるゆき→あき→ゆき、読み取り不可・通信なしのQRデモも確認済み。実機の縦スクロール競合は未確認 |
| T99 | Figma SVGアイコンをReactコンポーネント化：`docs/specs/icons.md` に従い `assets/icon/` 素材を `src/assets/icons/` へコピーし、`vite-plugin-svgr` と共通Iconラッパーを整備。各画面の仮アイコンを担当レーンで置換 | SVGの形状を保ち、単色は`currentColor`に対応。選択色・サイズはFigma準拠。追加SVGも同じ手順で取り込める | P1 | DOING | 共通基盤と7素材のコピーを実装・型チェック／build済み。各画面の置換を担当レーンへ依頼予定 |
| T100 | 日本語フォントを Adobe Fonts の FOT-UD角ゴ_ラージ Pr6N に変更し、欧文・数字の Inter は維持：`docs/specs/typography.md` に従い CSS kit `sza7xlm` を導入 | 本文500・太字／見出し600のみ読み込み、font-synthesis無効。全タブで幅・改行・行高を確認し、kit未配信時も崩れない | P1 | BLOCKED | family `fot-udkakugo-large-pr6n`、Inter優先と500/600の設定を実装済み。公開版の `https://use.typekit.net/sza7xlm.css` は `412 precondition failed`。Adobe Web Projectで `hika0204.github.io`（公開）と`localhost`（ローカル）を許可後、配信・computed font・幅／改行を再確認する |
| T101 | ホームのFigma忠実度を修正：`docs/specs/home-fidelity-fix.md` のA1〜A7・B1〜B5 | Figmaと同じ402×874・ゆきで初期状態／シート引き上げを項目ごとに比較し、差異を解消 | P0 | DONE | Figma MCP実測の項目別結果を記録し、5190472を公開URLで確認。初期／展開のスクリーンショットを撮影してブラウザ上で照合したが、画像ファイルはローカル保存できず（CUAに書き出しAPIなし） |
| T102 | 点眼製品画像のアクセシビリティ表示 | 実画像は薬名付きalt、placeholderはaltのみ（可視ラベルなし） | P1 | DONE | あきの実画像をChromeで確認。`agent/medication` debbc78を統合。可視の「画像は仮素材」はO-023で削除 |
| T103 | 【ユーザー指摘】公開画面の修正第2弾：`docs/specs/fix-round2.md` のR1〜R6（記録表示、ナビ、リング、バッジ、上部余白、ウェイト） | 各項目をFigma MCPで実測して実装・記録。402×874で全画面と4タブを確認し、typecheck/build成功、公開URLでも確認 | P0 | DOING | R1〜R4を統合。公開版`20b21e4`で4タブの選択状態、記録の初期「日」・折りたたみ、診察券切替・QRデモを確認。R5はFigma Status Bar実測62pxを使い、4タブの上部から空白を詰めた状態を公開版で確認。R6はCSS上の本文500／太字・見出し600を統一し、数値font-weight指定の残存なし。Adobe CSSが412のためcomputed font・最終文字幅監査は未了。R1のsheet子レイヤー座標のFigma MCP実測とSafari実機も未確認 |
| T104 | 【ユーザー指摘】公開画面の修正第3弾：`docs/specs/fix-round3.md` のS0〜S11（共通ガラス、iPhone Safari、細部） | S0〜S11を指定順に実装。Playwright WebKit（390×844、DPR3）とPC Chromeで対象項目の画面・操作を比較し、項目ごとに結果記録。typecheck/build/console 0件。push後公開URLも確認 | P0 | DONE | 2026-12-02：S0〜S11を項目別に記録。WebKit iPhone相当／Chromium PCともconsole error 0件。公開Pages Actions `46684005818` 成功後、公開URLで4タブ・全対象を再確認。main source commits `70b9cdb`、`e80b278`、`bd4541c`、`c8ecf4b`、`4dfca39`、S3補正`0ed1300` |
| T105 | Figmaの全画面部品スタイルの再測定と修正（`docs/specs/fix-round4.md`） | Figma MCP値とWebKit・Chrome computedを表で比較し差異修正、公開版を確認 | P0 | DONE | 全画面の値・残差を`docs/figma-styles.md`へ記録。`b7e88a4`をpush、Pages run `46704841519`成功。公開WebKit iPhone相当390×844とChrome PCで4タブ・選択アイコン・ナビの塗り/縁/blur・丸ボタン塗り/縁・scan遷移と送信ボタンを確認、アプリエラー0件 |
| T106 | 3画面の共通シート操作（`docs/specs/sheet-scroll.md`） | 3画面×5項目をWebKitタッチとChromeで確認 | P1 | DONE | 2026-12-02：共通`useSheetDrag`を統合。WebKit（iPhone相当390×844・touch emulation）とPC Chromeで3画面×5項目を確認。各画面の結果・制約は下記。Pages run `46713067410` success、公開版4タブとホーム／記録シートの開閉も確認。実機Safari・物理タッチ／トラックパッドは未確認 |
| T107 | 【ユーザー指摘】公開画面の修正第5弾：`docs/specs/fix-round5.md` のU1〜U6 | 指定順で修正。Figma MCP実測、古いlocalStorage移行、WebKit iPhone相当390×844／PC Chrome、typecheck・build・validator 0件を確認。公開版もWebKit／Chromeで確認 | P0 | DONE | U1〜U6実装・公開確認済み。source `7f4207e`、Status Bar再修正 `e40af5c`、header blur削除 `30bbbcd`、本記録commit |
| T108 | 【ユーザー指摘】シート停止位置と下端の帯（O-026〜O-028） | Figma部品の下端から動的に位置を計算し、3画面×3サイズのWebKit測定、記録の下端hit-test、typecheck/buildを確認 | P0 | DONE | Figma間隔: home30px／records206px／medication32px。WebKit 390×844・390×664・402×874で検証。数値とhit-testは下記。実機iPhone Safariは未確認 |
| T109 | 【ユーザー指摘】O-029 V1〜V7：記録の文字／高さ・診察の質問カード・4画面の下余白・アイコン色・目薬商品画像 | WebKit 390×844/390×664。V1・V5は数値を記録し、V2・V3・V6・V7は画面キャプチャ。古いpersist状態の薬画像も移行 | P0 | DONE | `O-029`をmainへpush。V1は4セグメントすべて余白差1px、V2グラフ149→100px、V5の下端間隔はhome214／records24／medication24／consultation40px（2サイズ）。V3編集・削除シート、V6 currentColor、V7 128px画像とv3→v4 migrationを確認。WebKit screenshots: `.agent-handoff/o029-evidence/`。 |
| O-031 | CI再発防止テスト：4画面の下端余白、記録セグメント文字の上下、3画面の折りたたみシート | WebKit 390×844・390×664・402×874で数値assertionを実行し、実測値をPRに記録 | P1 | DONE | Issue #8／PR #9。GitHub Actions CI run `46865356098` で12件成功。T1は4画面すべて約24px、T2は4ラベルすべて上7.5px／下8.5px／差1px、T3は全9条件でsheet内。負例のpadding-bottom:0はChromiumでgap −83.44pxとなりT1境界を検出 |
| O-033 | スキャン登録後に開始元タブへ戻す。遷移終了イベント欠落時のタイムアウトを追加 | home・consultation両経路で登録1.5秒後のroute、Figma spring 645.56ms、animationend欠落後の操作性をWebKitで確認 | P0 | DOING | Issue #12。登録時にnested scan stackをrootへ戻し、Figma result→consultationのCUSTOM_SPRINGを適用。transition id付きduration+100ms timeout fallbackと回帰テストを追加中。 |
| T90 | 総合検証（AGENTS.md §16 をここに展開して全項目チェック） | 全項目に結果記入 | P0 | DONE | 下記の検証表とverify統合ログ。ピクセル単位の一致と実機Safariは未確認 |
| T91 | README（公開URL・操作のヒント・デモデータの注意） | 採用担当者向けに短く | P1 | DONE | verify版を統合。リセット手順はO-023で削除 |
| T92 | 共通モーションの残り | 全サブ画面の出入り・背面演出、数値の変化、ToDoの段階表示を比較 | P2 | DONE | O-032 / PR #11。CI run `46904356477` でWebKit 390×844を含む17件成功。7画面の進退時間、背面−30%/暗幕12%、目薬24→23→24%、ホーム5時間27分→5時間24分、ToDo初回の250ms・40ms staggerを計測し、reduced motionと連続開閉も確認。WebKit遷移スクリーンショットは `docs/figma-shots/o032-subscreen-transition-390x844.png`。 |

## 2026-12-02 O-018 / T105 checkpoint

- `agent/home-cards-round4` (`8bd6e6d`) を統合。Figma MCP実測 `5:1676` ToDo 370×160px／各行80px、`5:1695` device card 370×263px／各行53pxに対し、402px基準で同寸法、390pxでは幅358px・高さ一致をWebKit/Chromiumで確認。ToDoは点眼完了後に80pxへ縮む。
- 同lane `3b8c529`・`3c5f2aa`でチェック済ToDoの塗り・縁・check・文字、handle色#000135、badge clip、score、timeline・device barを追加修正。WebKit/ChromiumでON/OFF、home→4タブ遷移、エラー0件を確認。mainに統合しtypecheck/build成功、公開反映待ち。
- 公開WebKit（390×844）とChromiumで4タブ、nav 276×72・#010035 10%・白25% border、非選択丸#010035 25%、icon button 48×48・白25% fill/border、視力表358×189pxと履歴遷移、エラー0件を確認。
- 追加監査で、記録助言吹き出し（白25% fill/stroke、blur15、padding0）をFigma値へ修正し、390pxで278×40pxを確認（`6adffb4`）。診察QRは390/402px幅で301/313×50pxに修正（`fe5d8ee`）。質問一覧は白外枠と#F6F7FBの角16/16/16/0カード構造を実装し、質問文/行間と視力表列間隔を修正（`29b20e6`）。外枠は390px幅で422→396px。WebKit/ChromiumでQRとメモの追加・編集・削除を確認。
- 目薬sheetのユーザー指定白80%／blur30px、予定カードのpadding/clip、商品カード内のCTA構造を目薬レーンで修正済み。残る検討点は商品カードの可変高（Figma256px／実装282px）と全画面の未収集項目。
- 目薬レーン `90f9413` はsheet白80%／blur30、予定カード左右padding16・clip off、商品card内CTAとFigmaのgradient/inner shadowを適用。公開WebKit 390幅で予定358×240、行326×80、CTA326×48、商品カード358×258（Yuki）、点眼checkと予約遷移を確認。Aki表示はメーカー名を含み282px。
- `50ab40f` のPages run `46696452596` 成功。Playwright WebKit 390×844とChromium PCで4タブ遷移を検証。WebKitでhome ToDo358×160/device358×263、目薬sheet白80%・blur30・予定358×240・CTA326×48、診察QR301×50を確認、両エンジンでエラー0件。追加の記録・診察修正（`2e58689`・`29b20e6`）は統合後の次pushで公開確認する。
- `fbe7903` Pages run `46698840345`成功。最新home laneを公開WebKit 390×844・Chromium PCで確認：ToDoは4行×80pxで358×320（Figma例の2行時は160px）、device card358×263、nav276×72。4タブ遷移成功、pageerror/console error 0件。
- medication lane `c946681`・`efc26b7` は日付リングのFigma各状態、年カレンダーの寸法／濃度、ハンドル#000135 25%を反映。過去・当日・未来、月年切替、点眼チェックからホームToDo連動をWebKit／Chromiumで確認。main統合後のtypecheck/build成功、公開確認待ち。
- scan lane `0fcc72b`・`4031e45`・`5a7967a` は結果表358×189・入力40px・カメラ枠内側4px・progress・toggle62×33・送信padding16/0をFigma値へ修正。WebKit/Chrome確認済み。登録後の他画面伝播とリロード保持は未再検証。
- appointment `e5ccf36` はclinicPhoto 128×128、角16へ修正。予約専用Figmaがないため予約変更・日付選択・キャンセルsheetはPFから推定。Chromium/WebKitで予約変更保存・取消・キャンセルを確認、エラーなし。
- vision `fa26da3` はgraph grid/line/points/area、selection summary、history sheet/cardをFigma MCP値へ調整。WebKit 390×844、Chrome 1440×900で4タブ、点選択と履歴操作を確認、エラーなし。平均線は参考デモ値なのでFigma仮値と形状が異なり、検査詳細専用frameは未特定。
- homeの共通icon buttonは公開版`36534c1`でgap8がFigma gap0と判明したためroot CSSを0へ修正。ProfileSwitcherの寸法・fill・stroke・角丸とheader寸法をFigma MCP実測と照合。scan paddingとicon gapの更新を`b7e88a4`に含めて公開版で確認。
- 2026-12-02最新 main 統合後、typecheck/build成功（500kB超chunk警告あり）。公開版`36534c1`のWebKit/Chromeで全4タブ、home→scan→result、recordsのday/week/month/year、vision detail/history操作を確認。WebKit pageerror/console error 0。Chromeで出る`/favicon.ico` 404はアプリ素材ではない。
- 新Figmaには記録の月／年グラフ用独立frameがなく、描画のFigma一致は判定不可。予約変更／キャンセル画面も専用frameなし。未検証内容は`docs/figma-styles.md`末尾に記録。
- T105完了：`b7e88a4`・Pages run `46704841519` success。公開版をWebKit iPhone相当390×844とChrome PCで検証。4タブをすべて選択し、各選択SVGと非選択SVGの組み合わせを確認。Safariのナビcomputedは#010035 10%、白25% border1px、blur20pxで白飛びなし。共通icon buttonは48×48、白25% fill・border、radius32、gap0。scan camera→resultと送信ボタン358×64、padding16px 0を確認。アプリのpageerror/console errorは両エンジン0件。Chromeのナビ／ボタン矩形は親app transformのためCSS値より約0.7%小さい。

### T101 Figma MCP 実測・項目別結果

比較対象は `.agent-handoff/review-home/react-home.webp` ⇔ `figma-home.png`、`react-home-slideup.webp` ⇔ `figma-home-scrollup.webp`。Figmaは現行 `main` ページ（0:1）、全フレーム402×874。下記は `get_design_context` とノードメタデータの実測値。各項目の結果は実装・比較後に追記する。

| 項目 | Figma MCP実測 | 結果 |
|---|---|---|
| A1 ナビ | `1:3748`: 外枠276×72、背景rgba(1,0,53,.1)、白stroke rgba(255,255,255,.25)、ボタン64×64を4px間隔。選択は白、非選択はrgba(1,0,53,.25)、home/records icon32px・medication/consultation icon24px。 | **修正・確認**：402pxで4タブ全てを選択し、各選択時／非選択時アイコンを確認。64pxの円と4px間隔、白い選択面・紫アイコン・白い非選択アイコンが表示される。Glisseのナビ屈折を弱め、選択アイコンの重なりを修正。 |
| A2 割合バッジ | `20:14931`: graphic内x=144.977,y=-32、141×71、padding 20px 14px、gap8px、角丸16px（左下2px）。数字32px、%20px、label12px/tracking .6px。 | **修正・確認**：141×71、数字32px／%20px／ラベル12px、中央揃えを402pxで確認。 |
| A3 リング・キャラクター | `5:1556`/`20:14924`: graphic内x=0,y=0、200×200（screen上x=101,y=190）。目パーツx=42.857,y=71.429、112.5×57.143、drop-shadow 0 0 3.125px white。星assetは23.807pxと14.656px。 | **確認**：リング200×200、目パーツ112.5×57.143、星サイズと弱いグローを402pxで照合。目立つずれなし。 |
| A4 メッセージ | `5:1569`: score領域内x=75.5,y=264、251×60、20px Medium、line-height1.5、letter-spacing1px、2行。 | **修正・確認**：20px Medium、30px行間、1px字間、指定の2行折返しを402pxで確認。 |
| A5 プロフィール切替 | `20:12339`: score領域内x=16,y=340、370×48。ボタン48×48、名前20px Medium、40×20。 | **確認**：左右48pxボタンと20px Mediumの名前、初期ホームの縦位置を402pxで確認。 |
| A6 ヘッダー | `5:1546`: 402×80。avatar48×48 at (16,16)、logo56.155×16 at (172.922,32)、scan48×48 at (338,16)、icon24×24。frame上padding62px。 | **確認**：ゆきの写真、48pxアバター／スキャンボタン、24pxアイコン、ロゴ寸法とy位置を402pxで確認。Web用ステータスバーは表示しない。 |
| A7 今日の記録 | `5:1581`/`5:1596`: card370×108、content338px。chart338×24、height24/radius4。segments x0/w17, x21/w53, x78/w35, x117/w115、future hairlines x236から2px幅・6px間隔。紫#7565fb→rgba(117,101,251,.5)、marker orange幅1〜4px。 | **修正・部分差**：カード370×108、338×24の連続帯、実イベント時刻の細いマーカー、未経過2px/6pxを確認。実データの時間帯はFigmaサンプルと異なる。週比較はseedの7日前データを調整し+4.4%（Figma+4.5%との差0.1pt）。理由は分単位の整数seedの丸め。 |
| B1 重なり順 | `5:1278`/`5:1309`: 画面402×874、sheet上端y=99。ヘッダーとprofile switcherはsheetの背後、ナビは前面。 | **修正・確認**：sheet上端y=99.3。ヒーローとプロフィール切替を背後に置き、上端より上のヘッダーだけを見せ、ナビを前面に表示。 |
| B2 シート背景 | `5:1309`: MCP再取得時はrgba(255,255,255,.8)、backdrop blur15px。ユーザー最新確認は#FFF・不透明度80%・blur30px。上角32px。handle `5:1540`は54×4px、top8px、radius2px、rgba(0,1,53,.25)。 | **修正・確認**：ユーザーの最新値#FFF/80%/blur30pxを適用し、402pxの展開状態でhero文字が透けないことを確認。MCP出力は15pxのままのため、値の差を記録（implementation-notes）。 |
| B3 やること | `5:1410`: card338×160、2行338×80、水平padding16px、区切り線0.5px rgba(1,0,53,.1)。scan row icon background48×48/icon24px、NEW11px。 | **修正・確認**：点眼とスキャンの2行を338×160の単一カードに表示。予約データ・診察画面の予約表示は維持し、予約行はホームToDoから除外。 |
| B4 デバイス別 | `5:1429`: card370×263、radius24px。各行338px、icon48px、details274px、bar274×8px、summary13px。name16px/DB/tracking .48px、time20px + unit16px。スマホwarning icon13×13px。 | **修正・確認**：スマホの警告アイコン（目に近すぎる時間が良い時間を上回る場合）を表示。利用0分の端末は行を隠す。カード内の行・バー・補助テキスト寸法を402pxで確認。 |
| B5 sheet top/handle | `5:1309`/`5:1540`: 引き上げtop y=99、handle x=174,y=8,w54,h4、radius2px。初期位置は`5:1575` y=562。 | **確認**：初期sheet y=562、展開sheet y=99.3、handle54×4で上8pxを402pxと390pxで確認。 |

### T103 Figma MCP実測・項目別結果

比較対象：`.agent-handoff/review-round2/` のスクリーンショット。Figmaは最新 `main`（0:1）を再取得。各R項目は修正・統合後に最終結果を記録する。

| 項目 | Figma MCP実測 | 結果 |
|---|---|---|
| R1 記録 | `5:1806`、402×874。rootは`pt-[62px]`、Status Bar `5:1750`は402×62。Sonnet handoffの初期sheet上端は402px時693px、390px時663px。 | **統合・確認**：`sonnet/records-fix`（`b90ffc6`）。初期は日表示、sheetは初期位置で下部に見え、引き上げると展開。R5の共通-62px inset適用後も初期／展開とナビ前面をローカルで確認。Figma child sheetの座標はMCPから確認できず、handoffのsheet位置はSonnetの実装測定値。 |
| R2 ナビ | `1:3748`。外枠276×72、ボタン64×64、slot間隔4px。 | **統合・確認**：`sonnet/nav-fix`。4タブを402×874で順に選択し、選択丸が各アイコン中央に表示されることを確認。lane側では375px・PC縮小を含む順・逆・飛ばし移動も0〜1px以内と測定。 |
| R3 リング | `5:1556`、リング200×200。向きはユーザー決定によりReactだけ12時始まり・時計回り。 | **統合・確認**：`sonnet/home-ring`。74%リングが12時から時計回りに伸びることを402×874で確認。Figma/PFとの差は意図的。 |
| R4 バッジ | `20:14931`、141×71。padding 20×14、gap8、角丸16/16/16/2、背景・strokeは白25%。 | **統合・確認**：`sonnet/home-ring`。74%とラベルがバッジ内で上下中央にまとまることを402×874で確認。 |
| R5 上部余白 | Status Bar `5:1750` はx=0,y=0,**402×62px**。home `5:1544` のrootは`pt-[62px]`。主要4画面は各402×874。 | **実装・暫定確認**：`--mira-status-bar-height:62px` と共通`--mira-top-inset`でステータス表示を除去。ローカル402×874でhome／records／medication／consultationへ遷移し、home・medication・consultationの上端を確認。recordsはR1統合後に再確認。診察の独自ステータス表示はコードに存在しない。 |
| R6 ウェイト | `5:1544` 等のcontextでUD Shin Go Medium/Regular/DB、Inter Regular/Medium/Semi Bold/Boldを確認。 | **実装中**：ユーザー指定に合わせfont-weightトークンを500/600に統一し、Inter読み込みも500/600のみへ変更。全画面のcomputed監査と公開確認は未完了。 |

### T90 検証結果

| 対象 | 確認結果 |
|---|---|
| Figmaと実装のスクリーンショット、フォント・色・グラデーション・余白・サイズ・アイコン・角丸 | 既存の各レーンの比較と、統合版のスキャン2画面の402×874目視比較。結果画面はデモ表示追加分の下方向の余白と背景の色合いに差がある。全画面のピクセル単位照合は未実施 |
| レイヤー・スクロール・ナビ位置 | 390×844で4タブとスキャン結果を操作。ホームのシートをドラッグし、展開上端99pxを確認。PCでは端末枠内に表示 |
| 4タブ・プロフィール切替・プロフィールごとの状態 | 統合版で4タブの内容を確認。あきのスキャン登録はゆきの視力値に影響せず、目薬の薬名もプロフィール別 |
| 点眼と月・年・ホームの連動 | 当日2/3→3/3、年表示3/3、残量24→23%、ホームの未完了ToDoから消えることを統合版で確認。回数設定を1回に変更して前日の3回を保持 |
| 診察結果の登録と視力履歴 | スキャンから右0.82を登録し、現在の視力と履歴に反映。再登録しても同日の検査・ToDoが重複せず、設定画面を経由しても編集中の値を保持 |
| メモの追加・編集・リロード | 診察レーンのブラウザ検証で追加・編集・削除と保存を確認。統合版でスキャンToDoのリロード保持も確認 |
| 初期化・スマートフォン | ホームの確認シートでリセット。予約・スキャン登録ToDoが初期状態に復帰。390×844で横はみ出しなし。実機Safariは未確認 |
| グラフ・曜日・端末時間・将来データ・点眼数 | 開発起動時の `validateDemoData` で両プロフィールと4期間を照合。未来の検査日の保存を制限。予約変更は1/28（木）14:00でホームと診察に反映 |
| ビルド・型・コンソール・アセット | Node 26でtypecheck/build成功。ローカルでコンソールエラーなし。アクセスした4タブとスキャン2画面で画像読み込み異常なし |

## 作業ログ

（runbook §10 の形式で追記）

## 2026-12-01 診察・視力統合
1. 実装した機能：診察券、家族切替、デモ受付、予約・視力表示、質問メモ、視力推移と検査詳細を統合。
2. 動作確認済み：Node 26でtypecheck/build成功。mainで診察→視力推移→検査詳細→戻る、予約変更画面への遷移、視力値を確認。担当レーンでメモの追加・編集・削除・リロード後保持、家族切替とデモ受付を確認。
3. 未実装：スキャン入口の接続はscan修正後に行う。
4. Figmaとの差異：視力の平均線は出典未確認の参考デモ値と明示。検査詳細は専用フレーム未特定のため推定。
5. 使用アセット：Figma由来の眼科写真 `public/assets/clinics/sakura-clinic.jpg`。
6. データの矛盾：Figmaの視力値はAGENTS §9と異なり、確定デモ値を採用。
7. 残っている問題：スキャンの修正・統合、予約変更のホーム表示との連動、全体検証。
8. 次にやるタスク：scanの修正回答を処理し、統合・検証。
9. ユーザーへの依頼：なし。

## 2026-12-01 目薬統合
1. 実装した機能：目薬の月・年カレンダー、点眼チェック、残量目安、プロフィール切替、点眼回数設定を統合。
2. 動作確認済み：Node 26でtypecheck/build成功。mainで夜の点眼をチェックすると当日2/3→3/3、年表示も3/3、残量24→23%、ホームの未完了ToDoから消えることを確認。担当レーンで解除・設定・プロフィール切替も確認。
3. 未実装：オンライン診療先の予約画面との整合は要確認。
4. Figmaとの差異：年表示は新プロトタイプの挙動とPF 35448:116743を参照。設定画面は専用フレーム未特定のため推定。
5. 使用アセット：目薬の商品画像は既存のラベル付き仮素材。
6. データの矛盾：Figmaのゆきのジクアス表示に対し、デモ設定ではゆきは仮名「目薬」、あきがジクアス。
7. 残っている問題：Figmaとのピクセル比較、設定変更後の履歴表示、予約先との整合は未確認。
8. 次にやるタスク：診察レーンの統合と視力・予約への遷移検証。
9. ユーザーへの依頼：なし。

## 2026-12-01 並行統合
1. 実装した機能：appointmentレーンの予約カード・予約変更画面・共通Pressable／Sheet／SubScreenをmainに統合し、予約編集の画面IDをAppに接続。
2. 動作確認済み：Node 26でtypecheck/build成功。ホーム・記録・目薬・診察のナビ選択を確認。担当レーンは一時配線で予約変更とlocalStorage更新を確認。
3. 未実装：診察タブからの予約変更入口とホームへの予約反映は後続統合で確認。目薬・診察のタブ本体は作業中。
4. Figmaとの差異：予約編集専用画面はPFに無いため推定。カードはPF 35443:93525を参照。
5. 使用アセット：予約カードの眼科写真はラベル付き仮枠。
6. データの矛盾：Figmaとデモ視力値が異なるためAGENTS §9を優先。
7. 残っている問題：予約変更画面の統合後のブラウザ操作は診察入口完成後に確認。Sheetのスワイプ・取消確認・スマホ実機は未検証。
8. 次にやるタスク：scan修正依頼の処理、目薬・診察・視力レーンの統合。
9. ユーザーへの依頼：なし。

## 2026-12-01 09:57
1. 実装した機能：ユーザー提供の `assets/bg_main2.jpg` をホーム背景として使用し、`public/assets/backgrounds/bg-main2.jpg` に配置して旧背景参照を差し替え。
2. 動作確認済み：Node 26で `npm run typecheck` と `npm run build` 成功。`git diff --check` 成功。参照箇所を検索し、ホーム背景のコード参照が `bg-main2.jpg` に統一されたことを確認。
3. 未実装：ブラウザでの表示確認はレーン統合時に実施。
4. Figmaとの差異：新しい画像はユーザー提供素材のため、Figmaの `bg`（1:4844）との同一性は未確認。画面サイズ402×874。
5. 使用アセット：`assets/bg_main2.jpg` → `public/assets/backgrounds/bg-main2.jpg`。
6. データの矛盾：なし。
7. 残っている問題：なし。
8. 次にやるタスク：P0のT13「目薬：今日の目薬・点眼チェック・当日リング」。最新Figmaでは月表示を確認済み、年表示はプロトタイプ挙動＋PF参照。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 10:07
1. 実装した機能：新Figma 20:10406の検査履歴に合わせ、ゆきの過去3回（2023〜2025年）の裸眼視力データをseedへ追加。最新の2026年記録と合わせて右目・左目別の履歴を表示できるようにした。
2. 動作確認済み：Node 26で `npm run typecheck` と `npm run build` 成功。`git diff --check` 成功。
3. 未実装：T22の視力推移UI・履歴シートは未着手。並行レーンをTerraへの切替に合わせて停止。
4. Figmaとの差異：履歴4件をFigma 20:9981/20:10406の値で反映。平均0.78は出典未確認のため参考用デモデータ表示とし、将来年齢の測定値は追加しない。
5. 使用アセット：なし。
6. データの矛盾：過去3件はFigmaに裸眼値のみ掲載。矯正視力・メガネ視力は推定せず未設定。
7. 残っている問題：現在はデータのみ追加済み。レーンworktreeは保持し、後続の画面実装でmainとの同期が必要。
8. 次にやるタスク：T13「目薬」から再開し、T19・T22の各レーンを続けて統合。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 09:37
1. 実装した機能：T17の記録グラフ（日・週・月・年、4状態の積み上げ）とT18の比較・期間別助言・端末別記録・利用時間・今日ログを実装。記録タブをAppに接続し、プロフィール切替と端末詳細シートの開閉を追加。
2. 動作確認済み：Node 26.5.0で `npm run typecheck`・`npm run build`・`git diff --check` 成功。402×874 browserで日/週/月/年、ゆき↔あき、端末シートの開閉を確認。console error/warn 0。日・週・月・年のグラフ値はselectors由来で、同一期間の計測合計はデバイス別合計と一致。
3. 未実装：Figmaに期間別文言が無い月・年の助言は非表示。端末シートはhandleタップで開閉し、ドラッグは未実装。
4. Figmaとの差異：週・日フレームの固定数値はseed/selectorsの実値に置換。Figma週グラフは60時間軸だが現在のデモ記録は各日約7〜8時間のためバーが短い。日次は同時刻の複数デバイス記録が重なり、合計保持のためY軸が最大120分まで広がる。月・年は専用フレーム未確認のため同じ構造を期間selectorへ展開。FigmaのステータスバーはWeb shellに描画していない。
5. 使用アセット：既存のmira/スマホ/タブレットSVG。目アイコンと助言の装飾はCSSで構成。今回の画面用の追加アセットなし。
6. データの矛盾：Figmaの静止画表示率（72%前後）・比較値・棒の高さはデモselectorの値と異なる。実装は共通demoDateTime/seedから算出し、Figmaの固定値は使わない。端末ごとの距離記録は同じ時間帯に重なる場合があり、実時間の60分を超える集計もあり得る。
7. 残っている問題：月・年画面はFigma専用フレームでの比較が未実施。記録シートのドラッグ操作は未対応。既存Figma SVG URLは一時URLのためダウンロードできず、単純装飾はCSSで代替。
8. 次にやるタスク：並行実装プランに従い、P0のT13〜T16（PF参照）とT19/T20をworktreeに分担し、T21以降のレーンを順次着手。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 06:26
1. 実装した機能：T01〜T03の基盤。T02でReact/TypeScript/Vite/Zustandをセットアップし、T03でGitHub Pages用Actions workflowを追加。
2. 動作確認済み：Node 26で `npm run typecheck` と `npm run build` が成功。GitHub Actions run `46513482953` のbuild・artifact uploadは成功。
3. 未実装：Pagesの初回有効化と公開URLの確認。deploy jobはPages未有効のため404で失敗。
4. Figmaとの差異：現在の画面は起動用の暫定スキャフォールドで、ホームUI未実装。画面タスクは次工程。
5. 使用アセット：`public/assets/backgrounds/home-background.png`（Figma 1:4844）。
6. データの矛盾：なし。
7. 残っている問題：GitHub Pagesが未設定。GitHub設定画面はログアウト状態で、ローカルGitHub CLIの保存トークンも無効だったため設定できず。Actionsと公開URLの結果は run `46513482953` で確認。
8. 次にやるタスク：ユーザーが GitHub の Settings → Pages → Build and deployment → Source を `GitHub Actions` に設定した後、workflowを再実行してT03を完了する。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：上記PagesのSource設定をお願いします。設定後のpushで自動deployされる。

## 2026-12-01 06:36
1. 実装した機能：GitHub PagesのSettings → Pages → SourceをGitHub Actionsに設定後、失敗していたdeploy jobを再実行。
2. 動作確認済み：Actions run `46516950690` のbuild/deploy成功。`https://hika0204.github.io/mira/` がHTTP 200で開き、ブラウザに紫の背景が表示、consoleのerror/warnは0。
3. 未実装：ホーム画面などのUI。次タスクT04以降で実装する。
4. Figmaとの差異：現時点では背景だけの起動用スキャフォールド。T04以降でアプリ枠と画面を実装する。
5. 使用アセット：`public/assets/backgrounds/home-background.png`（Figma 1:4844）。
6. データの矛盾：なし。
7. 残っている問題：T03のブロッカーは解消。画面UIの未実装は後続タスク。
8. 次にやるタスク：T04「アプリ枠（PC中央402×874／スマホ全面・Safe Area）」。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 06:48
1. 実装した機能：T04のアプリ枠。PCでは402×874を中央配置、スマートフォンでは全画面表示し、Safe Area用paddingと横スクロール抑止を追加。
2. 動作確認済み：`npm run typecheck` と `npm run build` 成功。ブラウザPC幅で枠402×874、iPhone相当390×844で全画面、両方とも横overflowなし・console error/warn 0。
3. 未実装：ホームなど各タブのUIとナビゲーション（T05以降）。
4. Figmaとの差異：アプリ背景はFigma 1:4844。PC用の外側背景・角丸・影は専用Figmaがないためrunbook §5.2 に従い設定し、値をimplementation-notes.mdに記録。
5. 使用アセット：Figma背景1:4844を `public/assets/backgrounds/home-background.webp` に変換（708KB→22KB）。比較用スクリーンショットは `docs/figma-shots/app-shell.png`。
6. データの矛盾：なし。
7. 残っている問題：Safe AreaはCSS `env()` を設定。iOS実機Safariでの値は未確認。
8. 次にやるタスク：T05「nav状態による画面遷移（tab＋stack）」。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 07:04
1. 実装した機能：T05のZustandナビ状態（初期ホーム、4タブ切替、サブ画面push/pop、タブ切替時のstackクリア）とFigmaの下部ピル型ナビを実装。
2. 動作確認済み：Node 26で `npm run typecheck` と `npm run build` 成功。store smoke checkで4タブ切替・push/pop・stackクリアを確認。ローカル画面を開き、4タブ操作部品が表示されることを確認。
3. 未実装：各タブ画面とサブ画面の内容・遷移元ボタンは後続タスクで実装。
4. Figmaとの差異：タブバーはFigma navigation（1:3748）に合わせた。各タブの画面本体は後続タスクで追加するため、現在は背景のみ。
5. 使用アセット：Figmaから取得したナビ用SVG 8点（選択・未選択の4アイコン）。比較画像 `docs/figma-shots/navigation.png`。
6. データの矛盾：なし。
7. 残っている問題：画面スタックは実装済みだが、実画面との接続は画面タスクで行う。
8. 次にやるタスク：T06「型・seed・ストア・persist・reset」。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 07:27
1. 実装した機能：T06の全データ型、1年分の固定seed、距離・目薬・診察データ、Zustand persist、プロフィール切替、点眼・診察記録・予約・質問メモ・todo・resetアクションを実装。
2. 動作確認済み：Node 26で `npm run typecheck` と `npm run build` 成功。localStorage mock のスモーク確認で、seed比率74%、17:42以降の記録なし、点眼の重複防止／未来日無視、navを保存せずプロフィールを復元、resetでseedへ戻ることを確認。
3. 未実装：集計セレクタとデータ検証（T07）、各画面からのアクション接続。
4. Figmaとの差異：最新homeは5:689（以前の1:5018と視覚上同一）。Figma status bar 18:03は共通demoDateTime 17:42に置換。homeの74%とFigma内デバイス別のgood時間が不整合のため、共通レコードで74%になるようgood時間を調整。hospitalの視力値はAGENTS §9を採用。詳細をimplementation-notes.mdに記録。
5. 使用アセット：`assets/user-icon_matsushita.png`をプロフィール画像へコピー。Figmaのmira／スマホ／タブレットSVG 3点。あきプロフィールと目薬画像はSVG仮枠。
6. データの矛盾：homeのデバイス別good時間合計351/413分（約85%）と74%表示、hospital画面の視力（0.8/0.5・1.2/1.0・1.2/1.0）とAGENTS §9（0.80/0.70・1.2/1.2・―/―）が不一致。後者はAGENTS値を採用。
7. 残っている問題：ゆきの薬名・1回量・開始日は仮値。あきのプロフィール画像と目薬製品画像は未提供。実際の処方を表す値ではない。
8. 次にやるタスク：T07「セレクタと validateDemoData」。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：あきのプロフィール画像、目薬製品画像があれば `assets/` に追加をお願いします（docs/asset-requests.md に記録）。

## 2026-12-01 07:41
1. 実装した機能：T07の日付ユーティリティ、距離・デバイス・点眼・年ヒートマップ・残量・todo・視力の集計セレクタ、開発起動時の `validateDemoData` を実装。
2. 動作確認済み：Node 26で `npm run typecheck` と `npm run build` 成功。seedでvalidator issues 0、日/週/月/年のbucket数（24/7/31/12）、日次割合74.09%、点眼2/3、未来日の未完了状態、todo・ヒートマップ連動、残量の目安をinline smoke check。グラフ合計とデバイス別合計の一致、プロフィール別点眼整合もvalidatorで確認。
3. 未実装：画面タスクからセレクタを利用する表示・操作の接続。
4. Figmaとの差異：画面実装を含まないデータ層タスクのため、新たな差異なし。
5. 使用アセット：なし。
6. データの矛盾：新たな矛盾なし。ゆきの点眼回数はユーザー指定の1日3回。薬名・1回量・開始日は引き続きデモ用仮値。
7. 残っている問題：画面から各セレクタを使うのは後続タスク。inline Vite SSR smoke harnessはsandbox内でWebSocket listen EPERMを出すが、検証処理・assertionは成功。
8. 次にやるタスク：T04b「PC画面の高さに合わせた縮小」。タスクボードでT06より前に追加された未完了のP0項目。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 07:46
1. 実装した機能：T04bのPC画面高さ追従縮小とresize対応。CSS Gridの行をビューポート高に固定し、中央配置を維持。
2. 動作確認済み：Node 26で `npm run typecheck` と `npm run build` 成功。ブラウザ1024×768でscale 0.842、アプリ枠top=16/bottom=752、ナビbottom=723、document scrollHeight=768。1024×874ではscale 0.963、390×844ではモバイル全面表示・transformなし。console error/warn 0。
3. 未実装：タブ画面本体と後続画面タスク。
4. Figmaとの差異：新たな差異なし。低いPC画面でFigma基準フレームを全体表示するため均等縮小。
5. 使用アセット：なし。
6. データの矛盾：なし。
7. 残っている問題：高さ32px未満の極端に小さいviewportでは縮小率を0にクランプ。
8. 次にやるタスク：T08b「動きのトークンとreduced-motion対応」。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 07:52
1. 実装した機能：T08bの動きトークン（150/250/400/900ms、3種のeasing）とJavaScript定数、reduced-motion時の遷移・アニメーション・スクロール抑制を実装。
2. 動作確認済み：Node 26で `npm run typecheck` と `npm run build` 成功（担当worktree・main統合後の両方）。
3. 未実装：画面ごとのアニメーション適用は各画面タスクで行う。
4. Figmaとの差異：共通モーション仕様は `docs/motion-spec.md` に従い、今回の変更にFigma固有の差異なし。
5. 使用アセット：なし。
6. データの矛盾：なし。
7. 残っている問題：reduced-motionの共通抑制は実装済み。個別アニメーションは後続画面で追加する。
8. 次にやるタスク：T08「デザイントークンとフォント」。Figma同期の結果、最新home frameは5:1544。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 08:01
1. 実装した機能：T08の色・文字・タイポグラフィトークンを追加し、アプリの基本文字色・日本語フォント・白背景に適用。
2. 動作確認済み：Figma `home` 5:1544・展開状態5:1278のスクリーンショットとレイヤー値を確認。Node 26で `npm run typecheck` と `npm run build` 成功（担当worktree・main統合後）。
3. 未実装：個々の画面コンポーネントへの細かなトークン適用は各画面タスクで行う。
4. Figmaとの差異：ローカル変数コレクション・テキストスタイルが無いため、フレームレイヤーの実値を採取してトークン化。Figma mapを更新し、home初期5:1544・展開5:1278と記録。
5. 使用アセット：なし。
6. データの矛盾：なし。
7. 残っている問題：Figmaのフォントファイルは `assets/` に無く、ライセンスを確認できないため同梱していない。CSSにFigmaのfamily名とOS fallbackを指定。
8. 次にやるタスク：T09「下部タブバー（タブ名・アイコンはFigma通り）」。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 08:11
1. 実装した機能：T09の下部ナビを最新Figmaと照合。既存UIが合致したためコードは変更せず、Figma mapの同期記録と記録ページの新フレーム候補を更新。
2. 動作確認済み：Components/navigation 1:3748の276×72、4px gap、64px丸ボタン、4タブの名称・順序・選択色を確認。aria-label / aria-pressed / onChangeを確認。Node 26で `npm run typecheck` と `npm run build` 成功。表示中のローカル画面で4タブ表示も確認。
3. 未実装：各タブの画面本体。ナビからの状態切替はT05で実装済み。
4. Figmaとの差異：なし。Figma mapを08:08 JSTに再同期し、detail_week 5:2739とdetail_day_scroll-up 5:2395を記録。
5. 使用アセット：既存のFigmaナビSVG 8点（選択・未選択の4タブ）。
6. データの矛盾：なし。
7. 残っている問題：なし。
8. 次にやるタスク：T10「ヘッダー／プロフィール切替」。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 08:26
1. 実装した機能：T10の共通Header（avatar・miraロゴ・スキャンアイコン）とhomeのプロフィール切替行。矢印からZustand `setActiveProfile`を呼び、プロフィール名と画像を更新。
2. 動作確認済み：Figma header 5:1546（402×80）と切替行5:1570（x=16, y=340, 370×48）の位置・寸法を確認。ローカルプレビューでゆき→あき→ゆきの切替を確認。Node 26で `npm run typecheck` と `npm run build` 成功。
3. 未実装：スキャンアイコンは表示のみで、スキャン画面への遷移はT23で接続。各タブ画面は後続タスクで実装。
4. Figmaとの差異：なし。Headerとプロフィール行を別コンポーネントとしてFigmaの位置に配置。プロフィール切替行はhomeのみ表示。
5. 使用アセット：Figma `MIRA`ロゴ、`scan-line` SVG、プロフィール切替chevron SVG。home比較画像 `docs/figma-shots/home.png` を更新。
6. データの矛盾：なし。
7. 残っている問題：あきのプロフィール画像は仮枠のまま。スキャンアイコンの画面遷移はT23まで未接続。
8. 次にやるタスク：T11「ホームの割合リング・キャラクター・メッセージ」。T11/T12は独立コンポーネントとして並行中。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 08:38
1. 実装した機能：T12のホーム詳細コンポーネント。今日の距離割合・週比較・6:00〜0:00の距離タイムライン、未完了ToDo、端末別の利用時間と距離状態を共通selectorsから表示。点眼チェックは `toggleTodo` に接続。
2. 動作確認済み：Figma home展開5:1278（詳細5:1309、ToDo 5:1406、端末別5:1429）を参照。担当worktreeでNode 26の `npm ci`、`npm run typecheck`、`npm run build`、`git diff --check` 成功。
3. 未実装：T11とのhome組み込み後のブラウザ操作・見た目確認。
4. Figmaとの差異：点眼・スキャンのToDoアイコンはFigma書き出しURLをローカル保存できなかったため、素材待ちのラベル付き仮枠。FigmaのPM21:00表記は共通スケジュールに時刻データがないため表示せず、点眼スロット名のみ表示。
5. 使用アセット：既存のmira・タブレット・スマートフォン端末SVG。
6. データの矛盾：FigmaのPM21:00とデモデータのスケジュールに不一致。時刻を推測して補わず、画面から時刻表示を省略。
7. 残っている問題：T11との組み込み・ブラウザ確認が必要。点眼・スキャンToDoアイコン素材待ち。
8. 次にやるタスク：T11「ホームの割合リング・キャラクター」と組み合わせ、home全体を確認。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：目薬とスキャンのToDoアイコンを `assets/` に書き出し。詳細は `docs/asset-requests.md`。

## 2026-12-01 08:44
1. 実装した機能：T11の距離割合リング・数値バッジ・6段階のキャラクター・段階メッセージ・まばたき・プロフィール切替演出・80%未満の環境ヒント。T12の今日の記録、距離タイムライン、ToDo、端末別の記録をAppに統合。
2. 動作確認済み：Node 26で `npm run typecheck` / `npm run build` 成功。402×874、390×844、320×844で表示、横overflowなし。プロフィール切替で名前・avatar・距離値が更新。点眼ToDoを押すと一覧から消え、`toggleTodo`→`toggleDose`で点眼ログに反映。ブラウザconsole error/warn 0。
3. 未実装：目薬タブ画面は新Figmaに無いためT13〜T16をユーザー指示でスキップ。点眼記録の反映先画面はFigma画面が整うまで未確認。
4. Figmaとの差異：home 5:1544の静止74%フレームには環境ヒントが無いが、承認済みH06に従って80%未満で表示する。70%未満の文言はFigmaに無いため保留。status bar自体はWeb画面に描かず、HeaderをFigmaの見た目位置に配置。
5. 使用アセット：Figma書き出しキャラクターSVG 9点、既存のロゴ・スキャン・プロフィール切替・端末SVG。点眼／スキャンToDoのアイコンは仮枠。
6. データの矛盾：Figma ToDoのPM21:00に対し共通スケジュールに時刻が無い。時刻を推測せず、朝・昼・夜スロット名だけ表示。
7. 残っている問題：点眼／スキャンToDoアイコン素材待ち。下部の記録シートは通常の縦スクロールで展開し、H07の2段階ドラッグはT81で対応。
8. 次にやるタスク：T13〜T16を新Figma画面が無いためスキップし、Figmaに画面があるT17「記録グラフ」へ進む。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：点眼／スキャンToDoアイコンの書き出し（`docs/asset-requests.md`）。

## 2026-12-01 スキャン統合・総合検証
1. 実装した機能：スキャン2画面の保存とホーム・診察への接続、オンライン予約、次回予約のホーム表示、点眼回数の履歴保持、デモリセット。READMEを追加。
2. 動作確認済み：4タブ、スキャン再登録とプロフィール別保存、月・年・ホーム連動、予約・点眼回数変更、ホームシートのドラッグ、保存とリセット、390px幅、型チェックとビルド。
3. 未実装：一部の共通モーション（T92）。
4. Figmaとの差異：スキャンにデモ表示と点眼設定の案内を追加。結果画面の縦方向の余白と背景色に差。ホームに予約と、シート末尾にリセットを追加。
5. 使用アセット：Figma書き出しのスキャン背景・サンプル報告書・アイコン。
6. データの矛盾：スキャンのハイフンと診察等の「―」は共通の null。確定デモ値と基準日時はAGENTSに従う。
7. 残っている問題：実機Safari、全画面のピクセル比較、共通モーションの一部。
8. 次にやるタスク：T92と実機の見た目・タッチ操作の確認。
9. ユーザーへの依頼：なし。

## 2026-12-01 15:26
1. 実装した機能：sonnet/verifyのREADMEと診察末尾のリセットを統合し、ホームと同じ確認シートを使用。sonnet/scanの取り込みを確認。ホームと目薬の点眼名・時刻を統一し、距離比較と診察のデモメモを修正。
2. 動作確認済み：型チェック・ビルド成功。ローカルブラウザで4タブ、ホームのヘッダー・ToDo・診察からスキャンへの遷移、点眼名称とチェック、リセットのキャンセルと確定を確認。コンソールエラーなし。
3. 未実装：一部の共通モーション（T92）。
4. Figmaとの差異：診察末尾のリセットと確認シート、点眼の統一表記、本人・保護者向けのデモメモを追加。
5. 使用アセット：スキャン入口の既存アイコン。新規アセットなし。
6. データの矛盾：ゆきのホーム・記録の日表示は当日74%、先週の同じ曜日より+7.0%。記録の週表示は今週73%、前週より+4.4%。期間に対応するデモ記録から算出。
7. 残っている問題：実機Safariと全画面のピクセル比較は未確認。
8. 次にやるタスク：T92と実機の確認。
9. ユーザーへの依頼：なし。


## T97 の方針（PM）

- ドラッグ中は `transform: translate3d(0, y, 0)` だけを動かす。`height` / `top` / `margin` など再レイアウトを起こす値をフレームごとに変えない。
- `pointerdown` で `setPointerCapture`、`pointermove` の値は `requestAnimationFrame` で1フレーム1回だけ反映。ドラッグ中は CSS transition を外し、React の state も更新しない（ref で持つ）。
- 離したときだけ transition（`--mira-ease-sheet`, 300ms 前後）を付けて吸着。直近の移動速度（px/ms）が一定以上なら向きで決め、それ以外は近い方。
- シートに `will-change: transform`、`touch-action: none`（ハンドル部）、シート内リストは `overscroll-behavior: contain`。引き上げ状態でリストが先頭にあるときだけ下方向ドラッグでシートを下げる。
- home（`src/pages/home/**`）と records（`src/pages/records/**`）で同じ実装を2回書かないよう、共通フック `src/components/common/useSheetDrag.ts` にする（共通ファイルなので root が作るか、担当を1つに決める）。
- reduced-motion では吸着アニメを止めて即座に位置を変える。

## 2026-12-01 16:19
1. 実装した機能：T95の下部ナビ未選択アイコンをFigmaと照合して修正。PM root依頼のProfileSwitcher余白、日曜始まりの週集計、視力グラフのグラデ面・平均線、診察の模擬ステータスバーを調整。T96の共通GlassButtonをFigmaのicon-btn対象へ適用。T97でホームと記録のシートを共通ドラッグフックに統合。T98〜T100の仕様行を追加。
2. 動作確認済み：`npm run typecheck`、`npm run build`、`git diff --check` 成功。ブラウザで4タブの選択・非選択アイコン、ホームと記録シートのドラッグを確認済み。今回の追加変更後のブラウザ確認とSafari表示は未確認。
3. 未実装：T98〜T100は仕様行の追加のみ。Safari/iPhoneでのT96実表示確認。
4. Figmaとの差異：視力平均線はFigma画像から形状を目視で推定した参考用デモデータ。SafariのGlassButtonはbackdrop-filter fallbackを実装したが表示確認は未実施。
5. 使用アセット：`public/assets/icons/nav-home.svg`、`nav-records.svg`。ユーザー提供の`assets/icon/`内7 SVGは今後のT99用として原本を保持。
6. データの矛盾：なし。週比較のseedは新しい日曜始まりの期間境界に合わせて調整。
7. 残っている問題：T96のSafari/iPhone表示、push後のPages表示確認。
8. 次にやるタスク：GlassButtonのブラウザ操作と4タブを確認し、mainロックを取得してコミット・push、Pagesの公開状態を確認。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 16:36
1. 実装した機能：T98〜T100のタスク行を仕様書参照つきで追加。T96のライブラリをユーザー指定のGlisseへ変更し、公式Agent Skillをプロジェクトに導入。共通icon Buttonと下部ナビのTabBarを置き換え、FigmaのglassEffectレイヤー一覧を整理。
2. 動作確認済み：Node 26で`npm run typecheck`、`npm run build`、`git diff --check`成功。Glisseの共有ButtonとTabBarはローカルブラウザ操作の確認が残る。
3. 未実装：Figma対象の画面ごとのSegmentedControl／Switch／Glass置換、Vision戻るボタンのGlisse適用、Chrome/Safariブラウザ確認。
4. Figmaとの差異：なし。部品サイズはFigmaの寸法に合わせる。Glisseのデフォルト見た目はそのまま使わない。
5. 使用アセット：Figma由来の既存ナビSVGと共有アイコンSVG。ユーザー提供`assets/icon/`はT99用に原本を保持。
6. データの矛盾：なし。
7. 残っている問題：Glisseの表示・アニメーションとSafariの`data-glisse-backdrop`動作は未確認。ビルドは成功するが初回バンドルに500kB超の警告が出る。
8. 次にやるタスク：Glisseの各画面レーンを実装し、mainロックを使って小分けにマージ・コミット・pushする。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。


## 2026-12-01 16:47 JST
1. 実装した機能：なし。Glisse作業前のFigma最新状態を再同期し、表示対象と寸法を確認。
2. 動作確認済み：mainで `npm run typecheck` と `npm run build` 成功。ローカルURLはVite HTMLを返したがReact rootが空だったため、画面操作確認は保留。
3. 未実装：T96の各画面Glisse置換とChrome/Safari・タッチ確認。
4. Figmaとの差異：最新ページ一覧は `main` のみ。glassEffect対象コンポーネントのFrame IDは `docs/figma-map.md` と一致。
5. 使用アセット：なし。
6. データの矛盾：なし。
7. 残っている問題：Viteの既存5173プロセスではReact画面が描画されない。mainの別ポートで再確認する。Safariは端末上にブラウザが無く未確認。
8. 次にやるタスク：Glisse対応レーンを統合し、Glisseコンポーネントの画面確認を行う。
9. ユーザーへの依頼：なし。


## 2026-12-01 16:51 JST
1. 実装した機能：T96のホームDistance PercentageをGlisse `Glass` に、スキャン結果のToDo切替をGlisse `Switch` に変更。スキャン背景に`data-glisse-backdrop`を設定。
2. 動作確認済み：mainでtypecheck/build成功。ChromeでGlisseバッジ、4タブ遷移、スキャンのカメラ→結果、SwitchのOFF/ON、ブラウザerror/warnなしを確認。
3. 未実装：recordsのSegmentedControl/Glass、目薬カレンダーのSegmentedControl、診察券のGlassなど残対象。Safari・実機タッチは未確認。
4. Figmaとの差異：Figma mapの現行レイヤー寸法に合わせた。ピクセル単位比較は未実施。
5. 使用アセット：新規なし。既存アイコンSVGを維持。
6. データの矛盾：なし。
7. 残っている問題：JS chunk 538.83 kBでViteの500 kB警告。Safari未確認。
8. 次にやるタスク：recordsのREADY_TO_MERGEを統合する。
9. ユーザーへの依頼：なし。


## 2026-12-01 16:55 JST
1. 実装した機能：T96の記録画面の期間切替をGlisse `SegmentedControl`、助言面をGlisse `Glass` に置換。Figmaの選択色・サイズ・面の色を維持。
2. 動作確認済み：mainでtypecheck/build成功。Chromeで記録の「日・週・月・年」切替とGlass面を確認。home/4タブとscan Switchの確認は直前のログに記載。
3. 未実装：目薬カレンダーの期間切替、診察券のGlass面など残対象。Safari・実機タッチ未確認。
4. Figmaとの差異：既存Figma screenshotと構造で確認。ピクセル比較は未実施。
5. 使用アセット：新規なし。既存アイコンSVGを維持。
6. データの矛盾：なし。
7. 残っている問題：JS chunk 538.78 kBでViteの500 kB警告。Safari未確認。
8. 次にやるタスク：目薬と診察のガラス対象を適用する。
9. ユーザーへの依頼：なし。


## 2026-12-01 17:07 JST
1. 実装した機能：T96の診察券SurfaceをGlisse `Glass` にし、視力履歴の戻るボタンを共通Glisse `GlassButton` に統一。
2. 動作確認済み：mainでtypecheck/build成功。Chromeで診察券のゆき/あき切替、視力履歴への遷移と戻る操作を確認。console error/warn 0件。
3. 未実装：目薬画面の月/年SegmentedControl（実装中）。Safari・実機タッチは未確認。
4. Figmaとの差異：現行Figma `20:11289` / `20:9981` の画面とGlass対象を再取得し、サイズと配置を維持。ピクセル比較は未実施。
5. 使用アセット：新規なし。既存アイコンSVGを維持。
6. データの矛盾：なし。
7. 残っている問題：JS chunk 538.93 kBのVite警告。Safari実機をこの環境で確認できていない。
8. 次にやるタスク：目薬のSelector統合後にT96全体をChromeで再確認し、公開版へpushする。
9. ユーザーへの依頼：なし。


## 2026-12-01 17:12 JST
1. 実装した機能：T96のFigma glassEffect対象をGlisseへ移行。共通Button／TabBar、records・medicationのSegmentedControl、scanのSwitch、home/records/consultationのGlass面、vision-history戻るButtonを統合。公式Glisse Skillを導入し、`liquid-glass-react`は依存から除外。
2. 動作確認済み：mainで`npm run typecheck`・`npm run build`成功。Chromeで4タブ、scan camera→result→Switch、recordsの日/週/月/年、medicationの月→年→月、診察券プロフィール切替、vision history→戻るを確認。ブラウザerror/warn 0件。公開URLは最新mainのアセットを配信し、診察券・視力遷移も動作。
3. 未実装：T96のコード対象は完了。Safari・実機タッチ・全画面のピクセル比較は未確認。T98〜T100はタスク行・仕様書の追加のみで未実装。
4. Figmaとの差異：`docs/figma-map.md` にglassEffectのマスター／インスタンスを記録。レイアウトはFigma値を保持。Safariの実表示とピクセル単位比較が残る。
5. 使用アセット：新規なし。既存のFigma由来SVGを維持。Glisse公式Agent Skillを追加。
6. データの矛盾：なし。
7. 残っている問題：Safariがこの環境に無いためSafari/iPhone検証はできていない。Vite buildのJS chunkは約539 kBで500 kB警告（gzip約160 kB）。
8. 次にやるタスク：Safari/iPhoneでの表示・タッチ確認後、T98（診察券カルーセル）へ進む。
9. ユーザーへの依頼：Safari実機での確認が可能になったら表示・タッチを確認してください。

## 2026-12-01 T101 ホームのFigma忠実度
1. 実装した機能：ナビの円形TabBarと選択アイコン重なり、ホームバッジ、連続タイムライン、展開シートのz順・不透明度、ToDo2行、デバイス行を調整。シートは#FFF/80%/blur30px。予約はホームToDoから除外し、診察の予約表示は維持。
2. 動作確認済み：Figma MCP実測値に対し、402×874で初期・展開を比較。390×844で横はみ出しなし、PCでは端末枠内表示。4タブ全ての選択・非選択アイコンを確認。Node26でtypecheck/build・`git diff --check`成功。GitHub Actions run 38（5190472）が成功し、公開URLで最新bundle・初期画面・展開シート（#FFF/80%/blur30px）を確認。公開コンソールエラーなし。
3. 未確認：Safari実機の表示。公開URLの初期／展開スクリーンショットはブラウザ上で撮影・目視したが、画像ファイルとして`docs/figma-shots/`へ保存できていない（利用可能なCUA APIにローカル書き出し機能がない）。
4. Figmaとの差異：A7のタイムライン区間は共通seedの記録時刻に従うためFigmaのサンプル区間と異なる。比較は実データから+4.4%（Figma+4.5%、差0.1pt）。B2はMCP再取得がblur15pxを返す一方、ユーザーの最新確認30pxを採用。
5. 使用アセット：既存のゆきプロフィール写真、Figma由来の目・ナビ・端末アイコン。新規アセットなし。
6. データの矛盾：T101向けに2026-10-22のゆきのデモ記録だけを再調整。整数分のseedで+4.4368%となり、1桁表示は+4.4%。各デバイス時間は仕様書どおりFigmaの例示値と一致させていない。
7. 残っている問題：FigmaのB2値をMCPが15pxと返す差、比較値の0.1pt差、Safari。撮影画像ファイルは保存できていないが、画面上で初期／展開を照合済み。
8. 次にやるタスク：届いた点眼画像を製品カードへ取り込み、その後T98へ進む。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-01 O-003 / T102

- `assets/calender_eyedrop-img.jpg` を `public/assets/medications/eye-drop-product.jpg` として使用し、あきの「使用中の目薬」に表示。実画像は薬名付きalt、プレースホルダー画像は従来どおり仮素材ラベルを表示する。
- Figma `18:4742` / `18:5189` の製品画像枠（128×128px、角丸16px、object-cover）を使う。Chromeで実画像・alt・仮素材ラベル非表示を確認。
- `agent/medication` の変更 `debbc78` を `9a5e873` で統合。Node26でtypecheck/build成功。Viteの既存500kB超chunk警告あり。

## 2026-12-01 T99 共通SVGアイコン基盤

- `assets/icon/` の7点を `src/assets/icons/` にコピーし、元素材の形状・24×24寸法を保ったまま単色stroke/fillを`currentColor`対応にした。原本は変更していない。
- `vite-plugin-svgr`、型宣言 `src/vite-env.d.ts`、共通 `Icon` ラッパーを追加。Figma MCPのhome `5:1410` / `5:1429` とscan result `20:14251` で表示ノード・枠寸法を確認し、figma-mapへ記録。
- Node26で `npm run typecheck` / `npm run build` 成功。残り：各担当レーンの画面アイコン置換とブラウザ確認。

## 2026-12-01 T100 Adobe Fonts

- `index.html` に kit `sza7xlm` の非同期ローダーを追加。familyはユーザー提供の `fot-udkakugo-large-pr6n`、Interを優先し、UD family、OS fallbackの順に設定。R6に合わせ本文500／太字・見出し600の2トークンだけに統一し、`font-synthesis:none`を指定。
- InterはGoogle Fonts CSS2で500/600だけを読み込む（font fileはリポジトリに入れない）。
- Adobe Fontsのdomain allowlist登録は未確認。公開kitの配信確認、全画面のcomputed監査と文字幅・改行・行高の最終確認が残る。

## 2026-12-01 20:13 JST T100 / T103 root checkpoint

1. 実装した機能：T100のAdobe Fonts kit `sza7xlm` とFOT familyを設定し、R6のウェイトを本文500／太字・見出し600に統一。R5でFigma実測の上部62pxを共通CSS変数で詰め、記録シートも同じ量だけ調整。SonnetのR2ナビ、R3時計回りリング、R4バッジ中央揃えを統合。
2. 動作確認済み：`npm run typecheck`、`npm run build`、`git diff --check`成功。ローカル402×874で4タブ遷移、各選択丸とアイコンの中心、ホーム74%リングの時計回り動作、バッジ内の中央配置を目視確認。
3. 未実装・未確認：R1記録レーンとT98カルーセルは未統合。R1統合後に記録の初期シート位置とR5を再確認する。全画面のcomputed font監査、公開URLのAdobe Fonts適用、Safari／実機確認は未完了。
4. Figmaとの差異：R5仕様書の概算54pxに対し、Status Bar `5:1750` の実測は62pxなので62pxを採用。R6ではFigmaの400/700指定をユーザー指定の500/600へ統一。
5. 使用アセット：新規なし。
6. データの矛盾：なし。
7. 残っている問題：記録タブはR1統合前のため表示が崩れている。ビルドに539.99kBのchunk警告がある。
8. 次に優先する作業：O-012の残り`records-fix`、`carousel-2`を統合してpushし、公開URLを確認。その後R5/R6の残検証を完了する。
9. ユーザーへの依頼：Adobe Fonts kitの公開用allowlistに`hika0204.github.io`、ローカル確認用に`localhost`が登録されているか、公開確認時に確認が必要。


## 2026-12-01 20:38 JST O-012 records-fix / carousel-2 checkpoint

1. 実装した機能：`sonnet/records-fix`（`b90ffc6`）を統合し、offsetParent依存による記録シート初期位置の崩れを修正。`sonnet/carousel-2`（`467fa7c`）を統合し、Embla Scale/Loopの診察券カルーセルを追加。T98はFigmaとの1px差を受けDOINGのまま、T103 R1を統合・確認として記録。
2. 動作確認済み：`npm run typecheck`、`npm run build`、`git diff --check`成功。ローカルで4タブ遷移、記録の初期「日」表示・シートの初期位置／展開、診察券の左右peek・ゆき／あき切替・2人loop・受付QRデモシートを確認。公開版では前pushのR2〜R4と4タブを確認済み。
3. 未実装・未確認：T98のFigma 345pxへ1px幅を合わせる修正、R5/R6の最終公開確認、全画面のcomputed font監査、Adobe Fonts kitの公開適用、Safari／実機タッチは未完了。カルーセルの実機縦スクロール競合は未確認。
4. Figmaとの差異：status bar実測62px（`5:1750`）を適用。R3のReactのみ時計回りはユーザー決定による意図的な差。R1はFigma frameサイズを確認したがsheet子レイヤー座標のMCP実測は未実施。
5. 使用アセット：新規なし。
6. データの矛盾：なし。
7. 残っている問題：buildは成功。Viteのproduction JS chunk 560.43kBで500kB警告あり。Adobe kit allowlistの確認が必要。
8. 次に優先する作業：2レーン分をpushし、公開URLでR1〜R4とT98を再確認。T98の1px修正をSonnet laneから受け取り、再統合する。その後、T100/R6のfont監査・公開適用確認とR5全画面の最終確認を完了する。
9. ユーザーへの依頼：Adobe Fonts kit `sza7xlm` に`hika0204.github.io`と`localhost`が登録済みか確認が必要。

## 2026-12-01 20:50 JST O-011〜O-013 root checkpoint

1. 実装した機能：root担当のT100設定・R6ウェイト統一・R5上部余白調整を保持。`sonnet/records-fix`、`sonnet/nav-fix`、`sonnet/home-ring`、`sonnet/carousel-2`をmainへ統合して`20b21e4`までpush済み。
2. 動作確認済み：統合時にtypecheck/build成功。公開URLで4タブの選択状態と遷移、記録の初期「日」・折りたたみ、診察券のゆき→あき→ゆき切替、読み取り不可・通信なしのQRデモを確認。R5の上部余白は4タブの公開画面で確認。CSSの数値font-weight指定に300/400/700等の残存なし。
3. 未実装・未確認：T100のAdobe Fonts kit公開適用、全画面のcomputed fontと幅・改行・行高、R1 sheet子レイヤー座標のFigma MCP実測、実機Safari／タッチ、T98の実機縦スクロール競合。
4. Figmaとの差異：R5はStatus Bar `5:1750` の実測62pxを適用（仕様書の概算54pxとの差）。R3のReactのみ時計回りはユーザー決定による意図的な差。T98中央カードはFigma `20:11963` が345×214に対し、実装上限344pxのためSonnetへ修正依頼中。ホーム比較値はデモデータ由来で+4.4%、Figma例示+4.5%。
5. 使用アセット：新規なし。
6. データの矛盾：ホーム比較値の0.1pt差はseedデータ由来。表示は実データに基づく。
7. 残っている問題：公開kit CSS `https://use.typekit.net/sza7xlm.css` が412 `precondition failed`。Adobe Fontsのdomain allowlistが未確認。Viteのproduction JS chunkは500kB超の警告あり。
8. 次にやるタスク：Adobe Web Projectに`hika0204.github.io`と`localhost`を登録後、T100の配信・computed font・文字組みを再確認する。Sonnetの345px修正が届いたらcarouselレーンを更新統合する。
9. ユーザーへの依頼：Adobe Fonts kit `sza7xlm` のdomain allowlistに`hika0204.github.io`（公開）と`localhost`（ローカル）を追加してください。追加後に知らせてもらえれば、配信確認を続けます。

## 2026-12-01 21:55 JST O-014 T98 carousel width

1. 実装した機能：`sonnet/carousel-2` の`4477379`・`90ae288`を`0cfe202`でmainへ統合。カード幅は`min(345px, 100cqw - 57px)`。
2. 動作確認済み：`npm run typecheck`／`npm run build`成功。GitHub Pages Deploy run #46成功。公開URLを402×874にして中央カードの`getBoundingClientRect().width`とcomputed widthが345pxであることを確認。左右peekも表示。
3. 未実装・未確認：実機での縦スクロールと横スワイプの競合確認。
4. Figmaとの差異：中央カードはFigma `20:11963` の345×214pxと一致。
5. 使用アセット：新規なし。
6. データの矛盾：なし。
7. 残っている問題：T98の実機タッチ確認。Vite production JS chunkの500kB超警告。
8. 次にやるタスク：実機Safariで縦スクロール／スワイプを確認。T100はAdobe Fontsのドメイン登録待ちでBLOCKEDのまま。
9. ユーザーへの依頼：なし。

## 2026-12-02 00:54 JST T104 O-015/O-016

### S0〜S11 項目別結果

| 項目 | Figma MCP実測・指定 | 実装・確認結果 |
|---|---|---|
| S0 共通ガラス | `glass-default`: 白25%・白stroke・Frost15px・Light -45°。`glass-card`: #7565FB 50%・白25%内側stroke 1px・角丸16px・Frost50px・Splay100・影0/4/30/#00025%。 | `tokens.css`のプリセットと共通Glisse `GlassSurface` に集約。Safariは`backdrop-filter`＋fill／ハイライト／rimを使用。公開WebKitでdefault blur15px/fill白25%、card blur50px/fill紫50%を計測。 |
| S1 ホーム割合バッジ | Home `5:1300`: 141×71px、数字32px・%20px・説明12px。 | 公開WebKitで141×71px、値上14px／説明下14px、左右中央一致。数字tracking -0.02em。 |
| S2 目薬 | Schedule行 `I18:6791;35351:107064`／`I18:6792;35297:53852`: アイコン枠48×48px、完了背景#F6F7FB。 | SVGアイコン24pxを48px丸枠へ配置。公開旧v1 localStorageをv2へ移行し、薬マスターの古いplaceholderをseedから再読込。既存schedule 1件・log 1件と完了状態を保持、画像alt「ジクアスLX点眼液3%の商品画像」、完了背景rgb(246,247,251)を確認。 |
| S3 記録期間セグメント | `5:2080`: 370×40px、各ボタン90.5×32px。 | WebKit 390px幅ではroot358px・各87.5px、4状態の選択面／文字中心差0px。PC shell縮小時はlayout width370pxを使い、描画幅各89.879px・4状態の中心差0px。offsetWidth基準へ修正して縮小による累積ずれを解消。 |
| S4 iPhone表示 | 画面下部・safe areaまでスクロール可能。 | 公開WebKitで390×844／390×760を4画面すべて確認。shell高843.984／760px、document width390px、横overflowなし。記録・目薬・診察の最終内容までscroll可。 |
| S5 目とリング位置 | Home `5:1544`／hero `5:1556`。 | 公開WebKitで目の中心−リング中心＝x−0.945px、y−0.076px。PC Chromeはx−0.885px、y−0.008px。両方1px以内。 |
| S6 目の色 | 表情set `1:3600`、6段階。 | wink／smile／sleepy／teary／crossは虹彩・pupilを#5B72FFで統一（sleepy・tearyの左右SVGと共有pupil CSSを確認）。涙やまぶたなど虹彩以外のFigma色は維持。sparkleは共有pupil色。 |
| S7 リングの光 | Home `5:1544`。 | リングにSVG `feGaussianBlur`／`feMerge` filter、目に白いglowを実装。公開WebKit screenshotで光を確認、filter URLが適用されconsole errorなし。 |
| S8 診察券・アイコン | Card `20:11963`: 345×214px、角丸16px、fill #7565FB 50%、白25%stroke、0/4/30/#00025%。QRアイコン24px。 | 公開WebKitで390px幅カード333×214px、角丸16px、blur50px、指定fill／stroke／shadowを確認。QR SVG 24px。ユーザー追加の`assets/icon/setting.svg`をコピーして右上に配置（原本保持）。 |
| S9 記録の% | Percentage `5:2077`: 数字48px・tracking−5%、%32px・tracking−3%。 | 公開WebKit／PC Chromeで日・週・月・年すべて数字48px／%32px。 |
| S10 診察背景 | Main Content `20:11361`: 402×1188px、画面内y=292px、上角32px、白80%の重ね。 | 紺のheader面と白80%／blur30px／上角32pxのスクロール連動panelを分離。R5 status inset62pxを反映し、WebKit実測の画面内panel開始y=230px（292−62）。Figmaの背景画像fillはCSSレイヤーで代替。 |
| S11 カード影 | Carousel `20:12069`／Card `20:11963`: 影0/4/30/#00025%。 | Embla viewport上下padding40px（余白をmarginで相殺）。WebKitでshadow値を確認し、中央カードの上下の影が切れずに見える。 |

1. 実装した機能：Figmaガラスpreset、iPhone Safari相当のsafe-area／スクロール修正、記録selector・数値・ホームの目とリング、目薬画像移行、診察カード／背景／アイコン／影をS0〜S11に沿って修正。
2. 動作確認済み：typecheck/build成功。公開Playwright WebKit（iPhone 13相当390×844 DPR3）とChromium（1440×900）で4タブ遷移、各selector、v1 localStorage移行、scroll、Glass値、アイコン、4期間の表示を確認。両engineのconsole/pageerror 0件。GitHub Pages run `46684005818` success。公開URLは https://hika0204.github.io/mira/。
3. 未実装：T104 S0〜S11に未実装なし。実機iPhone Safariと実機タッチ操作は未確認。
4. Figmaとの差異：診察背景のFigma画像fillは白80%・blur30pxのCSSレイヤーで表現。R5の62px insetを除き、panel y=230px。スクリーンショットはFigmaとの目視比較で、ピクセル差分ツールは未実施。
5. 使用アセット：Figma由来の眼のSVG、`assets/icon/eye-drop.svg`、`assets/icon/scan-line.svg`、ユーザー提供`assets/icon/setting.svg`（原本を残し`src/assets/icons/`へコピー）。
6. データの矛盾：T104で新規なし。v1 localStorageはschedule/logを維持し、seedの薬マスターへ移行することを確認。
7. 残っている問題：実機iPhone Safari未確認。Vite buildは成功するがJS chunk 568.54kBで500kB warning。T100 Adobe Fonts kitはdomain allowlist待ちでBLOCKED（既知）。
8. 次にやるタスク：Adobe Fontsのallowlist設定後にT100の公開font適用を確認し、T92の残モーションと実機タッチ確認へ進む。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## 2026-12-02 O-020 / T107（完了）

### U1〜U6 項目別結果

| 項目 | Figma MCP実測 | 実装・ローカル検証 |
|---|---|---|
| U1 下端のすき間 | Home `5:1544` 402×874。ナビは下端から34pxで浮く | `.appShell` の下paddingを0にし、中身をviewport下端まで延長。WebKit 390×844でshell/homeContent bottom=843.98、nav bottom=809.98。高さ724でもshell/content bottom=724、nav bottom=690。4タブすべて下端到達を確認 |
| U4 ステータスバーガラス | `5:2012` はx0,y0、402×62のStatus Bar component。safe-area塗り白1%・blur30px | safe-areaだけにviewport固定 `.mira-status-bar-glass` を配置。公開WebKit 390×844（62px safe-area emulation）でy0〜62にwhite1%・blur30px、header filterはnone。PC Chromeでもheader filter none、overlay高さ0。4タブでpageerror 0件。opaque `theme-color`を除去 |
| U2 セグメント文字 | `5:2080` 370×40、padding4、button 90.5×32 | ボタン32px固定、flex縦横中央・line-height1。WebKit/Chromeの文字中心差0px、WebKit文字上下余白差0px |
| U5 診察見出し〜カード | `20:11296` header y62 h80、`20:11297` title y86〜118、中央カード `20:11305` y142。間24px | React title y86〜118、card y142、gap24pxをWebKit 390幅／Chrome 402幅で確認 |
| U3 デバイス時間 | `5:2395` 良好時間 Mira268分・tablet31分・smartphone52分。Figma利用合計298/32/83分 | 両profileに3デバイス・timelineをseed。Yuki合計327/33/114分→当日74%、Aki324/33/111分→75%。両ブラウザーで各デバイスの行とtimeline interval（6/1/2件）、比率を確認。良好時間はFigmaどおり |
| U6 質問seed | `93:1080` はFigma表示名「松下 雪」＝ゆき。質問「右目と左目で視力の下がり方が違う」、過去メモと回答を確認 | Figma文面をゆきのseedに登録。localStorage version 2→3 migrationで保存済みメモを保ち、不足しているseedを追加することを確認 |

1. 実装した機能：U1下端・浮遊ナビ、U4のsafe-area専用glass layer（header側のblurはユーザー指示で削除）、U2の中央揃え、U5の見出し/カード間隔、U3の両profile用距離データ、U6の質問・過去メモseedとversion3 migration。
2. 動作確認済み：`npm run build`（TypeScript含む）、`git diff --check`成功。Playwright WebKit iPhone相当390×844とPC Chrome 1280×1000で4タブ遷移、U1〜U6、旧v2 localStorage migrationを確認。公開URLは両engineでHTTP 200。header filterはnone、WebKit safe-area injection 62pxでは上部だけblur30px、pageerror 0件。
3. 未実装：U1〜U6の範囲に未実装なし。
4. Figmaとの差異：Figma `5:2395` の利用合計298/32/83分では良好351分に対して約85%となる。全体比率Yuki74%・Aki75%を守るため実装利用合計を474分・468分に調整。U4は`93:1189`の実測blur15pxとT107指定30pxに差があり、指定30pxを実装。
5. 使用した画像・SVGアセット：既存素材のみ。T107で新規追加なし。
6. 発見したデータの矛盾：Figmaの日別デバイス利用合計と当日比率74/75%が不一致。採用値は`docs/implementation-notes.md`に記録。
7. 残っている問題：Playwright WebKitは実機Safariのシステムstatus bar UIを描画しないため、62px safe-area emulationでDOMレイヤーを確認。物理iPhone Safariでの最終見え方は未確認。Vite buildの既存JS chunk >500KB warningあり。T100のAdobe Fonts allowlist待ちは別タスクでBLOCKEDのまま。
8. 次に優先する作業：Adobe Fontsのallowlist登録後にT100の公開適用を確認し、T92の残モーションへ進む。
9. ユーザーへの依頼：なし。

## 2026-12-02 O-019 / T106 checkpoint

- 共通`src/components/common/useSheetDrag.ts`を実装し、画面全体のpointer/touch/wheel入力をシートへつなぐ。縦8px超かつ横より大きい動きだけをドラッグ扱いにし、タップと横操作を維持。`touchmove`はpassive:falseで処理し、シート移動中にpreventDefault。html/body/rootはスクロール不可、各シート内スクローラーはoverscroll-behavior:contain。
- 統合commit：共通hook `5c84e82`、ページoverscroll抑止 `7bf298f`、記録 `607d912`（lane `75f3b24`）、ホーム `adc1515`（lane `652d944`）、目薬 `b95c08c`（lane `b747a1a`）。最終統合後にtypecheck/build成功。ViteはJS 566.70KBで既存の500KB超warning。
- WebKit iPhone相当390×844 touch emulation・PC Chromeでの結果（各画面の確認項目は仕様書の1〜5）：

| 画面 | 1. 画面から上げる | 2. 中身をスクロール | 3. 上端から引いて下げる／ゴムなし | 4. タップ・横操作 | 5. 高速フリック |
|---|---|---|---|---|---|
| ホーム | WebKit: hero／見えているシートから上スワイプで展開。Chrome: hero・任意位置のマウスdrag、wheelで展開 | raised内容のscrollTop>0を確認 | scrollTop 10pxから下向き操作で上端を越えて閉じる。body scrollTop=0、空白なし | 7px縦操作・横スワイプは通過。scanボタンtap、handle tapを確認 | WebKit touch／Chrome mouseの短い上下flickで正しいstopへ吸着 |
| 記録 | WebKit: chartから上swipeで展開。Chrome: mouse drag／wheelで展開 | WebKit scrollTop=100、Chrome wheelで140px | 上端へ戻した後の下pull／wheel-upで閉じる。html/body/appShell/recordsContentのscrollTop=0 | handle、期間「週」、プロフィール「あき」、graph bar、横dragを確認 | WebKit touch／Chrome mouseの上下flickで開閉 |
| 目薬 | WebKit: calendarから上swipeで展開。Chrome: wheel／mouse dragで展開 | WebKitはsynthetic touchがnative scrollを発火しないためscrollTopをテストハーネスで反映。Chrome wheelでscrollTop=100 | scrollTop>0からtopを越すdown pullで閉じる。window.scrollY=0、rubber blankなし | 日付tap、横swipeで10月→11月、横mouse dragでシートが動かないことを確認 | WebKit touch／Chrome mouseのfast flick上下で正しく吸着 |
- 各laneのブラウザー内エラーは0件。統合後の公開URL `https://hika0204.github.io/mira/` をキャッシュ回避URLで確認し、4タブが遷移すること、ホーム／記録のシートが開閉すること、window.scrollY=0を確認。Pages run `46713067410`（SHA `b95c08c`）success。
- 未確認：物理iPhone Safari、物理タッチ、実トラックパッド。WebKit touch testのnative scrollはsynthetic event環境の制約があるため、目薬・記録はscrollTopをテストハーネスから確認。

## 2026-12-02 03:22 JST
1. 実装した機能：共通`useSheetDrag`をホーム・記録・目薬へ統合し、画面全体からシートを上げ下げできるようにした。内側スクロール、8px縦判定、横操作維持、iOS rubber gap抑止を実装。
2. 動作確認済み：typecheck/build成功。WebKit iPhone相当 touch emulation とPC Chromeで3画面それぞれ仕様の5項目を確認。Pages run `46713067410`成功後、公開版4タブとホーム／記録のシート開閉を確認。
3. 未実装：T106の範囲内に未実装なし。
4. Figmaとの差異：見た目の変更なし。シート挙動は`docs/specs/sheet-scroll.md`に合わせた。実機Safari／touchの検証は未実施。
5. 使用アセット：なし。
6. データの矛盾：なし。
7. 残っている問題：WebKitのsynthetic touchではnative inner scrollが発火しないため、記録・目薬のscrollTopはテストハーネスから反映して確認。実機iPhone Safari・物理タッチ／トラックパッドは未確認。buildのJS chunk 566.70KB warningあり。
8. 次にやるタスク：Adobe Fontsのallowlist登録後にT100の公開適用を確認し、その後T92の残モーションへ進む。
9. ユーザーへの依頼（素材・Figma・Pages設定など）：なし。

## O-023/O-024：画面文言とreset要素のFigma照合（2026-12-02）

| 対象 | 確認したFigma Node ID | 対応 |
|---|---|---|
| ホームのresetリンク／sheet | `5:1278` | 画面に無いため、リンク・確認sheet・CSS・store actionを削除。persist version・migrateは維持。 |
| 診察券と診察後メモ | `20:11289`, `93:1080`, card component `20:11963` | 「診察券」、カタカナ表記、`No.604-8223`を採用。過去回答の見出しを「受診後のメモ」にし、追加のdemo注意書きを削除。雪のプロフィール名はAGENTS §9とPM例に合わせ「鈴木 雪」。MCPの現main frameは「松下 雪」と異なるため記録（PF `35443:93525` は「鈴木 雪」）。あきの番号は同形式の架空値 `No.817-2654`。 |
| スキャン中／結果 | `20:14226`, `20:14251` | Figmaにないdemo/sample帯・ヒント・結果タグを削除。結果画面の点眼設定案内もFigmaに無いため削除。 |
| 視力推移の平均表示 | `20:9981`, `20:10406` | 各グラフの点線に既に「平均」の表示があるため、「点線：平均（参考・デモデータ）」の別注記を削除。 |
| 目薬の画像と残量 | `18:6699` | Figmaは製品画像と「残り○日分ほど」を表示。仮素材badgeと「目安（デモ）」の追加labelを削除。 |
| 予約編集画面 | 現行frameなし。PF参照 `35443:93525` は予約カードと変更ボタンのみ | 専用画面のコピーを照合できないため、O-024の条件に従い説明文を保持してBLOCKED。 |
| QR受付sheet | 現行frameなし。`20:11289` / PF `35443:93525` に起動ボタンのみ | QRが読めないこと・通信しないこと、受付結果のdemo表記を保持してBLOCKED。 |
| 点眼設定画面 | 現行frameなし。月カレンダー展開 `18:6699` に設定画面なし | 医療機関の指示を置き換えない旨の注意書きを保持してBLOCKED。 |
| 診察ヘッダーの設定icon | `20:11302` | Figmaのprototype reactionは0件。resetへの誤接続を外し、Figmaにあるiconを残す。 |

Figmaページ一覧・main frame構成は同日13:14 JSTに再取得。予約編集・QR sheet・点眼設定は現行Figmaに専用frameがない。O-024に従い、その領域の文言は推測で変更せずPM確認待ちとする。

検証：`npm run typecheck`、`npm run build`、`git diff --check`成功（JS chunk 567.29KBの既存警告）。ローカルブラウザーで4タブを選択・遷移し、home/consultationのresetリンクなし、診察券の見出し・ふりがな・番号、受診後メモ、目薬の残量表示、平均ラベル、スキャン中／結果を目視・DOMで確認。予約編集と点眼設定では説明文が残ることを確認。QR sheetの文言は画面未確認だがFigma専用frameなしのため維持。 |

## 2026-12-02 O-028 / O-027 / O-026 — シート位置と下端の帯

- Figma MCP実測：home `5:1544` はプロフィール切替の下端 y=532、シート y=562で間隔30px。records `5:1806` は横軸ラベル下端 y=485、折りたたみシート y=691で間隔206px。medicationはcalendar/profile control row `20:12444` の親配置とDetails `18:5168` を参照し、詰めたステータスバー後の下端から32px。
- 実装：home `5:1570`、records `5:2166`、medicationの月／年コントロールを`getBoundingClientRect()`で測る。`layoutKey`でprofile・期間・月／年切替後に再計測し、ResizeObserver／window resize／`visualViewport` resize・scrollでも更新。O-025の浮遊ナビ配置は維持。
- 記録の`recordsContent`下paddingを0にし、128px＋safe-area余白をsheet scroller末尾へ移動。records panelは画面下端へ固定、ホームも外側下paddingを0にし、目薬panelも最下部まで延長。390×664の記録はFigma上端 y=660で表示が4pxほどになるため、視覚を変えずドラッグ開始できる6px透明hit領域を追加。

| WebKit viewport | Home: protected bottom → sheet top / gap | Records: axis bottom → sheet top / gap / panel bottom / hit at height−10 | Medication month: control bottom → sheet top / gap / panel bottom |
|---|---:|---:|---:|
| 390×844 | 470.28 → 500.28 / 30px | 454 → 660 / 206px / 844 / sheet child | 522 → 554 / 32px / 844 |
| 390×664 | 470.28 → 500.28 / 30px | 454 → 660 / 206px / 664 / panel (`document.elementFromPoint(195,654)`) | 522 → 554 / 32px / 664 |
| 402×874 | 470.28 → 500.28 / 30px | 454 → 660 / 206px / 874 / panel child | 522 → 554 / 32px / 874 |

- 390×844の記録で日・週・月・年に切り替えても、横軸下端454px・シート上端660px・間隔206pxを維持。目薬の年表示も402×874で下端495.63px→上端527.63px、32px。402×874の展開位置はhome y=37、records y=38、medication y=178、各panel下端874px。
- Playwright WebKitで全サイズ・3画面を確認。記録の3サイズすべてで下端の`elementFromPoint`がシート内を返し、全画面でナビ全体がviewport内。WebKit pageerror 0件。Safariのネイティブアドレス／ツールバーはPlaywrightに描画されないため、O-028指定の下端hit-testでパネルの被覆を検証。実機iPhone Safariは未確認。
- `npm run typecheck`、`npm run build`、`git diff --check`成功。Viteの既存chunk-size warning（JS 568.12KB）。

## 2026-12-02 O-029 / T109 — iPhone Safari確認の7点

| 項目 | 対応・Figma参照 | WebKit確認 |
|---|---|---|
| V1 | Segmented Control `5:2080`。`日/週/月/年`それぞれのグリフ範囲を測定 | 390×844・390×664とも、上下余白7.5px/8.5px、差1.0px。 |
| V2 | Records `5:1806`、Plot `5:2109`（Figma高149px） | plot高は390×844で149px、390×664で100px。低い画面でも「デバイス別の記録」見出しの矩形y=637.1〜657.1が表示領域内。棒・目盛り・横軸・凡例・助言を画像で確認。 |
| V3 | Consultation `93:1080`、質問カード`93:1167`、履歴カード`93:1183`、PenLine`93:1173` | 「聞きたいこと」をFigmaの追加日・質問・区切り・「先生の答えをメモ」構成に変更。カード上の編集／削除を除去し、カードタップから編集sheet、sheet内の削除を確認。390×844/390×664でカード／sheet screenshotを保存。 |
| V4/V5 | scroll content末尾へ`72px nav + 34px nav下余白 + 24px + safe-area`（CSS `130px + env(safe-area-inset-bottom)`）を追加 | 390×844／390×664で最終カード下端とナビ上端の距離を測定：home 214/214px、records 24/24px、medication 24/24px、consultation 40/40px。全て16px以上。 |
| V6 | T99のSVGR IconをcurrentColorで描画 | Records logでalertは`rgb(255,161,0)`、returnedは`rgb(117,101,251)`。各SVG pathのstroke=`currentColor`、ホーム／記録のデバイスアイコンも紫・スマホはオレンジ。両viewportのscreenshot。 |
| V7 | Product Image `18:5189`（128×128、corner radius16） | Yukiの商品画像は両viewportで`eye-drop-product.jpg`、naturalWidth=128。persist version 3データを読み込んでversion4へ移行し、旧placeholderを同画像へ更新することを確認。 |

- WebKit iPhone相当（touch emulation）390×844・390×664。V5は4画面それぞれscroll endで計測し、`pageerror`は0件。
- スクリーンショット（WebKit）: `.agent-handoff/o029-evidence/` にV1/V2/V3/V6/V7の各表示を保存。V3は質問カードと編集sheetを両 viewport で保存。
- `npm run typecheck`、`npm run build`、`git diff --check`成功。既存Vite chunk-size warningあり。実機iPhone Safariは未実施。

## 2026-12-02 O-031 — Issue #8 CI回帰テスト

1. 実装した機能：4タブの下端余白、記録期間4ラベルの文字余白、ホーム／記録／目薬の折りたたみsheet hit-testを測るPlaywrightテストを追加。画面変更はせず、テスト用`data-testid`のみ追加。
2. 動作確認済み：`npm run typecheck`、`npm run build`成功。WebKit CI run `46865356098` で3サイズ×3回帰テスト＋既存3テストの計12件が成功。ローカルChromiumでも新規9件成功。

| WebKit viewport | T1 gap: home / records / medication / consultation | T2: 日・週・月・年（top / bottom / diff） | T3 hit-test (home / records / medication) |
|---|---|---|---|
| 390×844 | 24 / 24.02 / 24 / 24px | 各7.5 / 8.5 / 1px | `div.todoRow` / `span.deviceIconCircle` / `span.doseIcon` |
| 390×664 | 24 / 24.02 / 23.99 / 24px | 各7.5 / 8.5 / 1px | `div.timelineLabels` / `div.detailsPanel` / `path` |
| 402×874 | 24 / 24.02 / 23.79 / 24px | 各7.5 / 8.5 / 1px | `div.todoRow` / `div.detailsPanel` / `div.sheetScroll` |

3. 未実装：なし。
4. Figmaとの差異：UI・CSS変更なし。計測値はFigmaの数値を変更しない再発検知条件。
5. 使用アセット：なし。
6. データの矛盾：なし。
7. 残っている問題：物理iPhone Safariの実機確認は別途必要。今回のWebKitはCI上のiPhone相当viewport。
8. 次に優先する作業：PR #9 のCI再確認後にmainへマージ。
9. ユーザーへの依頼：なし。

- 負例確認（ローカルChromium）：ホームscrollerの`padding-bottom`を一時的に0pxにするとgapは−83.44pxとなり、T1の16px下限で失敗。負例用ファイルと一時CSSは削除し、コミットしていない。
