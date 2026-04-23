import { useState, useRef, useEffect } from "react";
import { Task } from "../types";

interface Props {
  task: Task;
  onToggle: (id: string, completed: boolean) => Promise<void>;
  onUpdate: (id: string, title: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TaskItem({ task, onToggle, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const startEdit = () => {
    setDraft(task.title);
    setEditing(true);
  };

  const commitEdit = async () => {
    const trimmed = draft.trim();
    setEditing(false);
    if (trimmed && trimmed !== task.title) {
      await onUpdate(task.id, trimmed);
    } else {
      setDraft(task.title); // revert if empty or unchanged
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setDraft(task.title);
  };

  return (
    <li className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 hover:bg-gray-50 animate-slide-in">
      {/* Completion toggle */}
      <button
        role="checkbox"
        aria-checked={task.completed}
        onClick={() => onToggle(task.id, !task.completed)}
        className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
          task.completed
            ? "border-red-500 bg-red-500 shadow-sm"
            : "border-gray-300 hover:border-red-400"
        }`}
      >
        {task.completed && (
          <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
          </svg>
        )}
      </button>

      {/* Title / inline editor */}
      {editing ? (
        <>
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitEdit();
              if (e.key === "Escape") cancelEdit();
            }}
            className="flex-1 rounded-lg border border-red-400 bg-white px-2 py-0.5 text-sm text-gray-900 outline-none ring-2 ring-red-100"
            aria-label="Edit task title"
          />
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={commitEdit}
            aria-label="Save"
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-red-600 text-white shadow-sm transition-all duration-150 hover:bg-red-700 active:scale-90"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </button>
        </>
      ) : (
        <span
          onDoubleClick={startEdit}
          className={`flex-1 cursor-text text-sm transition-all duration-200 ${
            task.completed ? "text-gray-400 line-through" : "text-gray-800"
          }`}
        >
          {task.title}
        </span>
      )}

      {/* Edit button */}
      {!editing && (
        <button
          onClick={startEdit}
          aria-label={`Edit "${task.title}"`}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-300 opacity-0 transition-all duration-150 hover:bg-red-50 hover:text-red-400 group-hover:opacity-100 active:scale-90"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      )}

      {/* Delete button */}
      {!editing && (
        <button
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-300 opacity-0 transition-all duration-150 hover:bg-red-50 hover:text-red-400 group-hover:opacity-100 active:scale-90"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </li>
  );
}
