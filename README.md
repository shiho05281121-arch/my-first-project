# my-first-project

## 導入編4の課題
講座の課題で作成したプロジェクトです。

## 使用技術
- 画面：React、Vite
- バックエンド：Java 21、Spring Boot 4
- データベース：PostgreSQL
- Git、GitHub

詳しくは [技術スタック](Docs/tech-stack.md) を参照してください。

## バックエンドの起動方法
`backend/` フォルダにあります。

### 必要なもの
- JDK 21（Eclipse Temurin）
- Docker Desktop（データベースのPostgreSQL 17をDockerで動かす）
- Gradleは入れなくてよい（`gradlew.bat` が自動で用意する）

### 準備（最初の1回だけ）
リポジトリの一番上のフォルダにある `.env.example` をコピーして `.env` という名前で保存し、`DB_PASSWORD=` の後ろを自分で決めたパスワード（半角英数字）に書き換えます。

`.env` は、Docker（`compose.yaml`）とバックエンドの両方が読みます。Gitには入れないので、パスワードがGitHubに送られることはありません。

### 起動
Docker Desktopを起動しておき、PowerShellで次を実行します。

```
docker compose up -d
cd backend
.\gradlew.bat bootRun
```

- `docker compose up -d`：データベースを起動します（リポジトリの一番上のフォルダで実行）。
- `.\gradlew.bat bootRun`：バックエンドを起動します。起動するときに、Flywayが `backend/src/main/resources/db/migration/` のSQLを使ってテーブルを作ります。

ログの最後に `Started TaskboardApplication` と出れば動いています（止めるときは Ctrl + C）。8080番はAPI専用なので、ブラウザで http://localhost:8080 を開くとエラーページ（404）が出ますが、正常です。画面は次の「画面の起動方法」で開きます。

### APIを試す

テストデータを入れます（データベースを起動し、一度バックエンドを起動してテーブルを作った後で、リポジトリの一番上のフォルダで実行）。

```
docker compose cp backend/db/testdata.sql db:/tmp/testdata.sql
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d taskboard -f /tmp/testdata.sql'
```

テストデータは `tasks` テーブルが空のときだけ入ります。何度実行しても、重複したり消えたりしません。

バックエンドを起動した状態で、ブラウザで次のURLを開くと、データがJSON形式で表示されます。

| URL | 内容 |
| --- | --- |
| http://localhost:8080/api/tasks | すべてのタスク（列の順、列の中の順番） |
| http://localhost:8080/api/tasks/番号 | 指定した番号（一覧の `id`）のタスク1件。ない番号は404 |

データベースを止めるときは、一番上のフォルダで `docker compose down` を実行します。保存したデータは消えずに残ります。

### テスト
```
.\gradlew.bat test
```
テストではサーバーを起動するので、先にデータベースを起動しておきます。

### うまく動かないとき
- `PKIX path building failed` と出る：ウイルス対策ソフト（Nortonなど）が通信を検査しているため、Javaが証明書を信用できていません。`C:\Users\（ユーザー名）\.gradle\gradle.properties` に `systemProp.javax.net.ssl.trustStoreType=Windows-ROOT` と書くと、Windowsの証明書を使うようになります。

## 画面の起動方法
`frontend/` フォルダにあります。今できるのは、タスクを3列のボードに表示するところまでです（追加、編集、削除、移動はまだできません）。

### 必要なもの
- Node.js（LTS版）

### 起動
先にバックエンドを起動しておきます。別のターミナルを開き、リポジトリの一番上のフォルダから次を実行します。

```
cd frontend
npm install
npm run dev
```

- `npm install`：使う部品をダウンロードします（最初の1回と、`package.json` が変わったときだけ）。
- `npm run dev`：画面を起動します（止めるときは Ctrl + C）。

ブラウザで http://localhost:5173 を開くとボード画面が表示されます。画面から `/api` への要求は、Viteがバックエンド（8080番）へ転送します。

赤い文字で「サーバーと通信できませんでした」と出るときは、データベースとバックエンドが起動しているか確認してください。

## 要件定義書のHTML版
Docs/ の要件定義書と関連文書を1ページにまとめた `Docs/requirements.html` は、次のコマンドで作り直せます（Node.jsが必要）。Markdownを直したら実行してください。

```
node tools/build-requirements-html.js
```

## 開発の進め方
`main` には直接プッシュできません。次の順番で進めます。

1. イシューを作る（やることを書く）
2. 最新の `main` から、`種類/イシュー番号-説明` という名前のブランチを作る（例：`feature/12-add-task-api`）
3. 変更をコミットしてプッシュする
4. 本文に `Closes #番号` を書いたプルリクエストを作る
5. 内容と自動チェックの結果を確認して、GitHubの画面でマージする（または Claude Code に「マージして」と指示する）

詳しいルールは [CLAUDE.md](CLAUDE.md) にあります。

## 作者
近藤 志保

