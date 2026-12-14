import type { Priority, Task } from '../types.ts';

const PRIORITY_LABELS: Record<Priority, string> = { HIGH: '高', MEDIUM: '中', LOW: '低' };

// 今日の日付を「2026-12-09」の形で返す（パソコンの時刻が基準）
function today() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function TaskCard({ task }: { task: Task }) {
  const { content, dueDate, priority, status } = task;
  // 期限が今日より前で、「完了」以外なら期限切れ
  const overdue = dueDate !== null && dueDate < today() && status !== 'DONE';

  return (
    <li className="card">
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
    </li>
  );
}
