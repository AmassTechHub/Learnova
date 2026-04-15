import { useEffect, useMemo, useState } from "react";

interface PomodoroTimerProps {
  focusMinutes: number;
  breakMinutes: number;
}

function PomodoroTimer({ focusMinutes, breakMinutes }: PomodoroTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(focusMinutes * 60);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setIsBreak((mode) => !mode);
        return (isBreak ? focusMinutes : breakMinutes) * 60;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, isBreak, focusMinutes, breakMinutes]);

  const label = isBreak ? "Break" : "Focus";
  const mmss = useMemo(() => {
    const mm = Math.floor(secondsLeft / 60)
      .toString()
      .padStart(2, "0");
    const ss = (secondsLeft % 60).toString().padStart(2, "0");
    return `${mm}:${ss}`;
  }, [secondsLeft]);

  return (
    <section className="panel timer-card">
      <h3>Pomodoro</h3>
      <p className="muted">Current phase: {label}</p>
      <p className="timer-clock">{mmss}</p>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button className="btn btn-primary" onClick={() => setIsRunning(true)}>
          Start
        </button>
        <button className="btn" onClick={() => setIsRunning(false)}>
          Pause
        </button>
        <button
          className="btn"
          onClick={() => {
            setIsRunning(false);
            setIsBreak(false);
            setSecondsLeft(focusMinutes * 60);
          }}
        >
          Reset
        </button>
      </div>
    </section>
  );
}

export default PomodoroTimer;
