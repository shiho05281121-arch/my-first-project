import type { Task, TaskStatus } from './types.ts';

/** 一覧の中で、タスクを指定した列の position 番目に移した新しい一覧を作る（元の一覧は変えない）。 */
export function moveInList(tasks: Task[], id: number, status: TaskStatus, position: number): Task[] {
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return tasks;
  }
  const others = tasks.filter((t) => t.id !== id);
  const column = others.filter((t) => t.status === status);
  column.splice(position, 0, { ...task, status });
  return [...others.filter((t) => t.status !== status), ...column];
}
