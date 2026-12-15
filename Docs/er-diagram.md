# ER図

> [要件定義書](requirements.md)の一部です。保存する項目は[データベース設計](database-design.md)を参照。

扱うデータは「タスク」だけです。下の図の項目名は、データベースの列の名前です。「列」は3つに固定していて、タスクがどの列に入っているかを覚えます。バックエンドでは、タスクを区別するための番号（ID）が必要になります。

```mermaid
erDiagram
    BOARD_COLUMN ||--o{ TASK : "含む"

    BOARD_COLUMN {
        string name PK "やること・作業中・完了（固定3件）"
    }
    TASK {
        int id PK "タスクを区別する番号（自動で付ける）"
        string content "内容（必須。200文字まで）"
        date due_date "期限（任意）"
        string priority "優先度（HIGH・MEDIUM・LOW。初期値はMEDIUM）"
        string status FK "属する列（TODO・IN_PROGRESS・DONE）"
        int position "列の中での順番"
    }
```

| エンティティ | 意味 | 保存 | 備考 |
| --- | --- | --- | --- |
| 列（BOARD_COLUMN） | タスクを置く場所 | しない（固定値） | 3件に固定。表は作らず、プログラムの中の固定値にする。どの列かは、タスクの表に保存する |
| タスク（TASK） | 利用者が管理する1件のやること | する | 1つの列に属する。1つの列には複数のタスクが入る |

ユーザーを区別しないため、「ユーザー」のエンティティはありません。マルチユーザー対応を行うときに、追加します。
