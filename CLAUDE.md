# CLAUDE.md

このリポジトリの決まりは AGENTS.md にまとめてある。Claude Code も同じ決まりに従う。

@AGENTS.md

## Claude Code で実装する場合（Sonnet 5.5 など）

- 作業を始める前に docs/parallel-dev.md を最後まで読み、§3 で自分の担当レーンを確認し、§2.2 のロックを取る。
- 書いてよいのは自分のレーンのファイルだけ。`main` へのコミット・push はしない（統合は codex_luna）。
- 進み具合と完了報告は `.agent-handoff/<lane>.md` に書く。
- 手順の詳細は docs/luna-runbook.md（luna 向けに書かれているが、実装手順は共通）。
