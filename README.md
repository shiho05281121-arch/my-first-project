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
- PostgreSQL 17
- Gradleは入れなくてよい（`gradlew.bat` が自動で用意する）

### データベースの準備（最初の1回だけ）
psqlで、postgresユーザーとして次を実行します。パスワードは自分で決めます。

```sql
CREATE USER taskboard WITH PASSWORD '自分で決めたパスワード';
CREATE DATABASE taskboard OWNER taskboard;
```

### 起動
PowerShellで次を実行します。パスワードはファイルに書かず、環境変数で渡します。

```
cd backend
$env:DB_USERNAME = "taskboard"
$env:DB_PASSWORD = "自分で決めたパスワード"
.\gradlew.bat bootRun
```

ログの最後に `Started TaskboardApplication` と出れば動いています（止めるときは Ctrl + C）。まだAPIを作っていないので、ブラウザで http://localhost:8080 を開くとエラーページ（404）が出ますが、正常です。

### テスト
```
.\gradlew.bat test
```
テストではサーバーを起動するので、データベースが必要です。上の環境変数を設定してから実行します。

### うまく動かないとき
- `PKIX path building failed` と出る：ウイルス対策ソフト（Nortonなど）が通信を検査しているため、Javaが証明書を信用できていません。`C:\Users\（ユーザー名）\.gradle\gradle.properties` に `systemProp.javax.net.ssl.trustStoreType=Windows-ROOT` と書くと、Windowsの証明書を使うようになります。

## 要件定義書のHTML版
Docs/ の要件定義書と関連文書を1ページにまとめた `Docs/requirements.html` は、次のコマンドで作り直せます（Node.jsが必要）。Markdownを直したら実行してください。

```
node tools/build-requirements-html.js
```

## 作者
近藤 志保

