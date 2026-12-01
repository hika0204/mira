# 修正指示 第4弾（T105）：Figma の見た目の設定を正確に写す

作成：PM（Claude Code） / 2026-12-02
根拠：ユーザーの指摘。「ナビゲーションが白飛びしている。ボタンの枠が不透明度100%に見える。ほかのボタンやタブでも Figma と大きくずれている箇所がいくつもある。**大事なのは Figma の設定をよく見ること**」。

比較画像は `.agent-handoff/review-round4/`（git に入れない）。
- `01-home-ios-nav-whiteout.webp`：iPhone Safari のホーム。下部ナビが真っ白になっている。
- `02-figma-navigation-1-3748.webp`：Figma のナビのコンポーネントと、その設定パネル。
- `03-figma-icon-btn.webp`：Figma の丸ボタン `icon-btn` と、その設定パネル（Glass を含む）。

Figma：https://www.figma.com/design/STTSMwmHfhNuZGFCThajV8/mira_prototype?node-id=1-3748
（ファイル名が `mira_prototype` に変わっているが、file key は同じ）

---

## 進め方（今回は「測ってから写す」を徹底する）

目で見て近づけるのはやめる。Figma の設定値をそのまま数値で写す。

1. **Figma の値を表にする。** 全画面（ホーム・ホーム展開・記録 日/週/月/年・目薬 月/年・診察・視力の推移・予約・スキャン）について、`get_design_context` と `get_metadata` で次を取り出す。新しいファイル `docs/figma-styles.md` に表としてまとめる。
   - 対象：ボタン、カード、バッジ、ナビ、セグメント、シート、入力欄など、塗り・縁・効果のある部品すべて（同じコンポーネントは1行にまとめてよい）。
   - 取り出す値：
     - Fill：hex、不透明度%、グラデーションなら角度と各ストップ
     - Stroke：hex、不透明度%、位置（Inside / Center / Outside）、太さ
     - 角丸：4隅それぞれと、**スムーズコーナー（Corner smoothing）の%**
     - 不透明度（レイヤー全体）
     - Effects：Glass（Light の角度と強さ、Refraction、Depth、Dispersion、Frost、Splay）、Drop shadow / Inner shadow（X、Y、Blur、Spread、色、不透明度）、Background blur
     - Auto layout：幅、高さ、gap、padding、Clip content
2. **実装の値も同じ表にする。** ブラウザで、同じ部品の computed style（`background-color`、`border`、`border-radius`、`box-shadow`、`backdrop-filter`、`opacity`、幅、高さ、gap）を取るスクリプトを流す。結果を表の隣の列に書く。
3. **差がある行をすべて直す。** 直したら表の「一致」列に ✓ を付ける。直せない値（Glass の屈折など）は、代わりに使った表現を書く。
4. iPhone Safari 相当（Playwright の WebKit、390×844）と PC Chrome の両方で、スクショを Figma と並べて確認する。

---

## 確定している Figma の値（スクショから読み取ったもの。これと違えば Figma MCP の値を正とする）

### ナビ `navigation`（`1:3748`、画像 02）

| 部品 | 値 |
|---|---|
| 外側のピル | 276×72、Auto layout 横並び、gap 4、padding 0、**Clip content オン**、角丸 999 |
| ピルの Fill | `#010035` **10%** |
| ピルの Stroke | `#FFFFFF` **25%**、Inside、1px |
| ピルの Effects | Glass（値は Figma で取る） |
| 選択中の丸 | `#FFFFFF` 100%、アイコンの色は `#7565FB` 100% |
| 選択していない丸 | `#010035` **25%**（Selection colors より。どの層の値かは Figma で確認）、アイコンは白 |

**白飛びの原因と直し方**
- iPhone Safari では、ピル全体が白い面になっていて、選択していない丸も見えない（画像 01）。PC では出ない。
- Safari 向けの代わりの表現で、白の塗りやハイライトを重ねすぎている可能性が高い。もしくは `glisse` の Safari 用の分岐で、白い面が描かれている。
- 直し方：Safari でも塗りは Figma の値（ピルは `#010035` 10%、選択していない丸は `#010035` 25%）だけにする。白は「縁の 25%」と「Light のハイライト（細い縁の光）」だけに抑える。背景は `backdrop-filter: blur()` でぼかす（Frost の量に合わせる）。
- 確認：WebKit で、ピルの面が「紫の背景が透けて見える暗めのガラス」になること。選択していない丸が、背景より少し暗い丸として見分けられること。

### 丸ボタン `icon-btn`（画像 03）

ヘッダーのスキャン、プロフィール切替の `<` `>`、診察の設定とスキャンなど、すべての丸ボタンに当てる。

| 項目 | 値 |
|---|---|
| 大きさ | 48×48、Auto layout、padding 0、gap 0、**Clip content オフ** |
| 角丸 | 32（＝完全な円） |
| Fill | `#FFFFFF` **25%** |
| Stroke | `#FFFFFF` **25%**、Inside、1px ← **今の実装は 100% に見える。25% にする** |
| Glass | Light **-45°・100%**、Refraction 80、Depth 20、Dispersion 50、Frost 15、Splay 0 |

- Light -45° の見た目：Figma では、縁の左上と右下に白い光が細く入る（画像 03 の、丸の右下の明るい縁）。縁そのものは 25% で、その上に Light の光が乗っている。**縁全体を白 100% にしない。**
- `docs/specs/fix-round3.md` S0 の `glass-default` プリセットは、この値で上書きする。塗り白 25%、縁白 25% にする（S0 には縁白 100% と書いたが、それは誤り）。

---

## 角丸のスムーズコーナー（Corner smoothing）

- Figma の部品に Corner smoothing（iOS のような、なめらかな角）が設定されていたら、その % を表に書く。
- 実装の方法：
  - 対応しているブラウザでは、CSS の `corner-shape: squircle`（または `superellipse()`）を使う。
  - 対応していないブラウザ（Safari など）では、通常の `border-radius` のままにする。
  - SVG のマスクで再現するのは、見た目の差が大きい部品（カード・シート）だけにする。
- 使った方法は notes に書く。

## ほかの部品の精査（ユーザーの指摘：「他のボタン、他のタブでも Figma と大きくずれている箇所がいくつもある」）

上の「進め方」の表で、全画面を総当たりする。少なくとも次は必ず表に入れる。
- ホーム：％バッジ、記録シート、ToDo の丸チェック、デバイス別のバー
- 記録：日/週/月/年のセグメント、グラフの棒、凡例、アドバイスの吹き出し
- 目薬：月/年の切替、日付リング、点眼の行、使用中の目薬のカード、オンライン診療ボタン
- 診察：診察券（glass-card）、QR のボタン、予約のカード、「予約の変更」ボタン、視力の表、聞きたいことのカード
- 共通：ナビ、丸ボタン、シートの角とハンドル

## 完了条件

- `docs/figma-styles.md` に全部品の Figma の値と実装の値が並び、「一致」がすべて ✓、または代わりの表現が書かれていること。
- iPhone Safari 相当と PC Chrome のスクショで、ナビの白飛びが無く、丸ボタンの縁が 25% に見えること。
- typecheck と build が通り、push のあと公開 URL を iPhone 相当で確認していること。
- 結果を tasks.md の T105 に書く。
