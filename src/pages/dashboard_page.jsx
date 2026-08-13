import { useState } from "react";
import { Link } from "react-router-dom";
import TaskList from "../features/tasks/components/TaskList";
import PomodoroTimer from "../features/pomodoro/components/PomodoroTimer";
import DailyStats from "../features/stats/components/DailyStats";
import AceOverlay from "../shared/components/AceOverlay";
import SoundToggle from "../shared/components/SoundToggle";
import "../styles/dashboard.css";

export default function Dashboard() {
  const [ace, setAce] = useState(false);

  return (
    <div className="dashboard grid-surface">
      <header className="dash-header">
        <Link to="/" className="brand-link display-type">Streakwork</Link>
        <SoundToggle />
      </header>

      <main className="dash-grid">
        <div className="dash-col-main">
          <DailyStats />
          <TaskList onDayComplete={() => setAce(true)} />
        </div>
        <div className="dash-col-side">
          <PomodoroTimer />
        </div>
      </main>

      {ace && <AceOverlay onDone={() => setAce(false)} />}
    </div>
  );
}
