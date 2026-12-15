import Board from './components/Board.tsx';
import { useTasks } from './hooks/useTasks.ts';
import type { Task } from './types.ts';

export default function App() {
  const { tasks, loadState, saveError, addTask, saveTask, removeTask, move, sort } = useTasks();
  const errorMessage = loadState === 'error' ? 'エラーが出たので再度読み込んでください' : saveError;

  function confirmAndRemove(task: Task) {
    if (window.confirm(`このタスクを削除しますか？\n\n${task.content}`)) {
      removeTask(task.id);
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
          <p className="loading" role="status">読み込み中です…</p>
        )}
      </header>
      {/* 読み込み中と読み込み失敗のときは、中の入力欄とボタンをすべて使えなくする */}
      <fieldset className="board-area" disabled={loadState !== 'ready'}>
        <Board tasks={tasks} onAdd={addTask} onUpdate={saveTask} onDelete={confirmAndRemove} onMove={move} onSort={sort} />
      </fieldset>
    </>
  );
}
