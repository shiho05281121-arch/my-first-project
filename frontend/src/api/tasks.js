// バックエンドのAPIを呼び出す処理

/** すべてのタスクを取得する。列の順、列の中の順番で返ってくる。 */
export async function fetchTasks() {
  const response = await fetch('/api/tasks');
  // fetch は 404 や 500 でもエラーにならないので、自分で確認する
  if (!response.ok) {
    throw new Error(`タスクの取得に失敗しました（${response.status}）`);
  }
  return response.json();
}
