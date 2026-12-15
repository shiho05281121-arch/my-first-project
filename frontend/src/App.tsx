import Board from './components/Board.tsx';
import { useTasks } from './hooks/useTasks.ts';
import type { Task } from './types.ts';

export default function App() {
  const { tasks, loadState, saveError, addTask, saveTask, removeTask, move, sort } = useTasks();
  const errorMessage = loadState === 'error' ? 'エラーが出たので再度読み込んでください' : saveError;

  function confirmAndRemove(task: Task) {
    if (window.confirm(`このタスクを削除しますか？\n\n${task.content}`)) {
      void removeTask(task.id);
    }
  }

  return (
    <>
      <header className="top">
        <h1>タスク管理アプリ</h1>
        {errorMessage && (
          <p className="error" role="alert">{errorMessage}</p>
        )}
        {loadState === 'loading' && (
          <output className="loading">読み込み中です…</output>
        )}
      </header>
      {/* 読み込み中と読み込み失敗のときは、中の入力欄とボタンをすべて使えなくする */}
      <fieldset className="board-area" disabled={loadState !== 'ready'}>
        <Board tasks={tasks} onAdd={addTask} onUpdate={saveTask} onDelete={confirmAndRemove} onMove={(id, status, position) => void move(id, status, position)} onSort={(status, by) => void sort(status, by)} />
      </fieldset>
    </>
  );
}
