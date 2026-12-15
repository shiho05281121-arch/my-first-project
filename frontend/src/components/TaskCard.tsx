import { useState } from 'react';
import type { Priority, Task, TaskUpdate } from '../types.ts';
import EditTaskForm from './EditTaskForm.tsx';

const PRIORITY_LABELS: Record<Priority, string> = { HIGH: '高', MEDIUM: '中', LOW: '低' };

// 今日の日付を「2026-12-09」の形で返す（パソコンの時刻が基準）
function today() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

interface Props {
  task: Task;
  dragging: boolean;
  onUpdate: (id: number, update: TaskUpdate) => Promise<boolean>;
  onDelete: (task: Task) => void;
  onDragStart: (task: Task) => void;
  onDragEnd: () => void;
}

export default function TaskCard({ task, dragging, onUpdate, onDelete, onDragStart, onDragEnd }: Props) {
  const { content, dueDate, priority, status } = task;
  const [editing, setEditing] = useState(false);
  // 期限が今日より前で、「完了」以外なら期限切れ
  const overdue = dueDate !== null && dueDate < today() && status !== 'DONE';

  // 編集中はドラッグできない
  if (editing) {
    return (
      <li className="card editing" data-task-id={task.id}>
        <EditTaskForm
          task={task}
          onSave={(update) => onUpdate(task.id, update)}
          onClose={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    // カードはマウスでつかんで動かす（キーボードでの移動は対象外。非機能要件を参照）
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <li
      className={dragging ? 'card dragging' : 'card'}
      data-task-id={task.id}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        // Firefox は、データを入れないとドラッグが始まらない
        event.dataTransfer.setData('text/plain', content);
        // 別の列に移るとカードは作り直されるので、元のカードに直接「終わり」の処理を付ける
        event.currentTarget.addEventListener('dragend', onDragEnd, { once: true });
        onDragStart(task);
      }}
    >
      <span className={`priority priority-${priority.toLowerCase()}`}>
        {PRIORITY_LABELS[priority]}
      </span>
      <div className="card-body">
        <span>{content}</span>
        {dueDate && (
          <small className={overdue ? 'due overdue' : 'due'}>
            期限: {dueDate.replaceAll('-', '/')}
          </small>
        )}
      </div>
      <button
        type="button"
        className="edit"
        aria-label={`「${content}」を編集`}
        onClick={() => setEditing(true)}
      >
        編集
      </button>
      <button
        type="button"
        className="delete"
        aria-label={`「${content}」を削除`}
        title="削除"
        onClick={() => onDelete(task)}
      >
        ×
      </button>
    </li>
  );
}
