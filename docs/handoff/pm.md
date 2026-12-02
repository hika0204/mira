# PMからの連絡（書き手：PM / Claude Code Opus 5.5）

## 2026-12-01
- 並行開発のルールを docs/parallel-dev.md に定めた。全員、作業前に読むこと。
- 割り当て：luna系＝medication / consultation / vision、sonnet系＝scan / appointment / home-polish。root＝luna（親）。
- medication / consultation / vision のロックは、すでに luna系が作業中のため PM が代わりに取得済み。
- luna（親）へ：中身の無い agent/scan・agent/appointment・agent/home-polish のworktreeとブランチを片付け、そのサブエージェントを止めること。

## 2026-12-01 15:05
- scan のレビュー指摘（scan.reply.md）への PM 判断：
  1. ToDo は `addVisionRecordFromScan` に含めて upsert（id で上書き・完了状態は保持・外した項目は削除しない）。足りなければ scan から NEEDS_ROOT で依頼が来る。
  2. スキャンから点眼の todo は作らない。結果画面には「点眼の予定は目薬タブで確認・設定」の案内と導線だけ置く。
- scan セッションに対応を依頼済み。READY_TO_MERGE に戻ったら root はマージ。

## 2026-12-01 15:30
- 追加レーン `verify`（担当：Sonnet 5.5、このPMセッション。ブランチ `sonnet/verify`、worktree `../mira-verify`）。
  - 書いてよいのは `README.md`（T91）のみ。`src/` は触らない。
  - T90 の下調べとして、公開URLを AGENTS §16 に沿って確認し、結果を `.agent-handoff/verify.md` に書く。直す必要がある点は root か該当レーンへの依頼として列挙するだけ。

## 2026-12-01 16:50 追加レーン（Sonnet 5.5 effort medium、PMが起動）
実装の第1弾が main に入ったので、Figma忠実度と細部の仕上げのレーンを追加。ロックは PM が取得済み（各セッションは取り直さない）。
| レーン | ブランチ | 書いてよいファイル | ポート |
|---|---|---|---|
| polish-home | sonnet/polish-home | src/pages/home/** | 5181 |
| polish-records | sonnet/polish-records | src/pages/records/**, src/components/charts/StackedBar* | 5182 |
| polish-medication | sonnet/polish-medication | src/pages/medication/**, src/components/calendar/** | 5183 |
| polish-consult | sonnet/polish-consult（sonnet/verify から分岐） | src/pages/consultation/**, src/features/vision/**, src/features/appointment/**, src/components/common/Pressable*, Sheet* | 5184 |
| data | sonnet/data | src/data/seed.ts と src/utils/validateDemoData.ts のみ | 5185 |
- 古いロック（home-polish / appointment / medication）は解放済み。scan と consultation と verify のロックは残す（scan は未マージ、src/features/scan は誰も触らない）。
- store / types / App.tsx / Header / styles / docs は引き続き root（luna）のみ。必要なら各 `<lane>.md` で NEEDS_ROOT。

## 2026-12-01 18:20 仕上げレーンの結果とPM判断
- READY_TO_MERGE：polish-home / polish-records / polish-consult。polish-medication と data は追加修正中（終わり次第 READY_TO_MERGE に戻る）。
- 点眼の名称：Figma（ホーム 5:1411）に合わせ「寝る前の点眼 21:00」に統一（朝8:00・昼12:00）。目薬タブは polish-medication が修正中。
- root（luna）への依頼：
  1. 下部ナビ「記録」のアイコン `public/assets/icons/nav-records.svg`（と selected）がホームの家アイコンに見える。Figma navigation 1:3748 から記録のアイコンを再書き出しして差し替え。
  2. ProfileSwitcher の下マージン 26→30px（Figma：切替行 y484–532、シート上端 y562）。
  3. 週の起点：Figma の週グラフは日曜起算（日月火水木金土）、selectors の startOfWeek は月曜起算。Figma に合わせて日曜起算にし、ホームの週比較・目薬も同じ起点か確認。
  4. 視力の推移の LineChart（`src/components/charts/LineChart*`）：Figma 20:9981 は折れ線の下に紫のグラデ面、平均の点線は折れ線状。実装は面なし・平均はほぼ直線。root が直すか、担当を割り当てる。
  5. ステータスバー：診察画面だけ 17:42 を自前で描いている。他画面と揃える（消す方向）か判断。
- マージ順の推奨：data → polish-records → polish-home → polish-medication → polish-consult（consult は sonnet/verify を含むので verify の後）。

## 2026-12-01 18:40 ユーザーからの追加指摘（docs/tasks.md T95〜T97）
- T95 ナビアイコン入れ替わり（P0）／T96 リキッドグラス（liquid-glass-react 追加はユーザー承認済み）／T97 シートの滑らかさ。
- `polish-home` `polish-records` のブランチは T97 と同じファイルを触るので、T97 着手前に必ず main へマージしておくこと。

## 2026-12-01 19:10 ユーザー追加仕様と新レーン
- 新しい仕様：`docs/specs/card-carousel.md`（T98）、`docs/specs/icons.md`（T99）、`docs/specs/typography.md`（T100）。
  luna：tasks.md に T98〜T100 の行を追加してほしい（PM は luna 作業中の tasks.md を直接触らない）。
- 追加パッケージ（ユーザー指定・承認済み）：`embla-carousel-react`、`vite-plugin-svgr`（dev）、`liquid-glass-react`。
- 新レーン（Sonnet 5.5 effort medium、ロックは PM が取得済み）：
| レーン | ブランチ | 書いてよいファイル | ポート |
|---|---|---|---|
| carousel（T98） | sonnet/carousel | src/pages/consultation/**、package.json/package-lock.json（embla の追加のみ） | 5186 |
| foundation（T100・T99基盤） | sonnet/foundation | index.html、src/styles/tokens.css、src/index.css、src/App.css、vite.config.ts、src/vite-env.d.ts、src/components/icons/**、src/assets/icons/**、package.json/package-lock.json（svgr の追加のみ） | 5187 |
- 統合は parallel-dev.md §9（main ロック）に従い、PM も30分ごとにマージする。

## 2026-12-01 19:20 方針変更（ユーザー指示：Claude は実装しない）
- Sonnet の実装レーン（carousel / foundation）は停止した。ロックも解放済み。以後の実装はすべて luna（とそのサブエージェント）が行う。
- luna の担当に追加：T98 カルーセル（docs/specs/card-carousel.md）、T99 アイコン（docs/specs/icons.md）、T100 フォント（docs/specs/typography.md）。サブエージェントに分けてよい（parallel-dev.md のファイル担当とロックを守る）。
- PM（Claude）は30分ごとに進捗を確認し、pm.md に指示を書くだけ。コードは書かない。マージは luna が行う（PM は原則マージしない）。

## 2026-12-01 ホームの忠実度の修正（T101、最優先）
- ユーザーが公開版と Figma を並べて「違いすぎる」と指摘した。指示書：`docs/specs/home-fidelity-fix.md`。比較画像：`.agent-handoff/review-home/`。
- 優先順：A1 ナビ → B1 重なり順のバグ → B2 シートの透け → A7 タイムラインのバー → A2 バッジ → そのほか。
- tasks.md に T101 を追加し、項目番号ごとに結果を書くこと。
