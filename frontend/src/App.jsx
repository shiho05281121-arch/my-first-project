import { useEffect, useState } from 'react';
import { fetchTasks } from './api/tasks.js';
import Board from './components/Board.jsx';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  // 画面を開いたときに、1回だけタスクを取得する
  useEffect(() => {
    fetchTasks()
      .then(setTasks)
      .catch(() => {
        setErrorMessage('サーバーと通信できませんでした。しばらくしてからもう一度お試しください。');
      });
  }, []);

  return (
    <>
      <header className="top">
        <h1>タスク管理アプリ</h1>
        {errorMessage && (
          <p className="error" role="alert">{errorMessage}</p>
        )}
      </header>
      <Board tasks={tasks} />
    </>
  );
}
