-- 内容は200文字まで。サーバーの入力チェックに加えて、データベースでも確認する
ALTER TABLE tasks
    ADD CONSTRAINT tasks_content_length CHECK (char_length(content) <= 200);
