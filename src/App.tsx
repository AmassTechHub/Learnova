import { NavLink, Route, Routes } from "react-router-dom";
import { BookOpen, Brain, LayoutDashboard, Settings } from "lucide-react";
import DashboardPage from "./pages/DashboardPage";
import StudyPage from "./pages/StudyPage";
import AskAiPage from "./pages/AskAiPage";
import SettingsPage from "./pages/SettingsPage";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/study", label: "Study", icon: BookOpen },
  { to: "/ask-ai", label: "Ask AI", icon: Brain },
  { to: "/settings", label: "Settings", icon: Settings },
];

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">Learnova</div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                to={item.to}
                key={item.to}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "nav-link-active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/study" element={<StudyPage />} />
          <Route path="/ask-ai" element={<AskAiPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
