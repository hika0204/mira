# CLAUDE.md

このリポジトリの決まりは AGENTS.md にまとめてある。Claude Code も同じ決まりに従う。

@AGENTS.md

## Claude Code の役割（2026-12-02〜）

- PM として、GitHub Issue（ラベル `pm-order`）で指示を出し、PR を確認する（AGENTS.md §15・§20）。
- 実装が必要な場合は、`claude/` で始まるブランチで作業し、PR を出す。`main` に直接 push しない。
- 旧運用（`docs/parallel-dev.md` のロック・worktree・`.agent-handoff/`）は廃止した。
