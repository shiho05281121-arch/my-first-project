---
name: start-servers
description: このアプリのバックエンドや画面（フロントエンド）のサーバーを起動・再起動するとき、または動作確認の準備をするときに使う。必ず指定のポート（8080と5173）で起動する。
---

# サーバーの起動

| サーバー | ポート | 起動コマンド（リポジトリの一番上で実行） |
| --- | --- | --- |
| バックエンド | 8080 | `node tools/start-server.js backend` |
| 画面 | 5173 | `node tools/start-server.js frontend` |

## 手順

1. Docker Desktop が動いていることを確認する。
2. 上の2つのコマンドを、それぞれバックグラウンドで実行する。`npm run dev` や `gradlew.bat bootRun` を直接実行しない。
3. 両方が応答することを確認する。
   - `http://localhost:8080/api/tasks`
   - `http://localhost:5173/api/tasks`（画面からバックエンドへの転送）
4. 利用者に http://localhost:5173 を開くよう伝える。

## ポートが使われていたとき

スクリプトが、そのポートを使っているプログラム（Docker ならコンテナ）を止めてから起動する。利用者が許可しているので、8080と5173については確認せずに止めてよい。止めたプログラムは、利用者に伝える。

## してはいけないこと

- 別のポート（8081、5174 など）で起動しない。一時的な確認でも同じ。
- `--port`、`--server.port`、`SERVER_PORT` でポートを変えない。
- `vite.config.js` や `application.properties` のポートを変えない。
- ポートを空けられないときは、起動をあきらめて利用者に伝える。
