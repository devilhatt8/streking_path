import { create } from "zustand";
import { read, write, KEYS } from "../../../shared/lib/storage";

export const PRIORITIES = ["high", "medium", "low"];
export const DEFAULT_CATEGORIES = ["General", "Work", "Study", "Personal", "Health"];

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useTaskStore = create((set, get) => ({
  tasks: read(KEYS.tasks, []),

  addTask: ({ title, description = "", dueDate = "", category = "General", priority = "medium" }) => {
    const trimmed = title.trim();
    if (!trimmed) return;

    const task = {
      id: newId(),
      title: trimmed,
      description,
      dueDate,
      category,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    set((s) => {
      const tasks = [task, ...s.tasks];
      write(KEYS.tasks, tasks);
      return { tasks };
    });
  },

  updateTask: (id, patch) =>
    set((s) => {
      const tasks = s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
      write(KEYS.tasks, tasks);
      return { tasks };
    }),

  toggleTask: (id) =>
    set((s) => {
      const tasks = s.tasks.map((t) =>
        t.id === id
          ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : null }
          : t
      );
      write(KEYS.tasks, tasks);
      return { tasks };
    }),

  deleteTask: (id) =>
    set((s) => {
      const tasks = s.tasks.filter((t) => t.id !== id);
      write(KEYS.tasks, tasks);
      return { tasks };
    }),

  clearCompleted: () =>
    set((s) => {
      const tasks = s.tasks.filter((t) => !t.completed);
      write(KEYS.tasks, tasks);
      return { tasks };
    }),

  /** Sorted: incomplete first, then by priority, then by due date. */
  sortedTasks: () =>
    [...get().tasks].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const p = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (p !== 0) return p;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    }),
}));
