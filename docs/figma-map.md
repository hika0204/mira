# Figma マップ

正本：pana_vive-prototype（File Key `STTSMwmHfhNuZGFCThajV8`）
https://www.figma.com/design/STTSMwmHfhNuZGFCThajV8/pana_vive-prototype

更新方法：docs/luna-runbook.md §2。**毎セッション最初に同期し、最終同期日時を書き換える。**

## 最終同期

| 日時 | 実施者 | 内容 |
|---|---|---|
| 2026-12-01 05:51 JST | Codex | ページ `AGENTS`（0:1）を再取得。ホーム、ホーム展開状態、週表示の記録画面を確認 |

## ページとフレームの構成（今回の同期）

- ページ一覧：`AGENTS`（0:1）の1ページ。
- ページ直下：背景用フレーム `home`（1:4844、402×874）。
- `home` セクション（1:5539）：画面 `home`（1:5018、402×1421）、展開状態 `home_slideup`（1:5281、402×949）。
- `detail` セクション（1:5541）：`02_detail_day`（1:5542、402×1148）。
- `Components` セクション（1:3569）に `header`（1:3686）と `navigation`（1:3748）。
- 名前に `WIP` を含む画面フレームは見つからなかった。

## 状態の意味

- `READY`：実装してよい（名前に WIP を含まないトップレベルフレーム）
- `WIP`：名前に WIP を含む。実装しない
- `CHANGED`：実装後にFigma側が更新された可能性あり。スクショを取り直して差分を直す
- `DONE`：実装・比較済み
- `REMOVED`：Figmaから消えた

## 画面ID 一覧（コードの ScreenId と同じ文字列）

フレームが出てきたら「Frame ID」以降を埋める。Figmaの画面が下の一覧に無い場合は行を追加する。

| 画面ID | 画面 | タブ | Figmaページ | Frame ID | フレーム名 | 状態 | 参照日時 | タスク | 不明点 |
|---|---|---|---|---|---|---|---|---|---|
| home | ホーム | home | AGENTS | 1:5018 | home | READY | 2026-12-01 05:51 JST | T11,T12 | 展開状態は home-slideup として別行に記録 |
| home-slideup | ホーム（記録シート展開） | home | AGENTS | 1:5281 | home_slideup | READY | 2026-12-01 05:51 JST | T81 | ホームのボトムシート展開状態 |
| records | 記録（週表示） | records | AGENTS | 1:5542 | 02_detail_day | READY | 2026-12-01 05:51 JST | T17,T18 | フレーム名は day だが、画面の選択状態とコード名は週（detail_week） |
| records-device | デバイス別の詳細記録 | records | | | | | | T18 | Figmaに該当フレームなし（今回の同期） |
| medication | 目薬 | medication | | | | | | T13–T16 | Figmaに該当フレームなし（今回の同期） |
| medication-year | 目薬 年カレンダー | medication | | | | | | T15 | Figmaに該当フレームなし（今回の同期） |
| medication-settings | 点眼設定 | medication | | | | | | T26 | Figmaに該当フレームなし（今回の同期） |
| consultation | 診察 | consultation | | | | | | T19–T21 | Figmaに該当フレームなし（今回の同期） |
| consultation-notes | 聞きたいことの追加・編集 | consultation | | | | | | T21 | Figmaに該当フレームなし（今回の同期） |
| appointment | 診察予約・確認・変更 | consultation | | | | | | T25 | Figmaに該当フレームなし（今回の同期） |
| vision-history | 視力の推移 | consultation | | | | | | T22 | Figmaに該当フレームなし（今回の同期） |
| vision-detail | 検査結果の詳細 | consultation | | | | | | T22 | Figmaに該当フレームなし（今回の同期） |
| scan-camera | 受診報告書スキャン | consultation | | | | | | T23 | Figmaに該当フレームなし（今回の同期） |
| scan-result | 読み取り結果の確認 | consultation | | | | | | T24 | Figmaに該当フレームなし（今回の同期） |

タブの正式名称はFigmaに従う（上の「ホーム・記録・目薬・診察」は仮）。

## 共通コンポーネント

| 名前 | Figma Node ID | 実装ファイル | 備考 |
|---|---|---|---|
| header | 1:3686 | | ゆき／プロフィール切替、共通ヘッダー |
| navigation | 1:3748 | | 4タブ、幅276×高さ72 |

## アセット対応

| assets/ の元ファイル | 配置先 public/assets/... | 使用箇所 | Figma Node ID |
|---|---|---|---|
| | | | |

## 未移行の候補（旧ファイル 9AE2zyceyqWyfGdOfHOfKk）

旧ファイルにあって新ファイルに無い、必要そうな画面をここに書く。ユーザーが移行するまで実装しない。

| 旧Frame ID | 内容 | 必要な理由 |
|---|---|---|
| | | |

参考：旧ファイルのページ `Panasonic-CreativeWS`（33459:22）には iPhone 16 Pro（402×874）のフレームが約290枚あり、
旧版とスライド埋め込み用が混在している（2026-12-01 Claude Code 確認）。
