// バックエンドのAPIを呼び出す処理
import type { NewTask, SortKey, Task, TaskStatus, TaskUpdate } from '../types.ts';

/** APIを呼び出す。body があれば JSON にして送る。失敗したら「〜に失敗しました」のエラーにする。 */
async function request(action: string, url: string, method = 'GET', body?: object): Promise<Response> {
  const response = await fetch(url, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  // fetch は 404 や 500 でもエラーにならないので、自分で確認する
  if (!response.ok) {
    throw new Error(`${action}に失敗しました（${response.status}）`);
  }
  return response;
}

/** すべてのタスクを取得する。列の順、列の中の順番で返ってくる。 */
export async function fetchTasks(): Promise<Task[]> {
  const response = await request('タスクの取得', '/api/tasks');
  return response.json();
}

/** タスクを1件登録する。登録されたタスク（id と順番が付いたもの）が返ってくる。 */
export async function createTask({ content, dueDate, priority, status }: NewTask): Promise<Task> {
  const response = await request('タスクの登録', '/api/tasks', 'POST', { content, dueDate, priority, status });
  return response.json();
}

/** タスクの内容、期限、優先度を変える。変えた後のタスクが返ってくる。 */
export async function updateTask(id: number, { content, dueDate, priority }: TaskUpdate): Promise<Task> {
  const response = await request('タスクの保存', `/api/tasks/${id}`, 'PUT', { content, dueDate, priority });
  return response.json();
}

/** タスクを1件削除する。 */
export async function deleteTask(id: number): Promise<void> {
  await request('タスクの削除', `/api/tasks/${id}`, 'DELETE');
}

/** タスクを、指定した列の上から position 番目（一番上が0）に移す。移した後のすべてのタスクが返ってくる。 */
export async function moveTask(id: number, status: TaskStatus, position: number): Promise<Task[]> {
  const response = await request('タスクの移動', `/api/tasks/${id}/position`, 'PUT', { status, position });
  return response.json();
}

/** 1つの列を並び替える。並び替えた後のすべてのタスクが返ってくる。 */
export async function sortColumn(status: TaskStatus, by: SortKey): Promise<Task[]> {
  const response = await request('タスクの並び替え', '/api/tasks/sort', 'POST', { status, by });
  return response.json();
}
