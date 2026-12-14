import AddTaskForm from './AddTaskForm.jsx';
import TaskCard from './TaskCard.jsx';

export default function Column({ status, title, tasks, onAdd }) {
  return (
    <section className="column">
      <h2>{title}</h2>
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </ul>
      <AddTaskForm status={status} onAdd={onAdd} />
    </section>
  );
}
