import { useState, type SubmitEvent } from 'react';
import { toPriority } from '../toPriority.ts';
import type { Priority, Task, TaskUpdate } from '../types.ts';

interface Props {
  task: Task;
  onSave: (update: TaskUpdate) => Promise<boolean>;
  onClose: () => void;
}

/** 編集中のカードの中身。保存に成功するか「キャンセル」を押すと閉じる。 */
export default function EditTaskForm({ task, onSave, onClose }: Props) {
  const [content, setContent] = useState(task.content);
  const [dueDate, setDueDate] = useState(task.dueDate ?? '');
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [sending, setSending] = useState(false);

  // 「保存」ボタンと、入力欄で Enter キーを押したときの両方で呼ばれる
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    // 内容が空の場合は保存しない
    if (sending || content.trim() === '') {
      return;
    }
    setSending(true);
    const saved = await onSave({ content, dueDate: dueDate || null, priority });
    setSending(false);
    // 失敗したときは、入力した内容を残す
    if (saved) {
      onClose();
    }
  }

  return (
    <form className="task-form" onSubmit={(event) => void handleSubmit(event)}>
      <input
        type="text"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        aria-label="タスクの内容"
        maxLength={200}
        // 「編集」を押してすぐ入力できるように、わざとフォーカスを移す
        // oxlint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
      />
      <label>
        期限
        <input type="date" max="9999-12-31" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
      </label>
      <label>
        優先度
        <select value={priority} onChange={(event) => setPriority(toPriority(event.target.value))}>
          <option value="HIGH">高</option>
          <option value="MEDIUM">中</option>
          <option value="LOW">低</option>
        </select>
      </label>
      <div className="form-buttons">
        <button type="submit" disabled={sending}>保存</button>
        <button type="button" onClick={onClose} disabled={sending}>キャンセル</button>
      </div>
    </form>
  );
}
