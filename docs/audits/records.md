# O-035 記録画面 Figma 数値監査

取得日：2026-12-03（JST）

Figma 正本：`STTSMwmHfhNuZGFCThajV8`

対象フレーム：日 `5:1806`、日・シート展開 `5:2395`、週 `5:2739`、週・シート展開 `18:3751`。4フレームの `get_design_context` と `get_screenshot` を取得し、以下の主なレイヤーを照合した。

Figma は 402×874px でステータスバー62pxを含む。実装ではステータスバーを表示しないため、画面上部の比較位置は Figma 座標から62pxを引いた値とする。実装の計測値は Chromium の `getComputedStyle` / `getBoundingClientRect` で、402×874 と390×844を計測した。ローカル WebKit は Playwright の配布先が `403 Domain forbidden` を返し取得できなかったため、WebKit の値は未計測。CI の `check` が WebKit を実行する。

## 変更対象ファイル

- `src/pages/records/RecordsChart.module.css`
- `src/pages/records/RecordsChart.tsx`
- `src/pages/records/RecordsOverview.module.css`
- `src/pages/records/RecordsOverview.tsx`
- `src/pages/records/RecordsPage.module.css`
- `docs/audits/records.md`

上記以外のファイルは変更していない。

## 数値・スタイル比較

| Figma Node ID | 項目 | Figma の値 | 実装の値 | 差・対応 |
|---|---|---|---|---|
| `5:1806`, `5:2395`, `5:2739`, `18:3751` | 画面フレーム | 各402×874px | ビューポート402×874 / 390×844px。390px時の横幅は358px | 画面枠は一致。ステータスバーを除いた位置で比較 |
| `20:12393` | プロフィール切替行 | 画面x16 / y78、370×48px。名前20px/Medium。左右ボタン48×48px、白25%塗り・白25% stroke | 402px: 行 `[16,16,370,48]`、名前20px/500。390px: 行幅358px、名前20px/500。ボタン48×48px | ステータスバー差62pxを除き一致。Glass背景・strokeを修正 |
| `5:2071`, `5:3075` | Overview | 横16px、上32px、gap32px | 横16px、上32px。Overview の親配置で反映 | 一致 |
| `5:2073`, `5:3077` | Metric Header | 370×57px、ラベル14px/opacity75%、数値48px、%32px、比較16px | 402px: `[16,112,370,57]`; 390px: `[16,112,358,57]`。フォント指定は日本語500 / 英数字600 | ボックス寸法一致。フォント実幅は Adobe Fonts 停止中のため対象外 |
| `5:2079`, `5:3083` | 目の表情 | 各48×48px、白い円、白の2.625px drop-shadow。日：閉じ目18×10.573px。週：ウィンク＋開き目 | 同寸法・影。既存 `eye-expression-90-80.svg` と `eye-character-level3.svg` を使用 | Figma 表情・サイズに合わせて修正 |
| `5:2080`, `5:3084` | 期間 Selector | 370×40px、padding4px、各segment90.5×32px、角20px、白25% | 402px: `[16,186,370,40]`; 390px: `[16,186,358,40]`。padding4px、角20px、セグメント幅は各87.5px（390px時） | ガラスのグラデーションと影を除き、白25%の面に修正。位置差1px以内 |
| `5:2090`, `18:3581` | Chart | 370×240px。日・週の Data Bars は高さ149px | Plot 402px: `[48,275,338,149]`; 390px: `[48,275,326,149]` | プロット寸法一致、画面上の位置はFigma比較座標との差1px以内 |
| `5:2109`, `18:3600` | 日・週 Data Bars | 日：横padding12px、棒幅約13.67px、gap4px。週：横padding10px、gap24px | 日padding12px / gap4px。週padding10px / gapは402px時23.7px。棒の高さはストアの記録から算出 | レイアウトを修正。データに由来する棒高・出現時刻はデモ記録のまま |
| `5:2166`, `18:3742` | 時間 / 曜日ラベル | Inter 13px、行13px、日表示の字間−0.39px。日表示は左padding30px | 13px / line-height13px。日表示の字間−0.39px。行の外枠は14px | 1px以内。英字の字幅はフォント待ち |
| `5:2171`, `18:3662` | グラフ凡例 | 横370px、高さ13px。8×8pxのマーカー、項目間16px。3項目 | 402px: `[16,470,370,13]`; 390px: `[16,470,358,13]`。マーカー8px、gap16px、13px/500 | 文字サイズと間隔を修正。Figmaに合わせ3項目にし、「未経過」はグラフの accessible label で保持 |
| `5:2181`, `5:3150` | Insight | 横370px、ヘッダー40px、メッセージ角32px、本文12px。高さ68px（日）/70px（週） | 402px: x16 / y513。本文行高12px（日）/14px（週）、全体高68px /70px | 本文行高を分けて寸法一致。データに応じた助言文は既存ストア規則を維持 |
| `5:2211` | 折りたたみ Details | Figma画面上のtop691px、背景白80%、blur15px、角32px | 402×874 / 390×844 のアプリ座標 top629px。背景白80%、blur15px、角32px | 62pxのステータスバー差を引いたtop629pxで一致。高さはステータスバーのない実装画面分だけ増える |
| `5:2522`, `18:3889` | 展開 Details | 日 top100px / 週 top102px、背景白80%、blur15px、角32px | 日 top38px / 週 top40px、背景白80%、blur15px、角32px | Figmaの62pxを除いた座標と一致 |
| `5:2219`, `18:3896` | Device List | 370×263px、白、角24px | 展開時402px: `[16,102,370,263]`（日） / `[16,104,370,263]`（週）。390px時は幅358px | 高さ・角丸を修正。各行はプロフィールごとのデモ記録から表示 |
| `5:2272`, `18:3953` | デバイス利用タイムライン | 370×164px | 展開時に同じカード構成とデバイス順で描画 | 既存データ連動を維持。位置・アイコン等の共通差は下記参照 |
| `5:2314`, `18:3995` | 今日のログ | 370px幅、日付ログ一覧 | 展開時に既存ログを表示 | 表示内容を維持。ログデータを含む状態管理は担当外 |

## データ値とレイアウト上の例外

- Figmaの日表示サンプルは74% / +4.5%、週表示は72% / +3.2%。実装は共通ストアから計算し、日74% / +4.4%、週73% / +4.2%になる。Issue指定と AGENTS.md §9 に従い、デモ記録をFigmaのサンプル値へ差し替えていない。棒の出現時刻・積み上げ値にも同様のデモデータ差がある。
- 未来時間の枠線は日・週では描かない。Figma画面に合わせた表示で、各棒の `aria-label` は「未経過」を引き続き区別する。
- 画面高さ800px未満では、折りたたみシートを O-031 の protected-bottom stop に置きつつ、少なくとも53pxを画面内に残す。WebKitではチャートラベルの文字メトリクス差により、390×664pxの最下部左側 `(56,654)` で hit-test が記録画面側に残ったため、シートの上端を最大でも `innerHeight - 53px` に制限した。修正後のWebKit結果はPR CIで確認する。800px以上ではFigmaのtopを使う。
- 底部ナビゲーション、共通 Glass / sheet drag helper 等は許可ファイル外のため変更していない。共通表示との差はPM向けに別管理。

## スクリーンショット

Figma画像は取得時の画面を示す既存スナップショット。PR本文に実装スクリーンショットをアップロードするAPIはGitHubコネクタに無いため、実装PNGはリポジトリに追加していない（Issueの書換え許可範囲を維持）。402×874 のローカルChromium画像は `/tmp/o035-final-captures/` に保存し、PR本文にFigma画像とActions `e2e-screenshots` artifactへのリンクを並べる。

| 状態 | Figma 402×874 | 実装 402×874 |
|---|---|---|
| 日 | ![Figma 日](../figma-shots/records-day.png) | CI後にPR本文へartifact linkを追記 |
| 日・展開 | ![Figma 日・展開](../figma-shots/records-day-expanded.png) | CI後にPR本文へartifact linkを追記 |
| 週 | ![Figma 週](../figma-shots/records.png) | CI後にPR本文へartifact linkを追記 |
| 週・展開 | ![Figma 週・展開](../figma-shots/records-week-expanded.png) | CI後にPR本文へartifact linkを追記 |
