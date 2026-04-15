import { useState } from "react";
import DocumentReader from "../components/DocumentReader";
import PomodoroTimer from "../components/PomodoroTimer";

function StudyPage() {
  const [focusMinutes, setFocusMinutes] = useState(45);
  const [breakMinutes, setBreakMinutes] = useState(15);
  const [pages, setPages] = useState<string[]>([]);

  return (
    <div className="study-layout">
      <DocumentReader pages={pages} onPagesReady={setPages} />

      <div style={{ display: "grid", gap: "1rem" }}>
        <PomodoroTimer
          key={`${focusMinutes}-${breakMinutes}`}
          focusMinutes={focusMinutes}
          breakMinutes={breakMinutes}
        />
        <section className="panel timer-card">
          <h3>Study Preferences</h3>
          <p className="muted">Customize your learning block and break.</p>
          <div style={{ display: "grid", gap: "0.6rem", marginTop: "0.7rem" }}>
            <label>
              Focus minutes
              <input
                className="input"
                type="number"
                min={10}
                max={120}
                value={focusMinutes}
                onChange={(e) => setFocusMinutes(Number(e.target.value))}
              />
            </label>
            <label>
              Break minutes
              <input
                className="input"
                type="number"
                min={5}
                max={45}
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(Number(e.target.value))}
              />
            </label>
          </div>
        </section>
      </div>
    </div>
  );
}

export default StudyPage;
