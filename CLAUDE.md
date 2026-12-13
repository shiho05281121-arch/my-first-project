# このプロジェクトの開発ルール（必ず守る）

利用者は開発の初心者です。説明はやさしい日本語でしてください。

## 絶対に守ること

1. **作業の前にイシューを用意する。** ファイルを変更する前に `gh issue list` で確認し、該当がなければ `gh issue create` で作る。小さな修正でも例外はない。
2. **ブランチ名は `種類/イシュー番号-英語の短い説明`。**
   - 種類：`feature`（機能追加）、`fix`（不具合の修正）、`docs`（文書のみ）、`chore`（設定などその他）
   - 説明は半角の小文字・数字・ハイフンのみ。例：`feature/12-add-task-api`
3. **ブランチは最新の `main` から作る。** 1イシュー = 1ブランチ = 1プルリクエスト。
4. **`main` に直接コミット・プッシュしない。** 強制プッシュ（`--force`）もしない。
5. **プルリクエストの本文に `Closes #番号` を書く。** 番号はブランチ名のイシュー番号と同じにする。
6. **マージは利用者の指示があるときだけ行う。** Claude は、利用者が「マージして」と指示したプルリクエストだけをマージする。指示がないのにマージしない。
   - `pr-check` の成功を確認してから `gh pr merge 番号 --merge --delete-branch` を使う。
   - `--admin` と `--auto` は使わない。API でのマージもしない。
   - マージ後は `main` を最新にし、イシューが閉じたことを確認して伝える。
   - 利用者が GitHub の画面でマージしてもよい。
7. **ルールの仕組みを回避・変更しない。** 対象は `.claude/settings.json`、`.claude/hooks/`、`.github/workflows/pr-check.yml`、GitHub の保護設定（ルールセット）。止められたら別の方法を試さず、利用者に伝える。変更が必要なときは、理由を説明して許可を得て、イシューとプルリクエストを通す。

## サーバーの起動（ポートは固定）

- バックエンドは **8080番**、画面は **5173番** で必ず起動する。
- 起動は `node tools/start-server.js backend` と `node tools/start-server.js frontend` を使う（手順は `.claude/skills/start-servers/SKILL.md`）。
- ポートが使われていたら、使っているプログラムを止めてから起動する。8080と5173については、利用者の許可を取り直さなくてよい。
- **別のポートで起動しない。** ポートの指定や設定も変えない。空けられないときは、利用者に伝える。

## 作業の流れ

```
git switch main
git pull
gh issue create                      # 既にイシューがあれば不要
git switch -c feature/12-add-task-api
（変更して、git add と git commit）
git push -u origin feature/12-add-task-api
gh pr create                         # 本文は .github/pull_request_template.md に沿う
```

その後、利用者がプルリクエストの内容を確認し、GitHub の画面でマージするか、Claude にマージを指示する。

## 書き方

- イシューは `.github/ISSUE_TEMPLATE/` の見出しに沿って書く。
- コミットメッセージ、イシュー、プルリクエストは日本語で書く。
