# 並行実装プラン（codex_luna＋サブエージェント）

作成：Claude Code（PM） / 2026-12-01
根拠：ユーザー指示「codexに複数エージェントを起動させて進める。数は上限まででよい」

luna は **統合役（root）** になり、下のレーンごとにサブエージェントを1体ずつ起動する。
起動できる上限が7体未満なら、表の上のレーンから起動し、残りは空いたエージェントに順番に渡す。

## 0. 起動前に root がやること（15分以内）

1. 作業中の T17/T18（`src/pages/records/*`、`src/App.tsx`、`docs/figma-shots/records*.png`）を
   ビルドが通る状態でコミットして `main` にpushする。未完成でも、壊れていなければコミットしてよい。
2. `git pull` してから各レーン用のworktreeを作る：
   `git worktree add ../mira-<lane> -b agent/<lane> main`
3. 各エージェントに「このファイル」「AGENTS.md」「docs/luna-runbook.md」「担当レーンの節」を読ませてから開始させる。

## 1. レーン一覧

| レーン | エージェント名 | タスク | 書いてよいファイル | 参照フレーム |
|---|---|---|---|---|
| records | `records` | T17・T18（作業中の続き） | `src/pages/records/**`、`src/components/charts/StackedBar*` | 新Figma 5:2739 / 5:1806 / 18:3751 / 5:2395 |
| med | `medication` | T13 → T16 → T14 → T15 → T26 | `src/pages/medication/**`、`src/components/calendar/**` | 新Figma 18:4742 / 18:6699、年ヒートマップ PF 35448:116743 |
| consult | `consultation` | T19 → T20 → T21 | `src/pages/consultation/**` | 新Figma 20:11289、PF 35443:93525 |
| vision | `vision` | T22 | `src/features/vision/**`、`src/components/charts/LineChart*` | 新Figma 20:9981 / 20:10406 |
| scan | `scan` | T23 → T24 | `src/features/scan/**` | 新Figma 20:14226 / 20:14251 |
| appoint | `appointment` | T25 → T80（共通の押下・遷移の動き） | `src/features/appointment/**`、`src/components/common/Sheet*`、`src/components/common/Pressable*` | PF 35443:93525 の予約カード |
| home | `home-polish` | T81（シート2段階ドラッグ）→ ホームの残課題 | `src/pages/home/**` | 新Figma 1:5018 / 1:5281 |
| （root） | luna | 統合・共通ファイル・T90・T91 | 下の「共通ファイル」すべて | — |

- 上限が足りないときの合体順：`appoint` を `consult` に、`home` を `records` に、`vision` を `scan` に寄せる。
- 1つのレーンが終わったら、そのエージェントは root から次の未着手タスクをもらう（新しく起動し直さなくてよい）。

## 2. 共通ファイル（root だけが変更する）

`src/store/**` `src/types/**` `src/data/seed.ts` `src/utils/**` `src/App.tsx`
`src/styles/tokens.css` `src/styles/motion.*` `src/components/navigation/**` `src/components/common/Header*`
`package.json` `package-lock.json` `vite.config.ts` `.github/**`
`docs/tasks.md` `docs/figma-map.md` `docs/implementation-notes.md` `docs/asset-requests.md`

サブエージェントが共通ファイルの変更を必要とするとき：

1. 自分のレーンのフォルダに `CHANGE_REQUEST.md` を作り、必要な型・アクション・セレクタを
   **data-schema.md の名前を使って** 具体的に書く（関数のシグネチャまで）。
2. root に伝え、root が `main` に入れる。サブエージェントは `git merge main` で取り込む。
3. 待つ間は、レーン内に仮の関数（`// TODO(root): store に移す`）を置いて先へ進む。止まらない。

data-schema.md に既にあるアクション（`toggleDose`、`addVisionRecordFromScan`、`upsertAppointment`、`addNote`／`updateNote`／`deleteNote` など）は
そのまま使う。名前が違うだけなら root に聞かず data-schema 側に合わせる。

docs への記録もサブエージェントは直接書かない。最終報告（下の §5）に書き、root が転記する。

## 3. 画面の差し込み

画面を App に繋ぐのは root。サブエージェントは各レーンで次をexportするだけ：

- タブ画面：`export function MedicationPage()` など（props無し、ストアから読む）
- サブ画面：`export function ScanCameraScreen()` など。`nav.stack` に積む画面ID（`'scan-camera'` など）を報告に書く
- 単体確認用に、レーン内で `?screen=<id>` を見て一時的に描画するのは可（`App.tsx` を触らず `main.tsx` も触らない方法が無ければ root に頼む）

## 4. マージの回し方（root）

- サブエージェントからの「完了」報告ごとに：`git merge --no-ff agent/<lane>` → `npm run typecheck && npm run build` → ブラウザで該当画面と4タブ遷移を確認 → push。
- 衝突したら共通ファイル側を root が直す。サブエージェントのレーン内ファイルは root が書き換えない（直してほしい点を返す）。
- 1回のpushに複数レーンを溜めすぎない（目安：1〜2レーンずつ）。公開URLが常に壊れていない状態を保つ。
- `docs/tasks.md` の状態と確認欄、作業ログ（runbook §10 形式）は root がマージのたびに更新する。

## 5. サブエージェントの完了報告（root に返す内容）

```
レーン / タスクID:
変えたファイル:
追加した画面ID（nav.stack用）:
CHANGE_REQUEST（共通ファイルへの依頼）: なし / あり（内容）
Figmaとの差異・推定した点（PF_REFの場合は参照Frame ID）:
データの矛盾:
仮枠にした素材（asset-requests 行の案）:
確認済み: typecheck / build / ブラウザで確認した操作
未確認・残課題:
```

## 6. レーン別メモ

### records
- 作業中のT17/T18を仕上げる。グラフ合計＝デバイス別合計（validator で確認）。17:42以降は値なし・「未経過」表示。
- motion-spec R01〜R04。

### medication（P0 の最重要連動）
- WAIT_FIGMA ではない。PF参照フレームから作る（AGENTS §4・ユーザー承認済み）。
- 新Figmaのプロトタイプを手動確認。月表示18:4742から「年」へ切り替えると、12か月のヒートマップに遷移する。独立したトップレベル年フレームは無いため、構造・挙動はこの確認、細部の見た目はPF年カレンダーを参照。
- 連動の確認手順：ホームのToDo／目薬タブのチェック → 当日リング → 月カレンダー → 年ヒートマップ → 残量 → ホームのToDo、が全部同じ `medicationLogs` から出ていること。
- ゆき＝1日3回（朝昼夜・薬名「目薬」は仮値）、あき＝ジクアスLX 3回。1回/日の分割表示も `timesPerDay` で出せるようにする（T26で切替確認）。
- 未来日・過去未実施・当日の3つを見た目で区別。残量には「目安」と書く。
- motion-spec D01〜D07。

### consultation
- 新Figma 20:11289 が正本（402×874）。視力の値は AGENTS §9（0.80/0.70・1.2/1.2・―/―）。Figmaの0.8/0.5等は使わない（notes 記録済み）。
- QR受付・予約は通信しない。「デモ」と分かる表示。
- 「現在の視力」カードのタップで `vision-history` へ進む導線を置く（遷移先は vision レーンの画面ID）。
- motion-spec C01〜C03。

### vision
- 新Figma 20:9981 / 20:10406（402×874）を参照する。将来年齢10・11歳の点は描かず、平均線は出典未確認のため参考用デモデータと明記する。
- 右・左を別の線。未計測の年齢は描かない、将来は描かない、A〜D判定と数値を同じ軸に混ぜない。平均線は出典が無ければ「参考（デモデータ）」と表記。
- motion-spec V01〜V03。

### scan
- 新Figma 20:14226 / 20:14251（402×874）を参照する。入口はヘッダーのスキャンアイコン（root が接続）。サンプル報告書の画像が `assets/` またはFigma書き出しに無ければ仮枠＋asset-requests 案。
- 「デモスキャン」と明示。登録で `addVisionRecordFromScan`（id=`${profileId}_${examDate}_${source}` で重複しない）＋ToDo追加。2回登録しても履歴が増えないことを確認。
- 報告書に無い処方は読み取ったことにしない。
- motion-spec S01〜S04。

### appointment
- T25：予約の確認・変更。変更は `appointments` を更新し、診察タブとホームの表示が変わること。
- T80：M01（押下）・M03（サブ画面の出入り）・M04（シート）を共通部品 `Pressable` / `Sheet` として作り、他レーンが使えるように早めに報告する。
  他レーンはこれを待たずに作り、マージ後に root が置き換える。

### home-polish
- T81：H07 の2段階吸着（1:5018 ⇔ 1:5281）。`motion` パッケージの追加が必要なら CHANGE_REQUEST で root に依頼（追加してよいのはこの1つだけ）。
- 余ったらホームの Figma との差異を潰す（スクショ比較して1px単位で）。

## 7. 全レーン完了後（root）

T90（AGENTS §16 の全項目チェック）→ T91（README）→ 公開URLで最終確認 → runbook §10 形式で報告。
worktree は `git worktree remove ../mira-<lane>` で片付ける。
