import { useRef, useState } from "react";
import { useTaskStore } from "../store/useTaskStore";
import { playTaskComplete, playDayComplete } from "../../../shared/lib/audio";
import TaskItem from "./TaskItem";
import TaskForm from "./TaskForm";

const FILTERS = ["all", "active", "done"];

export default function TaskList({ onDayComplete }) {
  const { tasks, toggleTask, clearCompleted, sortedTasks } = useTaskStore();
  const [filter, setFilter] = useState("all");

  // Combo counter: consecutive completions inside a short window raise the pitch.
  const combo = useRef(0);
  const lastCompletedAt = useRef(0);

  const handleComplete = (task) => {
    const wasCompleted = task.completed;
    toggleTask(task.id);

    if (wasCompleted) return; // un-checking is silent

    const now = Date.now();
    combo.current = now - lastCompletedAt.current < 10000 ? combo.current + 1 : 0;
    lastCompletedAt.current = now;

    playTaskComplete(combo.current);

    // Did that clear the board? Check against post-toggle state.
    const remaining = tasks.filter((t) => t.id !== task.id && !t.completed).length;
    if (remaining === 0 && tasks.length > 0) {
      setTimeout(() => {
        playDayComplete();
        onDayComplete?.();
      }, 260);
    }
  };

  const visible = sortedTasks().filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  const doneCount = tasks.filter((t) => t.completed).length;

  return (
    <section className="task-panel">
      <header className="panel-header">
        <h2 className="panel-title display-type">Tasks</h2>
        <div className="filter-row">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`filter-btn ${filter === f ? "is-active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      <TaskForm />

      <div className="task-list">
        {visible.length === 0 ? (
          <p className="empty-state">
            {filter === "done" ? "Nothing completed yet." : "No tasks. Add one above to get started."}
          </p>
        ) : (
          visible.map((task) => (
            <TaskItem key={task.id} task={task} onComplete={handleComplete} />
          ))
        )}
      </div>

      {doneCount > 0 && (
        <button type="button" className="btn-ghost btn-sm clear-done" onClick={clearCompleted}>
          Clear {doneCount} completed
        </button>
      )}
    </section>
  );
}
