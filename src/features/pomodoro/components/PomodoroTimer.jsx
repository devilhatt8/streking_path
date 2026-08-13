import { useEffect, useState } from "react";
import { useTimerStore } from "../store/useTimerStore";
import { playSessionComplete, playClick } from "../../../shared/lib/audio";

function format(ms) {
  const total = Math.ceil(ms / 1000);
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function PomodoroTimer() {
  const {
    phase, running, focusMin, breakMin,
    start, pause, reset, switchPhase, setDurations, completePhase, remainingMs,
  } = useTimerStore();

  const [, tick] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  // Re-render once a second; the value itself is always derived from Date.now().
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(id);
  }, [running]);

  const remaining = remainingMs();

  useEffect(() => {
    if (running && remaining <= 0) {
      playSessionComplete();
      completePhase();
    }
  }, [running, remaining, completePhase]);

  const totalMs = (phase === "focus" ? focusMin : breakMin) * 60000;
  const progress = totalMs > 0 ? 1 - remaining / totalMs : 0;

  const R = 88;
  const circumference = 2 * Math.PI * R;

  return (
    <section className="timer-panel">
      <header className="panel-header">
        <h2 className="panel-title display-type">Focus</h2>
        <button
          type="button"
          className="filter-btn"
          onClick={() => setShowSettings((v) => !v)}
        >
          {showSettings ? "done" : "edit"}
        </button>
      </header>

      <div className="phase-switch">
        <button
          type="button"
          className={`phase-btn ${phase === "focus" ? "is-active" : ""}`}
          onClick={() => { switchPhase("focus"); playClick(); }}
        >
          Focus
        </button>
        <button
          type="button"
          className={`phase-btn ${phase === "break" ? "is-active" : ""}`}
          onClick={() => { switchPhase("break"); playClick(); }}
        >
          Break
        </button>
      </div>

      <div className="timer-dial">
        <svg viewBox="0 0 200 200" className="dial-svg">
          <circle cx="100" cy="100" r={R} className="dial-track" />
          <circle
            cx="100" cy="100" r={R}
            className="dial-progress"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
          />
        </svg>
        <div className="dial-center">
          <span className="dial-time display-type">{format(remaining)}</span>
          <span className="dial-label">{phase}</span>
        </div>
      </div>

      {showSettings && (
        <div className="timer-settings">
          <label>
            <span>Focus (min)</span>
            <input
              type="number" min="1" max="180" value={focusMin}
              onChange={(e) => setDurations(Number(e.target.value) || 1, breakMin)}
            />
          </label>
          <label>
            <span>Break (min)</span>
            <input
              type="number" min="1" max="60" value={breakMin}
              onChange={(e) => setDurations(focusMin, Number(e.target.value) || 1)}
            />
          </label>
        </div>
      )}

      <div className="timer-controls">
        {running ? (
          <button type="button" className="btn-accent" onClick={() => { pause(); playClick(); }}>
            Pause
          </button>
        ) : (
          <button type="button" className="btn-accent" onClick={() => { start(); playClick(); }}>
            Start
          </button>
        )}
        <button type="button" className="btn-ghost" onClick={() => { reset(); playClick(); }}>
          Reset
        </button>
      </div>
    </section>
  );
}
