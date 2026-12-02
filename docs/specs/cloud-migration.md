# 仕様：開発環境のクラウド移行（T110）

作成：PM（Claude Code / Opus 5.5） / 2026-12-02
実行：codex_luna
根拠：ユーザーの指示。「PC がずっと重い。GitHub を正本にして全部クラウドで動かしたい」。

## 1. 目的とゴール

- この PC で常に動いているもの（エージェント、作業フォルダ、開発サーバー、確認用ブラウザ）を無くす。
- **GitHub（`hika0204/mira`、`main`）を唯一の正本**にする。指示・報告・作業・確認・公開を、すべて GitHub 上で回す。

**完了の状態**
1. PM の指示は、PC 内のファイルではなく **GitHub Issue** で出る。
2. luna は **Codex のクラウド**で Issue を受け取り、ブランチを切って **PR** を出す。
3. PR ごとに **GitHub Actions** が typecheck・build・Playwright WebKit のスクショ確認を行う。
4. マージすると、今と同じ仕組みで GitHub Pages に公開される。
5. PM の30分ごとの確認は、**Claude のクラウドの定期実行**で行う。
6. PC の上には、リポジトリ本体のチェックアウト1つ以外、何も残らない。

## 2. 今の仕組みと移行先

| 役割 | 今（PC の上） | 移行先（クラウド） |
|---|---|---|
| 正本 | PC のチェックアウトの `main` を luna が push | GitHub の `main`。変更は PR 経由のみ |
| PM の指示 | `.agent-handoff/pm-orders.md`（git に入っていない） | GitHub Issue（ラベル `pm-order`） |
| luna の報告 | `.agent-handoff/pm-orders.ack.md` | Issue へのコメントと、PR へのリンク |
| 並行作業の分担 | `.agent-locks/` と PC の worktree | Issue ごとのブランチと PR（ロックは不要になる） |
| 実装 | PC の codex | Codex のクラウドのタスク |
| 画面の確認 | PC の Playwright | GitHub Actions の Playwright（WebKit・iPhone 相当） |
| 比較用のスクショ | `.agent-handoff/review-*/`（PC だけにある） | §6 のユーザー判断による |
| PM の定期確認 | この PC の Claude セッションの cron | Claude のクラウドの定期実行 |

## 3. 進め方（フェーズごと。各フェーズの終わりに Issue か ack で報告する）

### フェーズ0：PC を軽くする（この PC で、最初に1回だけ）

ユーザーの PC が重い直接の原因（PM が 2026-12-02 に調べた結果）：
- 使い終わった worktree が `~/.codex/worktrees`（20個・1.1GB）と `04_vive-prototype/.claude/worktrees`（14個・1.3GB）にある。
- vite の開発サーバーが3つ、Playwright の WebKit が2組、動いたままになっている。

手順：
1. 消す前に、各 worktree で `git status` と `git log main..HEAD` を確認する。未コミットの変更や、main に入っていない commit があれば、消さずに一覧にして ack に書く。
2. それ以外の worktree は `git worktree remove` で消し、最後に `git worktree prune` を実行する。マージ済みの `agent/*`・`sonnet/*`・`claude/*` ブランチは `git branch -d` で消す（`-D` は使わない）。
3. vite・`vite preview`・Playwright の残ったプロセスを止める。
4. メインのチェックアウトは消さない。`assets/`（ユーザーの素材）は触らない。
5. 消した worktree の数、空いた容量、止めたプロセスを報告する。

### フェーズ1：やり取りの記録を GitHub に移す

1. `.agent-handoff/pm-orders.md` と `pm-orders.ack.md` を `docs/handoff/` にコピーし、commit する（今後は読むだけの経緯の記録）。
   - ファイルの中にある `.agent-handoff/review-*` の画像は**コピーしない**（§6 の判断が出るまで）。
2. まだ終わっていない指示を、GitHub Issue に移す。2026-12-02 時点では次の2つ。
   - O-024 の BLOCKED：予約編集・QR受付・点眼設定の注意文（ユーザーの判断待ち）。
   - T100 フォントの公開確認：Adobe Fonts のドメイン登録待ち。
3. ラベルを作る：`pm-order`、`P0`、`P1`、`P2`、`status:doing`、`status:blocked`、`needs-user`。
4. Issue のテンプレート `.github/ISSUE_TEMPLATE/pm-order.md` を作る。項目：背景、やること、完了条件、Figma の Node ID、確認の方法。

### フェーズ2：PR ごとの自動確認（GitHub Actions）

1. `.github/workflows/ci.yml` を新しく作る。PR のたびに次を実行する。
   - `npm ci`、`npm run typecheck`、`npm run build`
   - Playwright の WebKit で 390×844・390×664・402×874 の主要画面（ホーム、ホームのシートを上げた状態、記録の日、目薬の月、診察）を撮る。撮ったスクショは artifact として保存する。
   - これまでの確認で数値で見ていた項目を、自動テストにする。
     - 一番下の余白（最後のカードの下端が、ナビの上端より16px以上、上にある）
     - セグメントの文字の上下の余白の差が1px以内
     - `elementFromPoint` で、画面の一番下がシートのパネルになっている
     - 4タブの遷移
2. 既存の `deploy.yml`（main への push で Pages に公開）は変えない。
3. `main` にブランチ保護をかけ、CI が通らないとマージできないようにする。これは GitHub の設定変更なので、**ユーザーの承認をもらってから行う**（§6）。

### フェーズ3：luna を Codex のクラウドへ

1. Codex のクラウドの環境設定に、このリポジトリを登録する。Node のバージョンは `package.json` か `.nvmrc` に合わせる。セットアップのコマンドは `npm ci && npx playwright install --with-deps webkit`。
2. AGENTS.md §20（指示の受け取り方）を、Issue を使う形に書き換える。
   - 指示は `pm-order` ラベルの Issue で出る。
   - 着手したら `status:doing` を付けてコメントする。終わったら PR を出し、Issue に PR のリンクを書く。
   - 判断できないときは `status:blocked` と `needs-user` を付ける。
   - 1つの Issue に1つのブランチ（`codex/o-番号-短い名前`）と1つの PR。
3. AGENTS.md §15 と `docs/parallel-dev.md` を書き換える。ロックと worktree の運用は廃止し、PR で分担する形にする。`.agent-locks/` の記述は消す。
4. **Figma MCP について**：Codex のクラウドから Figma MCP を使えるか確かめ、結果を報告する。
   - 使えない場合は、PM（Claude）が Figma MCP で値を測り、Issue と `docs/figma-styles.md` に数値で書く運用にする。この場合、luna は Figma を直接見ずに、書かれた数値で作業する。
5. マージの手順は §6 のユーザー判断に従う。

### フェーズ4：PM の定期確認をクラウドへ（この作業は PM 側で行う。luna は不要）

- Claude のクラウドの定期実行を、30分ごとに設定する。
  - 確認するもの：`pm-order` の Issue、PR、CI の結果
  - 書くもの：指示は新しい Issue、回答は Issue へのコメント
- この PC の Claude セッションの cron は止める。

### フェーズ5：試運転

1. PM が、小さな試しの Issue（O-030：README の誤字を1か所直す、など）を出す。
2. luna がクラウドで PR を出し、CI が通り、マージされ、Pages に公開されるところまでを1周確かめる。
3. 問題がなければ、`.agent-handoff/` を使うのをやめる（中身は消さず、ユーザーが確認してから片付ける）。

## 4. 守ること

- **リポジトリは Public。** Issue・PR・Actions の artifact は誰でも見られる。実在の個人情報、医療情報、他社の画像は載せない（AGENTS §17）。
- Figma のスクショ、ユーザーの iPhone のスクショ、PF の画像は、§6 の判断が出るまで Issue にも PR にも載せない。
- AGENTS.md の Figma 忠実度のルールは今までと同じ。
- GitHub の設定変更（ブランチ保護、権限、Pages の設定）は、ユーザーの承認なしに行わない。
- Codex・Claude のアカウントの連携や課金に関わる操作は、ユーザーが自分で行う。必要な手順だけを Issue に書く。

## 5. 完了条件

- フェーズ0〜3と5が終わり、試しの Issue が「Issue → PR → CI → マージ → 公開」まで1周した。
- PC の上に、エージェントのプロセス・開発サーバー・Playwright が常駐していない。
- worktree はメインのチェックアウトだけになっている（未マージの分は一覧にして報告済み）。
- AGENTS.md §15・§20 と `docs/parallel-dev.md` が新しい運用に書き換わっている。

## 6. ユーザーに決めてもらうこと（移行を始める前に）

1. **比較用のスクショをどこに置くか。** リポジトリが Public なので、Issue に貼ると公開される。
   - (a) 公開してよい
   - (b) 公開しない。PM が文章と数値で指示を書く
   - (c) 別に Private のリポジトリを作り、そこに置く
   
   PM のおすすめは (b)。(c) にする場合も、Codex のクラウドがその Private のリポジトリを読めるか、確認が必要になる。
2. **PR を誰がマージするか。**
   - (a) CI が通ったら luna が自分でマージする
   - (b) PM が確認のコメントを書いてから luna がマージする
   - (c) ユーザーがマージする
   
   PM のおすすめは (b)。
3. **`main` のブランチ保護（CI 必須）をかけてよいか。**
4. **アカウントの連携**（ユーザーが行う）：Codex のクラウドから `hika0204/mira` を使えるようにする連携と、Claude の GitHub 連携。
