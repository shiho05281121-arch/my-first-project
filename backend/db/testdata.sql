-- 開発で使うテストデータ。入れ方は README.md を参照。
-- tasks テーブルが空のときだけ入れる（何度実行しても、重複や削除は起きない）
INSERT INTO tasks (content, due_date, priority, status, position)
SELECT v.content, v.due_date::date, v.priority, v.status, v.position
FROM (VALUES
    ('要件定義書を読み直す',     '2026-12-15', 'HIGH',   'TODO',        0),
    ('画面の色を決める',         NULL,         'LOW',    'TODO',        1),
    ('READMEを見直す',           '2026-12-20', 'MEDIUM', 'TODO',        2),
    ('読み取りAPIを作る',        '2026-12-12', 'HIGH',   'IN_PROGRESS', 0),
    ('Reactの入門記事を読む',    NULL,         'MEDIUM', 'IN_PROGRESS', 1),
    ('Docker Desktopを入れる',   '2026-12-10', 'MEDIUM', 'DONE',        0)
) AS v(content, due_date, priority, status, position)
WHERE NOT EXISTS (SELECT 1 FROM tasks);
