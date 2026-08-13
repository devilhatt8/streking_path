import { useTaskStore } from "../../tasks/store/useTaskStore";
import { useTimerStore } from "../../pomodoro/store/useTimerStore";

function isToday(iso) {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

/** Consecutive days (ending today or yesterday) with at least one focus session. */
function computeStreak(sessions) {
  if (sessions.length === 0) return 0;

  const days = new Set(sessions.map((s) => new Date(s.completedAt).toDateString()));
  let streak = 0;
  const cursor = new Date();

  // Allow the streak to still count if today has no session yet.
  if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);

  while (days.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function DailyStats() {
  const tasks = useTaskStore((s) => s.tasks);
  const sessions = useTimerStore((s) => s.sessions);

  const todaySessions = sessions.filter((s) => isToday(s.completedAt));
  const focusMinutes = todaySessions.reduce((sum, s) => sum + s.minutes, 0);
  const streak = computeStreak(sessions);

  const doneToday = tasks.filter((t) => t.completed).length;
  const totalTasks = tasks.length;
  const ringProgress = totalTasks > 0 ? doneToday / totalTasks : 0;

  const R = 34;
  const circumference = 2 * Math.PI * R;

  return (
    <section className="stats-panel">
      <div className="goal-ring">
        <svg viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={R} className="ring-track" />
          <circle
            cx="40" cy="40" r={R}
            className="ring-progress"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - ringProgress)}
          />
        </svg>
        <span className="ring-value display-type">{Math.round(ringProgress * 100)}%</span>
      </div>

      <div className="stat-tiles">
        <div className="stat-tile">
          <span className="stat-value display-type">{streak}</span>
          <span className="stat-label">day streak</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value display-type">{todaySessions.length}</span>
          <span className="stat-label">sessions today</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value display-type">{focusMinutes}</span>
          <span className="stat-label">focus minutes</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value display-type">{doneToday}/{totalTasks}</span>
          <span className="stat-label">tasks done</span>
        </div>
      </div>
    </section>
  );
}
