# タスク管理アプリ

タスクを「やること」「作業中」「完了」の3列に分けて、進み具合をひと目で分かるようにする、Trello風のWebアプリです。スクールの講座「導入編4」の課題で作成しています。

## 目的
実際の業務で使うことは想定せず、学習を主な目的にしています。

- システム開発の流れ（要件定義から実装まで）を、小さなアプリで一通り経験する
- 画面はReact、バックエンドはJavaとSpring Bootを使って、動くWebアプリを作る
- Gitで変更を記録し、GitHubで管理する

利用者は1人で、ログインはありません。自分のパソコンの中だけで動かし、外部には公開しない前提です。

## できること（作る予定の機能）

| ID | 機能 | 今の状況 |
| --- | --- | --- |
| F-01 | 3列のボードを表示する | できる |
| F-02 | タスクを追加する | これから |
| F-03 | タスクを削除する（削除の前に確認する） | これから |
| F-04 | カードをドラッグして別の列へ移す | これから |
| F-05 | カードをドラッグして並び替える | これから |
| F-06 | データをサーバーに保存し、次に開いたときも表示する | 一部（保存してあるタスクの表示まで） |
| F-07 | タスクの内容と期限を編集する | これから |
| F-08 | 期限を設定し、過ぎたら赤い太字にする | 一部（表示まで） |
| F-09 | 優先度（高・中・低）を付ける | 一部（表示まで） |
| F-10 | ボタンで優先度順・期限順に並べる | これから |

バックエンドの機能（B-01〜B-07）は、タスク一覧の提供（B-01）とデータベースへの保存の土台（B-06）ができています。登録、更新、削除、移動、入力の確認（B-02〜B-05、B-07）はこれからです。詳しくは [機能一覧](Docs/feature-list.md) を参照してください。

## 仕組み

```mermaid
flowchart LR
    S["画面<br/>React + Vite<br/>localhost:5173"]
    B["バックエンド<br/>Java + Spring Boot<br/>localhost:8080"]
    D[("データベース<br/>PostgreSQL<br/>Docker")]

    S -->|"/api への要求"| B
    B -->|"JSON"| S
    B <--> D
```

## 使用技術

| 分類 | 技術 |
| --- | --- |
| 画面 | React 19.3.1、JavaScript、Vite 8.4.2 |
| バックエンド | Java 21、Spring Boot 4.0.10、Spring Data JPA 4.0.9、Flyway 11.14.1 |
| パッケージ管理 | npm 11.21.3（Node.js 26.15.0） |
| ビルドツール | 画面：Vite 8.4.2、バックエンド：Gradle 9.9.3 |
| データベース | PostgreSQL 17.12（Dockerで動かす） |
| テスト | JUnit 6.0.3、Spring Boot Test（MockMvc） |
| 管理 | Git、GitHub、GitHub Actions |

そのほかのバージョンと選んだ理由は [技術スタック](Docs/tech-stack.md) を参照してください。

## ドキュメント

| 文書 | 内容 |
| --- | --- |
| [要件定義書](Docs/requirements.md) | 背景と目的、範囲、今後の追加候補。まずはここから |
| [機能一覧](Docs/feature-list.md) | 画面とバックエンドの機能 |
| [ユースケース](Docs/use-cases.md) | 利用者の操作の手順 |
| [画面仕様書](Docs/screen-spec.md) | 画面のレイアウトと項目、画面の状態の変化 |
| [非機能要件](Docs/non-functional-requirements.md) | 動作環境、性能、セキュリティなど |
| [ER図](Docs/er-diagram.md) | データの関係 |
| [データベース設計](Docs/database-design.md) | データの流れと保存する項目 |
| [技術スタック](Docs/tech-stack.md) | 使う技術、バージョン、技術上の制約 |

全部を1ページにまとめた [HTML版](Docs/requirements.html) もあります。GitHubの画面ではHTMLのソースが表示されるので、ダウンロードするか、手元のファイルをブラウザで開いてください。

## フォルダの構成

| 場所 | 内容 |
| --- | --- |
| `frontend/` | 画面（React） |
| `backend/` | バックエンド（Spring Boot） |
| `Docs/` | 要件定義などの文書 |
| `tools/` | サーバーの起動や、HTML版を作るスクリプト |
| `compose.yaml` | データベースを動かすDockerの設定 |
| `prototype/` | 画面の見た目を確認するための試作（モック） |
| `index.html`、`script.js`、`style.css` | Reactにする前の、ブラウザに保存する版の画面 |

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
- Node.js（LTS版。開発には26を使用）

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

## まとめて起動する方法（ポートが使われているとき）
次のコマンドは、8080番や5173番が別のプログラムに使われていたら、そのプログラムを止めてから起動します（Windows用）。リポジトリの一番上のフォルダで、ターミナルを2つ使って1つずつ実行します。

```
node tools/start-server.js backend
node tools/start-server.js frontend
```

`backend` の方は、データベースの起動も一緒に行います（Docker Desktopは先に起動しておきます）。画面の方は、事前に `npm install` を済ませてください。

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

