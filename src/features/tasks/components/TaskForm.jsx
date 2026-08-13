import { useState } from "react";
import { useTaskStore, PRIORITIES, DEFAULT_CATEGORIES } from "../store/useTaskStore";

export default function TaskForm() {
  const addTask = useTaskStore((s) => s.addTask);
  const [expanded, setExpanded] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    category: "General",
    priority: "medium",
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addTask(form);
    setForm({ title: "", description: "", dueDate: "", category: form.category, priority: "medium" });
    setExpanded(false);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-form-main">
        <input
          className="task-form-title"
          placeholder="What needs doing?"
          value={form.title}
          onChange={set("title")}
          onFocus={() => setExpanded(true)}
        />
        <button type="submit" className="btn-accent" disabled={!form.title.trim()}>
          Add
        </button>
      </div>

      {expanded && (
        <div className="task-form-details">
          <textarea
            className="task-form-desc"
            placeholder="Description (optional)"
            rows={2}
            value={form.description}
            onChange={set("description")}
          />

          <div className="task-form-row">
            <label>
              <span>Due</span>
              <input type="date" value={form.dueDate} onChange={set("dueDate")} />
            </label>

            <label>
              <span>Category</span>
              <select value={form.category} onChange={set("category")}>
                {DEFAULT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>

            <label>
              <span>Priority</span>
              <select value={form.priority} onChange={set("priority")}>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </form>
  );
}
