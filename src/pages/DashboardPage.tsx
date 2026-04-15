import { useMemo } from "react";
import { BookCopy, Clock3, Upload } from "lucide-react";

function DashboardPage() {
  const courses = useMemo(
    () => [
      { title: "HCI", slides: 42, lastStudied: "Today" },
      { title: "DSA", slides: 30, lastStudied: "Yesterday" },
      { title: "Operations Research", slides: 18, lastStudied: "3 days ago" },
    ],
    []
  );

  return (
    <div className="dashboard-grid">
      <section className="panel continue-card">
        <h2>Welcome back</h2>
        <p className="muted">Pick up exactly where you stopped.</p>
        <div className="course-list">
          {courses.map((course) => (
            <article key={course.title} className="course-tile">
              <h4>{course.title}</h4>
              <p className="muted">{course.slides} slides</p>
              <p className="muted">Last studied: {course.lastStudied}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel continue-card">
        <h3>Quick actions</h3>
        <p className="muted">Upload notes, resume reading, or begin a timed session.</p>
        <div style={{ display: "grid", gap: "0.7rem", marginTop: "0.8rem" }}>
          <button className="btn">
            <Upload size={16} /> Upload Slides
          </button>
          <button className="btn">
            <BookCopy size={16} /> Resume Study
          </button>
          <button className="btn">
            <Clock3 size={16} /> Start Timed Session
          </button>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
