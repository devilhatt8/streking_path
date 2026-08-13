import { useState } from "react";
import { useTaskStore, PRIORITIES, DEFAULT_CATEGORIES } from "../store/useTaskStore";

function formatDue(dueDate) {
  if (!dueDate) return null;
  const due = new Date(dueDate + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((due - today) / 86400000);

  if (days < 0) return { label: `${Math.abs(days)}d overdue`, overdue: true };
  if (days === 0) return { label: "Today", soon: true };
  if (days === 1) return { label: "Tomorrow", soon: true };
  return { label: due.toLocaleDateString(undefined, { month: "short", day: "numeric" }) };
}

export default function TaskItem({ task, onComplete }) {
  const { updateTask, deleteTask } = useTaskStore();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task);

  const due = formatDue(task.dueDate);

  const handleToggle = () => {
    // Fire the reward immediately — the sound must not wait on anything.
    onComplete(task);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    updateTask(task.id, {
      title: draft.title.trim(),
      description: draft.description,
      dueDate: draft.dueDate,
      category: draft.category,
      priority: draft.priority,
    });
    setEditing(false);
  };

  if (editing) {
    return (
      <form className="task-item task-item-editing" onSubmit={saveEdit}>
        <input
          className="task-edit-title"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          autoFocus
        />
        <textarea
          className="task-edit-desc"
          rows={2}
          placeholder="Description"
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
        <div className="task-form-row">
          <label>
            <span>Due</span>
            <input
              type="date"
              value={draft.dueDate}
              onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
            />
          </label>
          <label>
            <span>Category</span>
            <select
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            >
              {DEFAULT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label>
            <span>Priority</span>
            <select
              value={draft.priority}
              onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="task-edit-actions">
          <button type="submit" className="btn-accent btn-sm">Save</button>
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => { setDraft(task); setEditing(false); }}
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className={`task-item priority-${task.priority} ${task.completed ? "is-done" : ""}`}>
      <button
        type="button"
        className="task-check"
        onClick={handleToggle}
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
      >
        {task.completed && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M4 12.5L9.5 18L20 6.5" stroke="currentColor" strokeWidth="3"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <div className="task-body">
        <p className="task-title">{task.title}</p>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          <span className={`chip chip-${task.priority}`}>{task.priority}</span>
          <span className="chip chip-category">{task.category}</span>
          {due && (
            <span className={`chip chip-due ${due.overdue ? "is-overdue" : ""} ${due.soon ? "is-soon" : ""}`}>
              {due.label}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button type="button" onClick={() => { setDraft(task); setEditing(true); }} aria-label="Edit task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M4 20h4L19 9l-4-4L4 16v4z" stroke="currentColor" strokeWidth="1.7"
              strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" onClick={() => deleteTask(task.id)} aria-label="Delete task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"
              stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
