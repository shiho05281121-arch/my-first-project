import { useEffect, useState } from 'react';
import { createTask, deleteTask, fetchTasks, moveTask, sortColumn, updateTask } from './api/tasks.ts';
import Board from './components/Board.tsx';
import { moveInList } from './moveInList.ts';
import type { NewTask, SortKey, Task, TaskStatus, TaskUpdate } from './types.ts';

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

  // 保存に失敗したときは、画面をサーバーに保存されている状態に戻す
  async function showSaveFailure(message: string) {
    setSaveError(message);
    try {
      setTasks(await fetchTasks());
    } catch {
      // 取得もできないときは、画面はそのままにする（エラーメッセージは表示済み）
    }
  }

  // 編集した内容を保存する。成功したら true を返す
  async function saveTask(id: number, update: TaskUpdate) {
    try {
      const saved = await updateTask(id, update);
      setTasks((current) => current.map((t) => (t.id === id ? saved : t)));
      setSaveError('');
      return true;
    } catch {
      await showSaveFailure('タスクを保存できませんでした。しばらくしてからもう一度お試しください。');
      return false;
    }
  }

  async function removeTask(task: Task) {
    if (!window.confirm(`このタスクを削除しますか？\n\n${task.content}`)) {
      return;
    }
    try {
      await deleteTask(task.id);
      setTasks((current) => current.filter((t) => t.id !== task.id));
      setSaveError('');
    } catch {
      await showSaveFailure('タスクを削除できませんでした。しばらくしてからもう一度お試しください。');
    }
  }

  async function move(id: number, status: TaskStatus, position: number) {
    // 返事を待たずに画面を動かして、カードが一瞬元に戻らないようにする
    setTasks((current) => moveInList(current, id, status, position));
    try {
      setTasks(await moveTask(id, status, position));
      setSaveError('');
    } catch {
      await showSaveFailure('タスクの移動を保存できませんでした。しばらくしてからもう一度お試しください。');
    }
  }

  async function sort(status: TaskStatus, by: SortKey) {
    try {
      setTasks(await sortColumn(status, by));
      setSaveError('');
    } catch {
      await showSaveFailure('並び替えを保存できませんでした。しばらくしてからもう一度お試しください。');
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
      <Board tasks={tasks} onAdd={addTask} onUpdate={saveTask} onDelete={removeTask} onMove={move} onSort={sort} />
    </>
  );
}
