# 技術スタック

> [要件定義書](requirements.md)の一部です。非機能面の条件は[非機能要件](non-functional-requirements.md)を参照。

画面はReact、バックエンドはJavaとSpring Boot、データベースはPostgreSQLを使います（スクールの指定）。そのほかの道具は、この3つに合わせて選びました。

## 画面（フロントエンド）

| 項目 | 選定 | 選んだ理由 | 見送った案と理由 |
| --- | --- | --- | --- |
| 画面の作成 | React 19、TypeScript | 指定。画面を部品（列、カードなど）に分けて作れる | Next.js：今回は対象外とする。JavaScript：項目名や値の間違いに動かす前に気づけるよう、TypeScriptにした |
| 開発の環境 | Vite 8、npm 11（Node.js 26のLTS版） | Reactの標準的な始め方で、起動と画面の反映が速い | Create React App：開発が終了している |
| 画面とサーバーの通信 | ブラウザ標準のfetchで、HTTPを使ってJSON形式のデータをやり取りする | 追加のライブラリが不要。URLやデータの形式はREADMEに書く | axios等の通信ライブラリ：今回の規模では不要 |
| 開発中のつなぎ方 | Viteの転送機能（プロキシ）で、`/api` への要求をSpring Bootへ送る | 画面とサーバーを別々に起動しても、追加の設定（CORS）なしでつながる | - |
| カードの移動 | ブラウザ標準のドラッグ＆ドロップ | 追加のライブラリが不要 | 専用のライブラリ（dnd-kit等）：学習の対象から外れる。スマホ対応が必要になれば再検討する |
| 日付の入力 | ブラウザ標準の日付選択 | 追加の部品が不要 | カレンダー部品：外部の部品が増える |
| テスト | Vitest、React Testing Library（画面の代わりに jsdom を使う） | Viteの設定をそのまま使える。利用者の操作に近い形で確認できる | Jest：Viteとは別の設定が必要になる |
| 削除の確認 | ブラウザ標準の確認メッセージ | 追加の部品が不要で、簡単に作れる | 自作の確認画面：今回は手間に見合わない |

## バックエンド

| 項目 | 選定 | 選んだ理由 | 見送った案と理由 |
| --- | --- | --- | --- |
| 言語とフレームワーク | Java 21（LTS版）、Spring Boot 4 | 指定。Javaは長期サポート版を使う。Spring Bootは、公式のひな型作成サイトで選べる現行版の4を使う | Spring Boot 3：無償サポート期間が終わっており、公式のひな型作成サイトでも選べない |
| APIの形 | Spring Webで作る、JSON形式のREST API | 画面（React）とサーバーの役割を分けられる | サーバーで画面を組み立てる方式（Thymeleaf）：Reactと役割が重なる |
| データベースの操作 | Spring Data JPA（Hibernate） | 書くSQLが少なくて済む。入力した文字が、データベースを不正に操作する命令として扱われるのを防げる | MyBatis：SQLをすべて手で書く必要がある |
| 入力のチェック | Bean Validation | 必須項目などの確認を、サーバー側でも行える | - |
| テーブルの変更管理 | Flyway | テーブルの構造を変えても、保存済みのデータを引き継げる | 自動作成の機能（ddl-auto）：構造を変えたときにデータが消えるおそれがある |
| ビルド | Gradle 9.9.3（Gradle Wrapper、Groovyで記述） | 設定ファイル（build.gradle）が短く、読みやすい。Gradle Wrapperがあれば、Gradle本体を入れなくてよい | Maven：設定ファイル（pom.xml）がXMLで長くなる |
| テスト | JUnit、Spring Boot Test（MockMvc）、Testcontainers | 画面を使わずに、バックエンドの機能（B-01〜B-07）を確認できる。テスト専用のデータベースをDockerで起動するので、ふだんのデータに触れない | 開発用のデータベースでテストする：データを壊すおそれがある |

## データベース

| 項目 | 選定 | 選んだ理由 | 見送った案と理由 |
| --- | --- | --- | --- |
| データの保存 | PostgreSQL 17.12（Docker で動かす） | 指定。バックエンドを作る課題のため、サーバー側に保存する。Docker を使うと、パソコンに直接入れなくても同じ環境をすぐに用意できる | ブラウザの保存機能（localStorage）：Reactにする前の画面で使っていたが、バックエンドの課題にならないため、置き換えた。SQLite等：指定外 |

## 開発の道具とその他

| 項目 | 選定 | 選んだ理由 | 見送った案と理由 |
| --- | --- | --- | --- |
| 画面の静的チェック | Oxlint（型を使うチェックを含む） | Vite公式のReact+TypeScriptのひな型が採用している。速い | ESLint：TypeScriptの追加部品が、TypeScript 7に未対応 |
| バックエンドの静的チェック | コンパイラの警告（`-Xlint`）、Error Prone | コンパイルのときに、バグの元になる書き方が分かる | 整形ツール：全ファイルが書き換わるので、今回は入れない |
| 自動チェック | GitHub Actions | プルリクエストのたびに、lint、テスト、ビルドを実行できる | - |
| 変更の管理 | Git、GitHub | スクールの課題で使っており、変更の履歴が残る | - |
| 開発の道具 | Cursor（エディタ）、Claude Code（開発の支援） | スクールで使用している | - |
| 動作確認 | Microsoft Edge、Mozilla Firefox | 手元で使えるため | - |

## 使用しているバージョン

バックエンドと画面の実装で決まったバージョンです（画面は2026-12-13、TypeScript関係は2026-12-14、バックエンドは2026-12-15に確認）。設定ファイルを変更してバージョンが変わったときは、この表も直します。

### 画面（フロントエンド）

| 技術 | バージョン | 決めている場所 |
| --- | --- | --- |
| React、React DOM | 19.3.1 | `frontend/package.json`、`package-lock.json` |
| TypeScript | 7.0.2 | 同上 |
| @types/react、@types/react-dom | 19.3.3、19.3.0 | 同上 |
| Vite | 8.4.2 | 同上 |
| @vitejs/plugin-react | 6.3.1 | 同上 |
| Vitest | 5.1.2 | `frontend/package.json`、`package-lock.json` |
| React Testing Library（@testing-library/react、user-event、dom） | 16.3.3、14.6.15、10.4.2 | 同上 |
| jsdom | 31.3.0 | 同上 |
| Oxlint、oxlint-tsgolint | 1.98.0、7.0.2009 | 同上 |
| Node.js | 26.15.0 | 指定なし（開発したパソコンの版） |
| npm | 11.21.3 | 指定なし（開発したパソコンの版） |

### バックエンド

| 技術 | バージョン | 決めている場所 |
| --- | --- | --- |
| Java（Eclipse Temurin） | 21（開発した版は21.0.13.1） | `backend/build.gradle`（21を指定） |
| Spring Boot | 4.2.0 | `backend/build.gradle` |
| Spring Framework（Spring Web） | 7.1.0 | Spring Bootに合わせて自動で決まる |
| Spring Data JPA | 4.2.0 | 同上 |
| Hibernate ORM | 7.4.15 | 同上 |
| Hibernate Validator（Bean Validation） | 9.1.6 | 同上 |
| Flyway | 12.11.0 | 同上 |
| PostgreSQL JDBCドライバー | 42.7.14 | 同上 |
| JUnit | 6.1.3 | 同上 |
| Testcontainers | 2.0.5 | 同上 |
| io.spring.dependency-management | 1.1.7 | `backend/build.gradle` |
| net.ltgt.errorprone（Gradleのプラグイン） | 5.2.0 | `backend/build.gradle` |
| Error Prone | 2.54.0 | 同上 |
| Gradle（Gradle Wrapper） | 9.9.3 | `backend/gradle/wrapper/gradle-wrapper.properties` |

### データベースと開発の道具

| 技術 | バージョン | 決めている場所 |
| --- | --- | --- |
| PostgreSQL | 17（開発した版は17.12） | `compose.yaml`（`postgres:17`） |
| Docker | 29.10.1 | 指定なし（開発したパソコンの版） |
| Docker Compose | 5.8.1 | 指定なし（開発したパソコンの版） |
| Git | 2.56.1 | 指定なし（開発したパソコンの版） |

## 技術上の制約
- ユーザーを区別する仕組みがないため、複数人での利用はできない。
- ドラッグ＆ドロップは、スマホなど指での操作に標準では対応していない。
- 開発するには、JDK 21、Node.js、Docker Desktopを自分のパソコンに入れる必要がある（バックエンドのテストもDockerを使う）。
- 画面側もReactなどの外部のプログラムを使う。使うものは、この文書に書いたものに限る。
