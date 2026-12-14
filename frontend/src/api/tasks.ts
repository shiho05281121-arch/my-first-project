// バックエンドのAPIを呼び出す処理
import type { NewTask, Task } from '../types.ts';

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
