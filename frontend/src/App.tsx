import { useEffect, useState } from 'react';
import { createTask, fetchTasks } from './api/tasks.ts';
import Board from './components/Board.tsx';
import type { NewTask, Task } from './types.ts';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  // 読み込みと保存のエラーは別に持つ（保存に成功しても、読み込みのエラーは消さない）
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const errorMessage = saveError || loadError;

  // 画面を開いたときに、1回だけタスクを取得する
  useEffect(() => {
    fetchTasks()
      .then(setTasks)
      .catch(() => {
        setLoadError('サーバーと通信できませんでした。しばらくしてからもう一度お試しください。');
      });
  }, []);

  // タスクを登録して、一覧に足す。成功したら true を返す
  async function addTask(newTask: NewTask) {
    try {
      const created = await createTask(newTask);
      // 新しいタスクは列の一番下なので、一覧の最後に足せばよい
      setTasks((current) => [...current, created]);
      setSaveError('');
      return true;
    } catch {
      setSaveError('タスクを保存できませんでした。しばらくしてからもう一度お試しください。');
      return false;
    }
  }

  return (
    <>
      <header className="top">
        <h1>タスク管理アプリ</h1>
        {errorMessage && (
          <p className="error" role="alert">{errorMessage}</p>
        )}
      </header>
      <Board tasks={tasks} onAdd={addTask} />
    </>
  );
}
