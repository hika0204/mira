# 仕様：アイコン（T99）

出典：ユーザー指示（2026-12-01）。

## 素材の置き場所

ユーザーが `assets/icon/` に SVG を置く（今後も追加される）。2026-12-01 時点：
`calendar-days.svg` `eye-drop.svg` `hospital.svg` `lamp-desk.svg` `scan-line.svg` `smartphone.svg` `tablet.svg`

- `assets/` は書き換えない。使うものを `src/assets/icons/`（svgr で読むもの）にコピーして使う。
- 置き場所・サイズ・色は Figma の該当レイヤーを見て決める（Figma MCP で寸法・色を取得）。
- 仮枠になっているアイコン（ホームの点眼・スキャンの ToDo など）は、この素材で置き換える。
- 新しい SVG が増えたら、毎回 `assets/icon/` を確認して取り込む。

## 実装ルール

Figma から取得した SVG は、できるだけ React コンポーネントとして使う。

- Vite では `vite-plugin-svgr` を使う（devDependency に追加してよい。ユーザー指定）。
  `import EyeDrop from '../assets/icons/eye-drop.svg?react'`
- 単色アイコンは fill または stroke を `currentColor` に変える。
- 選択状態に応じて色を動的に変える（ナビなど）。
- 複数色の SVG は、必要なパーツだけ色を変える。
- 元のグラデーションやエフェクトは維持する。
- SVG 内部のパーツ単位でアニメーションできるようにする（必要な箇所のみ。motion-spec に従う）。
- 元のパス形状は変えない。

## 進め方

1. 基盤（svgr の導入、`src/vite-env.d.ts` の型、`src/components/icons/` に共通の `Icon` ラッパー）を先に入れる。
2. 各画面での置き換えは、その画面を担当するレーンが行う（parallel-dev.md のファイル担当に従う）。
