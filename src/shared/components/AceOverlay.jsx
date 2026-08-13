import { useEffect } from "react";

/** Full-screen celebration for clearing every task. Pairs with playDayComplete(). */
export default function AceOverlay({ onDone }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2600);
    return () => clearTimeout(id);
  }, [onDone]);

  return (
    <div className="ace-overlay" onClick={onDone}>
      <div className="ace-flash" />
      <div className="ace-content">
        <p className="ace-word display-type">All Clear</p>
        <p className="ace-sub">Every task done. Streak held.</p>
      </div>
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className="ace-particle"
          style={{
            "--angle": `${(360 / 14) * i}deg`,
            "--delay": `${i * 18}ms`,
          }}
        />
      ))}
    </div>
  );
}
