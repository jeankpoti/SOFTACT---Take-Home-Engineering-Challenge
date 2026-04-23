import { Task } from "../types";
import { TaskItem } from "./TaskItem";

interface Props {
  tasks: Task[];
  onToggle: (id: string, completed: boolean) => Promise<void>;
  onUpdate: (id: string, title: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isFiltered?: boolean;
}

export function TaskList({ tasks, onToggle, onUpdate, onDelete, isFiltered = false }: Props) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-gray-400 animate-fade-in">
        <svg className="h-10 w-10 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p className="text-sm">
          {isFiltered ? "No tasks match your search." : "No tasks yet. Add one above!"}
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-1">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </ul>
  );
}
