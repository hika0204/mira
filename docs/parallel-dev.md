> **廃止（2026-12-02）**：このファイルのロック（`.agent-locks/`）・worktree・`.agent-handoff/` による分担は、クラウド運用への移行で廃止した。
> 現在の運用は AGENTS.md §15・§20（GitHub Issue と PR）に従う。経緯の記録として残す。

# 並行開発の決まり（複数エージェントを競合させずに動かす）

作成：Claude Code（PM / Opus 5.5） / 2026-12-01
根拠：ユーザー指示「Opus 5.5＝PM、Sonnet 5.5 と luna＝実装。競合させずに複数体を動かしたい」
旧 `docs/luna-parallel-plan.md` はこのファイルに統合した。

すべての実装エージェントは、作業を始める前にこのファイルを最後まで読む。

---

## 1. 役割

| 役割 | 誰 | やること | やらないこと |
|---|---|---|---|
| PM | Claude Code（Opus 5.5） | レーンの割り当て、仕様・docsの整備、受け入れ確認、ユーザーとのやり取り | `src/` を書く、`main` にコミットする |
| 統合役（root） | codex_luna（親） | `main` へのマージ・ビルド確認・push、共通ファイルの変更、`docs/tasks.md` の更新 | レーンの中のファイルを書き換える |
| 実装（luna系） | luna のサブエージェント | 割り当てられたレーンを1つ実装 | 他レーン・共通ファイルを書く、pushする |
| 実装（sonnet系） | Claude Code（Sonnet 5.5）のセッション | 割り当てられたレーンを1つ実装 | 他レーン・共通ファイルを書く、pushする |

- **`main` に書き込めるのは root と PM だけ（§9 のロックを取ってから）。** 公開URLは `main` へのpushで更新されるため、ここを1人に絞ることで公開版が壊れない。
- 1エージェント＝1レーン。1レーン＝1ブランチ＝1worktree。

## 2. 競合を防ぐ3つの仕組み

### 2.1 ファイルの持ち主を固定する

1つのファイルを書けるのは1つのレーンだけ。下の表に無いファイルを作る・変える必要が出たら、§4 の依頼で root に頼む。

| レーン | 書いてよいファイル |
|---|---|
| records | `src/pages/records/**`、`src/components/charts/StackedBar*` |
| medication | `src/pages/medication/**`、`src/components/calendar/**` |
| consultation | `src/pages/consultation/**`、`public/assets/clinics/**` |
| vision | `src/features/vision/**`、`src/components/charts/LineChart*` |
| scan | `src/features/scan/**`、`public/assets/documents/**` |
| appointment | `src/features/appointment/**`、`src/components/common/Pressable*`、`src/components/common/Sheet*` |
| home-polish | `src/pages/home/**` |
| **root だけ** | `src/store/**` `src/types/**` `src/data/**` `src/utils/**` `src/App.tsx` `src/main.tsx` `src/styles/**` `src/components/navigation/**` `src/components/common/Header*` `src/components/common/ProfileSwitcher*` `public/assets/`（上の2つ以外） `package*.json` `vite.config.ts` `tsconfig*` `.github/**` `docs/**` `CLAUDE.md` `AGENTS.md` |

- 画像は `assets/`（ユーザーの置き場）から**コピーするだけ**。`assets/` の中は誰も変えない。
- 自分のレーンで使う画像を `public/assets/` の共通の場所に置きたいときは root に頼む（上の2つの例外を除く）。

### 2.2 レーンの取り合いを「ロック」で防ぐ

luna系と sonnet系は別のツールで動いていて互いの会話が見えないため、**同じマシンのファイル**で取り合いを防ぐ。

場所（全エージェント共通の絶対パス）：
`/Users/kishihikaru/Desktop/Design/33_panasonic_creative-ws/04_vive-prototype/.agent-locks/`

```bash
ROOT=/Users/kishihikaru/Desktop/Design/33_panasonic_creative-ws/04_vive-prototype
mkdir -p "$ROOT/.agent-locks"
# 取れたら自分の担当。失敗したら他の誰かが持っているので、そのレーンは始めない
mkdir "$ROOT/.agent-locks/<lane>" && echo "<agent名> <ブランチ名> $(date '+%F %T')" > "$ROOT/.agent-locks/<lane>/owner"
```

- `mkdir` は同時に実行しても1人しか成功しないので、取り合いが起きない。
- ロックを外すのは root だけ（そのレーンを `main` にマージした後）。
- §3 の割り当て表に自分の名前が無いレーンのロックは取らない。

### 2.3 連絡は「1ファイル1書き手」

場所：`$ROOT/.agent-handoff/`（`.agent-locks/` と同じく git には入れない）

| ファイル | 書く人 | 読む人 |
|---|---|---|
| `<lane>.md` | そのレーンの実装エージェントだけ | root・PM |
| `<lane>.reply.md` | root だけ | そのレーンの実装エージェント |
| `pm.md` | PM だけ | 全員（割り当ての変更・全体への連絡） |

`<lane>.md` は常に先頭1行目を状態にする：

```
STATUS: WORKING | READY_TO_MERGE | NEEDS_ROOT | BLOCKED
BRANCH: sonnet/scan
UPDATED: 2026-12-01 14:20
```

その下に §5 の完了報告の形式で書く。`READY_TO_MERGE` は「typecheck と build が通り、ブラウザで確認済み」のときだけにする。

## 3. 割り当て（PM が管理。変えるのは PM だけ）

2026-12-01 時点。luna系はすでに起動している3レーンを続ける。まだ手が付いていないレーンを sonnet系に渡す。

| レーン | タスク | 担当 | ブランチ | worktree | devサーバーのポート |
|---|---|---|---|---|---|
| records | T17・T18 | luna | （完了・マージ済み） | — | — |
| medication | T13 → T16 → T14 → T15 → T26 | luna | `agent/medication` | `~/.codex/worktrees/mira-med/…` | 5174 |
| consultation | T19 → T20 → T21 | luna | `agent/consultation` | `~/.codex/worktrees/mira-consult/…` | 5175 |
| vision | T22 | luna | `agent/vision` | `~/.codex/worktrees/mira-vision/…` | 5176 |
| scan | T23 → T24 | **sonnet** | `sonnet/scan` | Claude Code のworktree | 5177 |
| appointment | T25 → T80 | **sonnet** | `sonnet/appointment` | Claude Code のworktree | 5178 |
| home-polish | T81 → ホームのFigma差異つぶし | **sonnet** | `sonnet/home-polish` | Claude Code のworktree | 5179 |
| （root） | 統合・T90・T91 | luna（親） | `main` | リポジトリ本体 | 5173 |

- luna は、中身の無い `agent/scan` `agent/appointment` `agent/home-polish` のworktreeとブランチを片付け、そのサブエージェントを止める
  （`git worktree remove …` → `git branch -d …`。コミットが無いことを確認してから）。
- devサーバーは必ず自分のポートで起動する：`npm run dev -- --port <ポート> --strictPort`。
  localStorage はポートごとに別なので、他レーンのデモ状態とは混ざらない。
- レーンが終わって手が空いたら `<lane>.md` にそう書く。次の割り当ては PM が `pm.md` とこの表に書く。勝手に次のレーンを取らない。

## 4. 共通ファイルの変更が必要なとき

1. `<lane>.md` の `STATUS` を `NEEDS_ROOT` にし、「共通ファイルへの依頼」に具体的に書く：
   ファイル名、追加する型・アクション・セレクタの名前とシグネチャ（名前は `docs/data-schema.md` に合わせる）。
2. 待つ間は自分のレーンの中に仮の関数を置いて先へ進む（`// TODO(root): store に移す`）。止まらない。
3. root が `main` に入れ、`<lane>.reply.md` に入れたコミットを書く。
4. 実装エージェントは `git merge main` で取り込み、仮の関数を消す。

data-schema.md にあるアクション（`toggleDose`、`addVisionRecordFromScan`、`upsertAppointment`、`cancelAppointment`、`addNote`／`updateNote`／`deleteNote`、`toggleTodo`、`pushScreen`／`popScreen`）はそのまま使う。

### 画面の差し込み

App に画面をつなぐのは root。実装エージェントは次を export し、画面IDを報告に書くだけ：

- タブ画面：`export function MedicationPage()` など（props なし、ストアから読む）
- サブ画面：`export function ScanCameraScreen()` など。`pushScreen('<画面ID>')` で使うID（例：`scan-camera`、`scan-result`、`vision-history`、`appointment-edit`）を書く
- つながる前に確認したいときは、レーン内に `src/<レーンのフォルダ>/Preview.tsx` を作り、報告に「root に一時的に表示してほしい」と書く。`App.tsx` と `main.tsx` は自分で触らない

## 5. 各エージェントの作業手順

### 実装エージェント（luna系・sonnet系 共通）

1. AGENTS.md、`docs/luna-runbook.md`、このファイル、`docs/motion-spec.md`、`docs/data-schema.md` を読む。
2. §3 で自分の担当レーンを確認し、§2.2 のロックを取る。取れなければ止まって PM に知らせる。
3. 自分のworktreeで `git merge main` → `npm ci`。
4. runbook §6 の画面ごとのループで実装する（Figma確認 → 実装 → スクショ比較 → typecheck/build）。
5. 自分のレーンのブランチにこまめにコミットする（`T23: …` の形）。**pushしない。`main` をcheckoutしない。他のworktreeに入らない。**
6. 1タスクごとに `<lane>.md` を更新し、マージしてほしいときは `READY_TO_MERGE` にする。
7. root から `<lane>.reply.md` で直してほしい点が来たら直して、もう一度 `READY_TO_MERGE` にする。

完了報告（`<lane>.md` の2行目以降）：

```
タスクID:
変えたファイル:
追加した画面ID（pushScreen用）:
共通ファイルへの依頼: なし / あり（内容）
Figmaとの差異・推定した点（PF_REFなら参照Frame ID）:
データの矛盾:
仮枠にした素材（asset-requests への追加案）:
確認済み: typecheck / build / ブラウザで確認した操作
未確認・残課題:
```

### root（luna 親）

1. `.agent-handoff/*.md` を見て回り、`READY_TO_MERGE` のレーンを1つずつ処理する：
   `git merge --no-ff <branch>` → `npm run typecheck && npm run build` → ブラウザで該当画面と4タブ遷移 → push。
   ブランチは同じマシンにあるので、sonnet系の `sonnet/*` もそのままマージできる。
2. 衝突は共通ファイル側だけで起きるはず。root が直す。レーン内のファイルで直したい点があれば `<lane>.reply.md` に書いて返す（自分では直さない）。
3. 1回のpushは1〜2レーンまで。push後に公開URLを開き、壊れていないことを確認する。
4. マージ後に `docs/tasks.md` の状態・確認欄と作業ログ、figma-map／notes／asset-requests の転記を行い、そのレーンのロックを外す（タスクが残っているレーンは外さない）。
5. `NEEDS_ROOT` の依頼は最優先で処理する（待たせると止まるため）。

### PM（Claude Code / Opus 5.5）

- `.agent-handoff/` と `git log` を見て進み具合を確認し、ユーザーに報告する。
- 割り当ての変更は `pm.md` とこのファイルの §3 に書く。
- マージ後の公開URLで受け入れ確認し、指摘は `docs/tasks.md` に `【PMレビュー指摘】` として追加する。

## 6. してはいけないこと（全員）

- `main` へ直接コミット・push（root 以外）
- レーンのブランチを push
- 他人のworktreeに入る、他人のブランチを checkout／rebase／削除する
- `git stash`、`git reset --hard`、`git clean` をリポジトリ本体で実行する（root 以外）
- 依存パッケージの追加（必要なら §4 で依頼。T81 の `motion` だけは依頼すれば認める）
- ロック・連絡ファイルの、自分が書き手でないものを書き換える

## 7. レーン別メモ

### medication（luna・P0 の最重要連動）
- PF参照フレームと新Figma（18:4742 ほか）から作る。WAIT_FIGMA にしない。
- ホームのToDo／目薬タブのチェック → 当日リング → 月カレンダー → 年ヒートマップ → 残量 → ホームのToDo、が全部同じ `medicationLogs` から出ていること。
- 分割数は `timesPerDay`。未来日・過去未実施・当日を見た目で区別。残量には「目安」と書く。motion-spec D01〜D07。

### consultation（luna）
- 視力は AGENTS §9（0.80/0.70・1.2/1.2・―/―）。QR受付・予約は通信しない、「デモ」と分かる表示。
- 「現在の視力」カードから `vision-history` へ進む導線を置く。motion-spec C01〜C03。

### vision（luna）
- 右・左は別の線。未計測の年齢・将来は描かない。A〜D判定と数値を同じ軸に混ぜない。平均線は出典が無ければ「参考（デモデータ）」。motion-spec V01〜V03。

### scan（sonnet）
- 参照：旧PF 35436:71212（カメラ）／35436:71443（結果）。新Figmaに同じ画面があればそちらを優先（figma-map を確認）。
- 入口はヘッダーのスキャンアイコン（root が接続）。サンプル報告書の画像はPFの素材を使い、無ければラベル付きの仮枠。
- 「デモスキャン」と明示する。登録で `addVisionRecordFromScan`（id=`${profileId}_${examDate}_${source}`）＋ToDo追加。2回登録しても履歴が増えないことを確認する。
- 報告書に無い処方は読み取ったことにしない。motion-spec S01〜S04。

### appointment（sonnet）
- T25：予約の確認・変更。`upsertAppointment` で更新し、診察タブとホームの表示が変わること（診察タブは luna の consultation レーンが作るので、表示側はデータ連動だけ確認し、画面は触らない）。
- T80：M01（押下）・M03（サブ画面の出入り）・M04（シート）を `Pressable` / `Sheet` として作り、できたら早めに `READY_TO_MERGE` にする。他レーンはこれを待たない。マージ後の置き換えは root が各レーンに依頼する。

### home-polish（sonnet）
- T81：motion-spec H07 の2段階吸着（新Figma 1:5018 ⇔ 1:5281）。`motion` パッケージが必要なら §4 で依頼。
- 余ったらホームを Figma とスクショ比較して差異を潰す。

## 8. 全レーン完了後（root）

T90（AGENTS §16 の全項目チェック）→ T91（README）→ 公開URLで最終確認 → runbook §10 形式で報告。
不要になったworktree・ブランチ・`.agent-locks/` を片付ける。

## 9. main への書き込みロック（2026-12-01 追加：PM も統合する）

ユーザー指示で、PM（Claude Code）も30分ごとの定期確認で READY_TO_MERGE のレーンをマージする。
統合役が2人になるため、**リポジトリ本体（メインのチェックアウト）の git 操作**は次のロックを取ってから行う。

```bash
ROOT=/Users/kishihikaru/Desktop/Design/33_panasonic_creative-ws/04_vive-prototype
mkdir "$ROOT/.agent-locks/main" && echo "<誰> <何をするか> $(date '+%F %T')" > "$ROOT/.agent-locks/main/owner"
# merge → typecheck/build → push が終わったら
rm -rf "$ROOT/.agent-locks/main"
```

- 対象：メインのチェックアウトでの merge・commit・push・checkout・npm install。
- PM は、ロックが取れて、かつメインのチェックアウトに**未コミットの変更が無いとき**だけマージする。
  luna が作業途中（未コミットの変更あり）なら PM はマージせず、`pm.md` に「マージ待ち」と書いて次の回に回す。
- luna は、メインのチェックアウトで長い作業（未コミットのまま30分以上）をするときもこのロックを取ったままにしてよい。
  ただし、こまめにコミットしてロックを外す方が全体が早く進む。
- 30分以上前のロックが残っていて、メインのチェックアウトが clean なら、PM は `owner` を `pm.md` に記録したうえで外してよい。
- `package.json` / `package-lock.json` の衝突は、両方の依存を残して `npm install` で lock を作り直して解決する。

## 10. 仕様書

ユーザーから追加された仕様は `docs/specs/` に置く。タスクボードの該当行から参照する。

| タスク | 仕様 |
|---|---|
| T98 診察券カルーセル | `docs/specs/card-carousel.md` |
| T99 アイコン（assets/icon と svgr） | `docs/specs/icons.md` |
| T100 フォント（FOT-UD角ゴ_ラージ Pr6N） | `docs/specs/typography.md` |
