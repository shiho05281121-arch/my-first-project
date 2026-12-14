import Column from './Column.jsx';

// 左から並ぶ順。status はバックエンドの TaskStatus と同じ名前
const COLUMNS = [
  { status: 'TODO', title: 'やること' },
  { status: 'IN_PROGRESS', title: '作業中' },
  { status: 'DONE', title: '完了' },
];

export default function Board({ tasks, onAdd }) {
  return (
    <main className="board">
      {COLUMNS.map(({ status, title }) => (
        <Column
          key={status}
          status={status}
          title={title}
          onAdd={onAdd}
          // 列の中の順番はAPIがそろえて返すので、分けるだけでよい
          tasks={tasks.filter((task) => task.status === status)}
        />
      ))}
    </main>
  );
}
