-- タスクを保存するテーブル（Docs/database-design.md の「保存するデータ」）
CREATE TABLE tasks (
    id         BIGSERIAL    PRIMARY KEY,                 -- ID（自動で付ける）
    content    TEXT         NOT NULL,                    -- 内容
    due_date   DATE,                                     -- 期限（任意）
    priority   VARCHAR(10)  NOT NULL DEFAULT 'MEDIUM'    -- 優先度（高・中・低）
               CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
    status     VARCHAR(20)  NOT NULL                     -- 列（やること・作業中・完了）
               CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),
    position   INTEGER      NOT NULL                     -- 列の中での順番
);
