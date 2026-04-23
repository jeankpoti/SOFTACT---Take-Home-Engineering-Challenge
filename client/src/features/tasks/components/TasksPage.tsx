import { useEffect } from "react";
import { useTaskStore } from "../taskStore";
import { AddTaskForm } from "./AddTaskForm";
import { SearchBar } from "./SearchBar";
import { TaskList } from "./TaskList";
import { Pagination } from "./Pagination";

export function TasksPage() {
  const {
    tasks,
    loading,
    error,
    total,
    completedTotal,
    grandTotal,
    page,
    totalPages,
    query,
    loadTasks,
    addTask,
    toggleComplete,
    updateTitle,
    removeTask,
    setPage,
    setQuery,
  } = useTaskStore();

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const progress = grandTotal === 0 ? 0 : Math.round((completedTotal / grandTotal) * 100);

  return (
    <div className="px-8 py-10">
      <div className="mx-auto w-full max-w-2xl">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">My Tasks</h1>
          {grandTotal > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">
                  {completedTotal} of {grandTotal} completed
                </span>
                <span className="text-sm font-semibold text-red-600">{progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-600 transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-white shadow-xl ring-1 ring-gray-100 overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-gray-100">
            <AddTaskForm onAdd={addTask} />
          </div>

          {!loading && !error && grandTotal > 0 && (
            <div className="px-5 pt-4">
              <SearchBar value={query} onChange={setQuery} />
              {query && (
                <p className="mt-2 text-xs text-gray-400">
                  {total} result{total !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
                </p>
              )}
            </div>
          )}

          <div className="p-5">
            {loading && (
              <div className="flex items-center justify-center py-12 gap-2 text-gray-400">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span className="text-sm">Loading tasks...</span>
              </div>
            )}
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600 animate-fade-in">
                {error}
              </div>
            )}
            {!loading && !error && (
              <>
                <TaskList
                  tasks={tasks}
                  onToggle={toggleComplete}
                  onUpdate={updateTitle}
                  onDelete={removeTask}
                  isFiltered={!!query}
                />
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
