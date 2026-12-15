import { useState, type SubmitEvent } from 'react';
import { toPriority } from '../toPriority.ts';
import type { NewTask, Priority, TaskStatus } from '../types.ts';

interface Props {
  status: TaskStatus;
  onAdd: (newTask: NewTask) => Promise<boolean>;
}

/** 列の下にある追加欄。onAdd は、保存に成功したら true を返す。 */
export default function AddTaskForm({ status, onAdd }: Props) {
  const [content, setContent] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [sending, setSending] = useState(false);

  // 「追加」ボタンと、入力欄で Enter キーを押したときの両方で呼ばれる
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // ページが再読み込みされないようにする
    // 空欄や空白だけの場合は追加しない。送信中の二重登録も防ぐ
    if (sending || content.trim() === '') {
      return;
    }
    setSending(true);
    const saved = await onAdd({ content, dueDate: dueDate || null, priority, status });
    setSending(false);
    // 失敗したときは、入力した内容を残す
    if (saved) {
      setContent('');
      setDueDate('');
      setPriority('MEDIUM');
    }
  }

  return (
    <form className="task-form add-form" onSubmit={(event) => void handleSubmit(event)}>
      <input
        type="text"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="タスクを入力"
        aria-label="タスクの内容"
        maxLength={200}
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
      <button type="submit" disabled={sending}>追加</button>
    </form>
  );
}
