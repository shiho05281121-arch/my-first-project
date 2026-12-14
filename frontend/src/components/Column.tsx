import type { NewTask, Task, TaskStatus } from '../types.ts';
import AddTaskForm from './AddTaskForm.tsx';
import TaskCard from './TaskCard.tsx';

interface Props {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  onAdd: (newTask: NewTask) => Promise<boolean>;
}

export default function Column({ status, title, tasks, onAdd }: Props) {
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
