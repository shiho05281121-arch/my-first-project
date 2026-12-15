# タスク管理アプリ

## 使用技術

- 画面：React、TypeScript、Vite
- バックエンド：Java 21、Spring Boot 4
- データベース：PostgreSQL
- Git、GitHub

詳しくは [技術スタック](Docs/tech-stack.md) を参照してください。

## フォルダ構成

| フォルダ | 内容 |
| --- | --- |
| `frontend/` | 画面（React） |
| `backend/` | バックエンド（Spring Boot） |
| `Docs/` | 要件定義書と関連文書 |
| `tools/` | サーバーの起動や、文書の変換に使うプログラム |
| `prototype/` | 画面の試作 |
| `legacy/` | Reactにする前の、ブラウザに保存する版の画面（`legacy/index.html` をブラウザで開くと使える） |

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

ログの最後に `Started TaskboardApplication` と出れば動いています（止めるときは Ctrl + C）。8080番はAPI専用なので、ブラウザで http://localhost:8080 を開くと404のエラーが出ますが、正常です。画面は次の「画面の起動方法」で開きます。

決まったポート（8080番と5173番）でまとめて起動したいときは、リポジトリの一番上のフォルダで `node tools/start-server.js backend` と `node tools/start-server.js frontend` を実行します（使われているポートがあれば、止めてから起動します）。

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

タスクの登録は `POST /api/tasks` で、画面の「追加」ボタンが使っています。次の内容をJSONで送ります。

```json
{ "content": "牛乳を買う", "dueDate": "2026-12-20", "priority": "HIGH", "status": "TODO" }
```

| 項目 | 内容 |
| --- | --- |
| `content` | 内容（必須、200文字まで） |
| `dueDate` | 期限（省略できる） |
| `priority` | `HIGH`（高）、`MEDIUM`（中）、`LOW`（低）。省略すると `MEDIUM` |
| `status` | 列（必須）。`TODO`（やること）、`IN_PROGRESS`（作業中）、`DONE`（完了） |

成功すると201と登録したタスクが返り、内容に問題があると400になって保存されません。値は決められた型で送ります（たとえば、`status` や `priority` を数字にしたり、`dueDate` を日時の形にしたりすると400になります）。

編集、削除、移動、並び替えには次のAPIを使います。ない番号を指定すると404、内容に問題があると400になります。

| APIの呼び方 | 内容 |
| --- | --- |
| `PUT /api/tasks/番号` | 編集する。`{ "content": "牛乳を買う", "dueDate": null, "priority": "LOW" }`（`dueDate` が `null` なら期限を消す） |
| `DELETE /api/tasks/番号` | タスクを削除する（成功は204） |
| `PUT /api/tasks/番号/position` | 移動する。`{ "status": "DONE", "position": 0 }`（`position` は上から数えた位置で、一番上が0） |
| `POST /api/tasks/sort` | 列を並び替える。`{ "status": "TODO", "by": "PRIORITY" }`（期限順は `DUE_DATE`） |

データベースを止めるときは、一番上のフォルダで `docker compose down` を実行します。保存したデータは消えずに残ります。

### テスト

```
.\gradlew.bat build
```

コンパイラの警告と Error Prone（バグの元を見つける道具）の確認、自動テストをまとめて実行します。テストだけなら `.\gradlew.bat test` です。

テストは、テスト専用のデータベース（PostgreSQL）を Docker で自動的に起動して行います（Testcontainers）。Docker Desktop を起動しておけば、`docker compose up` は不要で、ふだんのデータには触れません。

### うまく動かないとき

- `PKIX path building failed` と出る：ウイルス対策ソフト（Nortonなど）が通信を検査しているため、Javaが証明書を信用できていません。`C:\Users\（ユーザー名）\.gradle\gradle.properties` に `systemProp.javax.net.ssl.trustStoreType=Windows-ROOT` と書くと、Windowsの証明書を使うようになります。

## 画面の起動方法

`frontend/` フォルダにあります。今できるのは、タスクを3列のボードに表示することと、追加、編集、削除、移動、並び替えです。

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

### テスト

`frontend/` フォルダで次を実行します。サーバーを起動していなくても実行できます。

```
npm test
npm run lint
```

- `npm test`：自動テストを実行します。
- `npm run lint`：Oxlint で、間違いの元になる書き方がないか確認します。

### タスクの追加

追加したい列の下にある欄に内容を入力し、必要なら期限と優先度（選ばなければ「中」）を選んで、「追加」ボタンかEnterキーを押します。カードは列の一番下に増えます。内容は200文字までで、空白だけの場合は追加されません。

### タスクの編集

カードの「編集」を押すと、内容、期限、優先度を直せます。「保存」ボタンかEnterキーで確定し、「キャンセル」で元に戻します。内容が空の場合は保存されません。期限を空にして保存すると、期限が消えます。

### タスクの移動、並び替え、削除

- **移動：** カードをマウスでつかんで、別の列や、同じ列の好きな位置に置きます。
- **並び替え：** 列の上にある「優先度順」「期限順」ボタンを押すと、その列だけが並び替わります。
- **削除：** カードの「×」を押し、確認で「OK」を選びます。削除したタスクは元に戻せません。

赤い文字で「エラーが出たので再度読み込んでください」や「タスクを保存できませんでした」などと出るときは、データベースとバックエンドが起動しているか確認してから、画面を更新してください。

## 要件定義書のHTML版

Docs/ の要件定義書と関連文書を1ページにまとめた `Docs/requirements.html` は、次のコマンドで作り直せます（Node.jsが必要）。Markdownを直したら実行してください。

```
node tools/build-requirements-html.js
```

## 自動チェック

プルリクエストを作ると、GitHub Actions が次を自動で実行します。

| 名前 | 内容 |
| --- | --- |
| `pr-check` | ブランチ名、イシュー番号、`Closes #番号` の確認 |
| `ci` | 画面の lint、テスト、ビルドと、バックエンドのビルド、テスト |

## 品質レビュー

品質チェックの観点（バックエンド、画面、テスト、文書と実装の一致、CI、版）は、Claude Code のスキル `quality-review`（`.claude/skills/quality-review/SKILL.md`）にまとめています。「品質チェックして」と頼むと、この観点で確認します。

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

