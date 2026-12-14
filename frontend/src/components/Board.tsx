import type { NewTask, Task, TaskStatus } from '../types.ts';
import Column from './Column.tsx';

// 左から並ぶ順。status はバックエンドの TaskStatus と同じ名前
const COLUMNS: { status: TaskStatus; title: string }[] = [
  { status: 'TODO', title: 'やること' },
  { status: 'IN_PROGRESS', title: '作業中' },
  { status: 'DONE', title: '完了' },
];

interface Props {
  tasks: Task[];
  onAdd: (newTask: NewTask) => Promise<boolean>;
}

export default function Board({ tasks, onAdd }: Props) {
  return (
    <main className="board">
      {COLUMNS.map(({ status, title }) => (
        <Column
          key={status}
          status={status}
          title={title}
          onAdd={onAdd}
          // 列の中の順番はAPIがそろえて返すので、分けるだけでよい
          tasks={tasks.filter((task) => task.status === status)}
        />
      ))}
    </main>
  );
}
