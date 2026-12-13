import TaskCard from './TaskCard.jsx';

export default function Column({ title, tasks }) {
  return (
    <section className="column">
      <h2>{title}</h2>
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </ul>
    </section>
  );
}
