// バックエンドのAPIを呼び出す処理
import type { NewTask, SortKey, Task, TaskStatus, TaskUpdate } from '../types.ts';

/** すべてのタスクを取得する。列の順、列の中の順番で返ってくる。 */
export async function fetchTasks(): Promise<Task[]> {
  const response = await fetch('/api/tasks');
  // fetch は 404 や 500 でもエラーにならないので、自分で確認する
  if (!response.ok) {
    throw new Error(`タスクの取得に失敗しました（${response.status}）`);
  }
  return response.json();
}

/** タスクを1件登録する。登録されたタスク（id と順番が付いたもの）が返ってくる。 */
export async function createTask({ content, dueDate, priority, status }: NewTask): Promise<Task> {
  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, dueDate, priority, status }),
  });
  if (!response.ok) {
    throw new Error(`タスクの登録に失敗しました（${response.status}）`);
  }
  return response.json();
}

/** タスクの内容、期限、優先度を変える。変えた後のタスクが返ってくる。 */
export async function updateTask(id: number, { content, dueDate, priority }: TaskUpdate): Promise<Task> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, dueDate, priority }),
  });
  if (!response.ok) {
    throw new Error(`タスクの保存に失敗しました（${response.status}）`);
  }
  return response.json();
}

/** タスクを1件削除する。 */
export async function deleteTask(id: number): Promise<void> {
  const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  if (!response.ok) {
    throw new Error(`タスクの削除に失敗しました（${response.status}）`);
  }
}

/** タスクを、指定した列の上から position 番目（一番上が0）に移す。移した後のすべてのタスクが返ってくる。 */
export async function moveTask(id: number, status: TaskStatus, position: number): Promise<Task[]> {
  const response = await fetch(`/api/tasks/${id}/position`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, position }),
  });
  if (!response.ok) {
    throw new Error(`タスクの移動に失敗しました（${response.status}）`);
  }
  return response.json();
}

/** 1つの列を並び替える。並び替えた後のすべてのタスクが返ってくる。 */
export async function sortColumn(status: TaskStatus, by: SortKey): Promise<Task[]> {
  const response = await fetch('/api/tasks/sort', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, by }),
  });
  if (!response.ok) {
    throw new Error(`タスクの並び替えに失敗しました（${response.status}）`);
  }
  return response.json();
}
