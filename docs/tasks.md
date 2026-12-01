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
| T16 | 目薬：使用中の目薬・残量の目安・オンライン診療導線 | 残量がログから再計算、「目安」表記 | P0 | DOING | 残量24→23%と目安表記を確認。予約先のオンライン診療との整合は要確認 |
| T17 | 記録：日/週/月/年切替・積み上げ棒グラフ | 4状態を区別、未経過に値なし | P1 | DONE | Figma 5:2739/5:1806を参照。期間切替・4状態・未来時間をselectorに接続。日次重複device時間もselector合計を保持 |
| T18 | 記録：比較・アドバイス・デバイス別・今日のログ | グラフ合計＝デバイス別合計 | P0 | DONE | Figma展開18:3751/5:2395を参照。実測比較・期間別助言・端末sheet・今日ログを統合し、Profiles/period/sheet動作をbrowser確認 |
| T19 | 診察：デジタル診察券・家族切替・QR受付 | 模擬操作のみ、通信なし | P0 | DOING | consultationレーン。新Figma 20:11289を参照 |
| T20 | 診察：かかりつけ眼科・予約表示・現在の視力 | 値は visionRecords / appointments から | P0 | TODO | |
| T21 | 診察：聞きたいこと（追加・編集・削除）・過去の質問と回答 | リロード後も残る | P1 | TODO | |

## フェーズ3：サブ画面

| ID | 内容 | 完了条件 | 優先 | 状態 | 確認 |
|---|---|---|---|---|---|
| T22 | 視力の推移（右・左の折れ線、平均線、検査一覧、詳細） | 補完なし・未来なし・A〜D判定と数値を混同しない | P1 | DOING | visionレーン統合。Figma 20:9981 / 20:10406参照、平均は参考デモ値。担当worktreeでグラフ・履歴展開・詳細を確認。診察からの遷移は統合後確認 |
| T23 | スキャン：カメラ風画面・読み取りアニメ・デモ表記 | 「サンプル読み取り」と分かる | P1 | TODO | |
| T24 | スキャン：結果確認・修正・やること追加・登録 | 登録でT20/T22/検査履歴/ホームに反映、重複なし | P1 | TODO | |
| T25 | 予約・予約内容の確認／変更 | 変更が診察タブとホームに反映 | P2 | DOING | appointmentレーンを統合。予約編集画面を配線済み。診察タブからの入口・ホームへの反映は統合後に確認 |
| T26 | 点眼設定 | timesPerDay変更でリング分割が変わる | P2 | DOING | レーン側で回数変更を確認。mainで履歴やプロフィール切替を含む再確認が必要 |

## フェーズ4：仕上げ

| ID | 内容 | 完了条件 | 優先 | 状態 | 確認 |
|---|---|---|---|---|---|
| T80 | motion-spec.md の M01〜M06 を共通部品に入れる（各画面タスクでも該当IDを実装） | 操作を妨げない、Figma定義があれば優先 | P1 | DOING | Pressable・Sheet・SubScreenを統合。各画面への適用と全動作は未確認 |
| T81 | ホーム「直近の記録」シートの2段階ドラッグ（motion-spec H07） | home(1:5018)⇔home_slideup(1:5281) の2位置に吸着 | P1 | DOING | 実装・統合済み。ハンドルの展開／収納と4タブ選択を確認。実機ドラッグと最新Figma展開位置の比較は未確認 |
| T90 | 総合検証（AGENTS.md §16 をここに展開して全項目チェック） | 全項目に結果記入 | P0 | TODO | |
| T91 | README（公開URL・操作のヒント・デモデータの注意・リセット方法） | 採用担当者向けに短く | P1 | TODO | |

## 作業ログ

（runbook §10 の形式で追記）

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
