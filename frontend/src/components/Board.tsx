import { useState } from 'react';
import { moveInList } from '../moveInList.ts';
import type { NewTask, SortKey, Task, TaskStatus, TaskUpdate } from '../types.ts';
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
  onUpdate: (id: number, update: TaskUpdate) => Promise<boolean>;
  onDelete: (task: Task) => void;
  onMove: (id: number, status: TaskStatus, position: number) => void;
  onSort: (status: TaskStatus, by: SortKey) => void;
}

// ドラッグ中のカードと、今入る予定の場所
interface Drag {
  id: number;
  status: TaskStatus;
  position: number;
}

export default function Board({ tasks, onAdd, onUpdate, onDelete, onMove, onSort }: Props) {
  const [drag, setDrag] = useState<Drag | null>(null);
  // ドラッグ中は、カードを入る予定の場所に移して見せる（保存はまだしない）
  const shownTasks = drag ? moveInList(tasks, drag.id, drag.status, drag.position) : tasks;

  function startDrag(task: Task) {
    const column = tasks.filter((t) => t.status === task.status);
    setDrag({ id: task.id, status: task.status, position: column.findIndex((t) => t.id === task.id) });
  }

  function dragOver(status: TaskStatus, position: number) {
    // dragover は何度も起きるので、場所が変わったときだけ更新する
    if (drag && (drag.status !== status || drag.position !== position)) {
      setDrag({ id: drag.id, status, position });
    }
  }

  function drop(status: TaskStatus, position: number) {
    if (!drag) {
      return;
    }
    setDrag(null);
    // 元の場所に置いたときは、保存しない
    const from = tasks.find((t) => t.id === drag.id);
    const unchanged = from?.status === status
      && tasks.filter((t) => t.status === status).indexOf(from) === position;
    if (!unchanged) {
      onMove(drag.id, status, position);
    }
  }

  return (
    <main className="board">
      {COLUMNS.map(({ status, title }) => (
        <Column
          key={status}
          status={status}
          title={title}
          // 列の中の順番はAPIがそろえて返すので、分けるだけでよい
          tasks={shownTasks.filter((task) => task.status === status)}
          draggingId={drag?.id ?? null}
          onAdd={onAdd}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onSort={onSort}
          onDragStart={startDrag}
          onDragOver={dragOver}
          onDrop={drop}
          // 列の外で離したときは、何もせず元の場所に戻す
          onDragEnd={() => setDrag(null)}
        />
      ))}
    </main>
  );
}
