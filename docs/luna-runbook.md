# luna 実装手順書（Runbook）

対象：codex_luna（実装担当）
作成：Claude Code（PM） / 2026-12-01

この手順書を上から順に実行すれば完成まで進めるように書いてある。
迷ったら「やらない」を選び、docs/implementation-notes.md に書いて次へ進む。

---

## 0. 毎セッションの最初にやること（必ず）

1. `AGENTS.md` を読む（特に §3 Design Fidelity、§8 各画面の仕様、§9 デモデータ）。
2. この手順書・`docs/tasks.md`・`docs/motion-spec.md` を読み、`DOING` のタスクがあればそれを続ける。
   無ければ `TODO` の一番上を `DOING` にする。
3. Figmaを同期する（→ §2）。
4. `assets/` に新しいファイルが増えていないか確認する（→ §3）。
5. `git pull` してから作業を始める。

## 1. 守ること（短縮版）

- 正本は新Figma `STTSMwmHfhNuZGFCThajV8`。旧ファイルは見るだけ。
- Figmaに無い画面・文言・機能を作らない。Figmaと違うものを見つけたら実装側を直す。
- UIライブラリ（MUI、shadcn等）を入れない。依存は `react` `react-dom` `zustand` のみ。
  `motion` はアニメーションに本当に必要になった時だけ追加し、notesに理由を書く。
- ルーターは使わない。画面はストアの `nav` 状態で切り替える（§5.3）。
- 数値は必ずストア＋セレクタから出す。コンポーネントに数値を直書きしない。
- 画像が無ければ仮枠で進めて `docs/asset-requests.md` に追記。AI生成画像は禁止。
- 1タスク＝1コミット。`npm run build` が通らない状態でpushしない。
- 動作確認していないものを「確認済み」と書かない。
- 動き（アニメーション）はFigmaのプロトタイプを待たない。`docs/motion-spec.md` に従い、Figmaに定義が出てきたらそちらに合わせて直す。

## 2. Figma同期の手順

ユーザーはFigmaへ画面を移行しながら作業している。中身は毎回変わる前提で扱う。

1. `get_metadata`（nodeIdなし）でページ一覧を取る。
2. 各ページについて `get_metadata`（nodeId=ページID）でトップレベルフレームを取る。
3. `docs/figma-map.md` の表を更新する。
   - 新しいフレーム → 行を追加。状態は `READY`（名前に WIP を含むなら `WIP`）。
   - 既存フレーム → 参照日時を更新。前回から見た目が変わっていそうなら `CHANGED`。
   - 消えたフレーム → `REMOVED`。実装済みのコードは消さず、notesに記録。
4. 画面とフレームの対応（どのフレームがどの画面IDか）を決めて表に書く。
   判断できないものは「不明点」欄に書き、実装しない。
5. 実装に入るフレームは必ず `get_design_context` と `get_screenshot` の両方を取る。
   スクリーンショットは `docs/figma-shots/<画面ID>.png` に保存する（比較用）。

MCPが返すコードは参考。Tailwindやabsolute配置のまま貼らず、§5の構成に直す。
ただし値（色・px・角丸・余白・フォント）はそのまま使う。

**新Figmaに画面がまだ無い場合**：待たない。`docs/figma-map.md`「PF参照フレーム」の旧ファイルのフレームで
`get_design_context` と `get_screenshot` を取り（fileKey は `9AE2zyceyqWyfGdOfHOfKk`）、それを元に実装する。
- 表の状態欄は `PF_REF`、参照したFrame IDを書く。
- PFに描かれた数値・日付はそのまま使わず、`data-schema.md` のシードとセレクタの値を表示する。
- PFにも無い画面（候補欄が空）は、AGENTS.md §8 の仕様と同じタブのPF画面の部品・トークンを組み合わせて最小限で作り、
  notes の「Figmaとの差異」に「PFに無いため推定」と書く。
- 後で新Figmaに画面が追加されたら `CHANGED` にして新Figmaに合わせる。

## 3. アセットの扱い

- ユーザーは `assets/` に素材を置く。luna は `assets/` を読むだけ（移動・改名・削除しない）。
- 使う素材は `public/assets/<分類>/<kebab-case名>.<拡張子>` へコピーする。
  分類：`backgrounds` `characters` `icons` `logos` `profiles` `medications` `clinics` `documents`
  例：`assets/キャラ笑顔.png` → `public/assets/characters/eye-happy.png`
- 対応表を `docs/figma-map.md` の「アセット対応」に書く（元ファイル名 → 配置先 → 使用箇所）。
- 優先順位：①`assets/` にある ②Figma MCP の書き出しで取れる（SVG優先） ③無い → 依頼。
- 依頼は `docs/asset-requests.md` の表に1行追加（何が・どの画面で・FigmaのノードID・推奨形式）。
  仮枠は `<Placeholder label="eye-happy" w={120} h={120} />`（灰色の枠＋ラベル）で表示。
- コードからの参照は `` `${import.meta.env.BASE_URL}assets/...` `` を使う
  （Pagesの `/mira/` 配下でも壊れないように）。
- 1ファイル500KBを超える画像は WebP に変換してから置く。

## 4. 初期セットアップ（タスク T01〜T03）

### T01 リポジトリ作成

```bash
cd /Users/kishihikaru/Desktop/Design/33_panasonic_creative-ws/04_vive-prototype
git init -b main
git remote add origin https://github.com/hika0204/mira.git
```

`.gitignore` に以下を入れる：

```
node_modules
dist
.DS_Store
*.local
/”/
```

（`/”/` はフォルダ内に誤って作られた不要ディレクトリ。触らずに無視する）

### T02 Vite + React + TS

このフォルダは既に AGENTS.md と docs/ があるので、空フォルダ前提のテンプレートは使わず、
一時ディレクトリに作ってから必要なファイルだけ移す。

```bash
npm create vite@latest /tmp/mira-scaffold -- --template react-ts   # 「今すぐインストール/起動」を聞かれたら No
cp -n /tmp/mira-scaffold/{package.json,tsconfig*.json,vite.config.ts,index.html} .
cp -rn /tmp/mira-scaffold/src .
npm install
npm install zustand
```

`vite.config.ts`：

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/mira/',
  plugins: [react()],
})
```

`package.json` の scripts に `"typecheck": "tsc -b"` を追加（テンプレートのtsconfigは既に noEmit）。
`package.json` の `name` を `mira` に変更。
テンプレートのサンプル（App.css のカウンター、react.svg、vite.svg）は削除。

`index.html`：`lang="ja"`、`<title>mira</title>`、
`<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`。

### T03 GitHub Pages デプロイ

`.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

初回pushの後、GitHubのリポジトリ設定 → Pages → Source を「GitHub Actions」にする必要がある。
luna が `gh` で設定できない場合は、ユーザーにこの1操作を依頼する（notesとタスクに記録）。

```bash
gh api -X POST repos/hika0204/mira/pages -f build_type=workflow
```

確認：https://hika0204.github.io/mira/ が開き、コンソールエラーが無いこと。

## 5. アプリの骨組み（T04〜T06）

### 5.1 ディレクトリ

AGENTS.md §14 の構成に従う。迷ったら：

| 置くもの | 場所 |
|---|---|
| 型 | `src/types/index.ts`（docs/data-schema.md を写す） |
| デモデータ（初期値） | `src/data/seed.ts` |
| ストア | `src/store/useMiraStore.ts` |
| 計算・集計 | `src/store/selectors.ts` |
| 日付ユーティリティ | `src/utils/date.ts` |
| デザイントークン | `src/styles/tokens.css`（Figmaの変数・色を `--mira-*` で定義） |
| 画面 | `src/pages/<tab>/` と `src/features/<feature>/` |
| 共通部品 | `src/components/common/` |

CSSは CSS Modules（`*.module.css`）。グローバルは `tokens.css` と `reset.css` だけ。

### 5.2 アプリ枠（T04）

- Figma基準フレーム：iPhone 16 Pro **402×874**（新Figmaで違うサイズなら新Figmaに従い、ここを直す）。
- PC（幅 ≥ 600px）：402×874 の枠を画面中央に置く。背景は単色。角丸と影は控えめ。
  余計な説明文・端末モックは置かない（ポートフォリオ側で説明するため）。
  ただし左右の余白下部に小さく「デモデータ / リセット」ボタンを1つ置くのは可。
- スマホ（幅 < 600px）：枠なし、`100dvh` 全面。`env(safe-area-inset-*)` を上下に反映。
- 横スクロールを禁止（`overflow-x: hidden`）。スクロールは画面コンテンツ領域だけで起こす。
- 下部タブバーは固定。スクロール領域の下に重ならないよう padding を取る。

### 5.3 画面遷移（T05）

ルーターは使わない。ストアに以下を持つ。

```ts
nav: {
  tab: 'home' | 'records' | 'medication' | 'consultation'
  stack: ScreenId[]   // サブ画面のスタック。空ならタブのルート画面
}
```

- `pushScreen(id)` / `popScreen()` / `switchTab(tab)`（タブ切替時は stack を空に）。
- ScreenId は `docs/figma-map.md` の「画面ID」と同じ文字列を使う。
- 遷移アニメーションは Figma のプロトタイプ設定を優先。無ければ `docs/motion-spec.md` の M02・M03 に従う。
- `nav` は localStorage に保存しない（リロード時はホームから）。

### 5.4 ストアと保存（T06）

- Zustand + `persist`。キーは `mira-demo-v1`。`version: 1`。
- `docs/data-schema.md` の `MiraState` をそのまま実装。
- `resetDemo()` で `seed` に戻す。
- `demoDateTime` は固定値 `2026-10-29T17:42:00+09:00`。`new Date()` を画面表示・集計に使わない。
- 開発時のみ `src/utils/validateDemoData.ts` を起動時に実行し、§8 のデータ検証を
  `console.error` で知らせる。

## 6. 画面ごとの実装ループ（T10以降すべて）

1タスク＝1画面（または1つのまとまった部品）。以下を毎回同じ順で行う。

1. `docs/figma-map.md` で対象フレームを決める。新Figmaに `READY` があればそれ、無ければ「PF参照フレーム」（§2 の手順）。
2. `get_design_context` と `get_screenshot` を取得。screenshotを `docs/figma-shots/` に保存。
3. 必要なアセットを §3 の手順で用意（無ければ依頼して仮枠）。
4. 部品を `src/components/common/` から探す。あれば再利用、無ければ作る。
   同じ見た目の部品を2つ作らない。
5. 表示する値はすべてセレクタ経由。新しい集計が要るなら `selectors.ts` に足す。
5.5 `docs/motion-spec.md` でその画面のIDの動き（H01 など）を実装する。
6. `npm run dev` で 402×874 の表示を Figma のスクリーンショットと並べて比較。
   チェック：フォント／色／グラデーション／余白／サイズ／角丸／アイコン／重なり／スクロール。
7. 差が残ったら直す。直せない差は `docs/implementation-notes.md` の「Figmaとの差異」へ。
8. `npm run typecheck && npm run build` が通ることを確認。
9. `docs/tasks.md` の状態を `DONE` にし、確認した内容を「確認」欄に書く。
10. コミットしてpush。

コミットメッセージ：`T12: 目薬タブ 月カレンダーを実装` のように タスクID＋日本語の要約。

## 7. 画面別の注意点（AGENTS.md §8 の要約と判断基準）

### ホーム
- 割合 = 目にやさしい距離の時間 ÷ 計測できた時間（未計測・未経過は分母に入れない）。
  「視力」「健康度」「スコア」という言葉を使わない。
- キャラクター表情・メッセージ・ヒントカードの段階は `docs/motion-spec.md`「表情とメッセージの段階」（PF由来の6段階）に従う。
- やることリストは `todos` と点眼ログ・予約から導出する（チェックすると目薬タブにも反映）。

### 記録
- グラフ・デバイス別時間・比較・今日のログは全部 `distanceRecords` から計算する。
- 4状態（やさしい／近すぎ／未計測／未経過）を色で区別。未経過に値を入れない。
- アドバイス文言は Figma の文言を使う。原因を断定する文を足さない。

### 目薬（最重要インタラクション）
点眼チェック → 当日リング → 年ヒートマップ → 残量 → ホームのやることリスト
の5か所が **同じ `medicationLogs` から** 再計算されることを必ず確認する。
- リングの分割数 = そのプロフィールの `timesPerDay`（あき＝3、ゆき＝Figmaに従う）。
- 未来日（基準日より後）と、過去の未実施日は別の見た目。
- 残量は「目安」と表示。実測値のような書き方をしない。

### 診察
- 診察券・QR受付・予約は見た目と状態変化だけ。通信しない。
- 質問メモは追加・編集・削除可能。医師側の入力欄は作らない。

### 視力の推移
- 右目・左目を別々の線。未計測の年齢を補完しない。未来を描かない。
- 学校検診のA〜D判定と数値の視力を同じ軸に混ぜない。
- 平均線は出典が無ければ「参考（デモデータ）」と明記。

### スキャン
- 実カメラ・OCRはやらない（P2）。サンプル報告書画像＋読み取りアニメーション。
- 画面のどこかに「デモ用のサンプルを読み取っています」と分かる表記
  （Figmaに文言があればそれ、無ければ notes に記録のうえ最小限で追加）。
- 登録で `visionRecords` `appointments` `todos` を更新。
  同じ `profileId + examDate + source` は上書きし、重複させない。
- 報告書に無い処方情報を作らない。

## 8. 検証（各タスクの完了前に該当分、最後に全部）

機能：AGENTS.md §16 のチェックリストを `docs/tasks.md` の T90 にコピーして1つずつ確認。

データ：
- グラフの合計とデバイス別時間の合計が一致する
- 日付と曜日が一致する（2026-10-29は木、2026-10-27は火、2027-01-27は水）
- 基準日時より後に計測値・点眼記録が無い
- 点眼完了数がホーム・目薬タブ・ヒートマップで一致する
- ゆきとあきのデータが混ざらない（プロフィール切替で全画面が変わる）

ビルド：`npm run typecheck` / `npm run build` / ブラウザコンソールにエラー0 / 画像404が0。

スマホ確認：Chrome DevTools の iPhone サイズ＋可能なら実機Safari（公開URLで）。

## 9. 止まらないためのルール

| 状況 | やること |
|---|---|
| 新Figmaに画面が無い | PF参照フレームから推定して実装（§2）。待たない |
| 素材が無い | 仮枠＋`asset-requests.md` に追記、続行 |
| Figmaとデータが矛盾 | AGENTS.md §9 を正とし、notes の「データの矛盾」に記録 |
| 仕様が読み取れない | notes の「ユーザーへの質問」に書き、その部分だけ保留 |
| 1タスクに2時間以上 | 最小限の形で `DONE(仮)` にし、残りを新タスクとして末尾に追加 |
| ビルドが壊れた | 直るまで他タスクに進まない |

## 10. セッション終了時の報告

`docs/tasks.md` の末尾「作業ログ」に追記し、同じ内容を返答する。

```
## YYYY-MM-DD HH:MM
1. 実装した機能：
2. 動作確認済み：
3. 未実装：
4. Figmaとの差異：
5. 使用アセット：
6. データの矛盾：
7. 残っている問題：
8. 次にやるタスク：
9. ユーザーへの依頼（素材・Figma・Pages設定など）：
```
