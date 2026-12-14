import type { DragEvent } from 'react';
import type { NewTask, SortKey, Task, TaskStatus, TaskUpdate } from '../types.ts';
import AddTaskForm from './AddTaskForm.tsx';
import TaskCard from './TaskCard.tsx';

interface Props {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  draggingId: number | null;
  onAdd: (newTask: NewTask) => Promise<boolean>;
  onUpdate: (id: number, update: TaskUpdate) => Promise<boolean>;
  onDelete: (task: Task) => void;
  onSort: (status: TaskStatus, by: SortKey) => void;
  onDragStart: (task: Task) => void;
  onDragOver: (status: TaskStatus, position: number) => void;
  onDrop: (status: TaskStatus, position: number) => void;
  onDragEnd: () => void;
}

export default function Column({
  status, title, tasks, draggingId,
  onAdd, onUpdate, onDelete, onSort, onDragStart, onDragOver, onDrop, onDragEnd,
}: Props) {
  // マウスより上にあるカード（ドラッグ中のカードは除く）の枚数が、入る位置になる
  function positionAt(event: DragEvent<HTMLElement>) {
    const cards = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-task-id]')];
    return cards.filter((card) => {
      const { top, height } = card.getBoundingClientRect();
      return Number(card.dataset.taskId) !== draggingId && top + height / 2 < event.clientY;
    }).length;
  }

  return (
    <section
      className="column"
      onDragOver={(event) => {
        // カード以外（文字やファイル）のドラッグは受け付けない
        if (draggingId === null) {
          return;
        }
        event.preventDefault(); // ここに置けるようにする
        onDragOver(status, positionAt(event));
      }}
      onDrop={(event) => {
        if (draggingId === null) {
          return;
        }
        event.preventDefault();
        onDrop(status, positionAt(event));
      }}
    >
      <h2>{title}</h2>
      <div className="sort-buttons">
        <button type="button" onClick={() => onSort(status, 'PRIORITY')}>優先度順</button>
        <button type="button" onClick={() => onSort(status, 'DUE_DATE')}>期限順</button>
      </div>
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            dragging={task.id === draggingId}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        ))}
      </ul>
      <AddTaskForm status={status} onAdd={onAdd} />
    </section>
  );
}
