import { supabase } from "../lib/supabase";

function SettingsPage() {
  return (
    <section className="panel timer-card">
      <h2>Settings</h2>
      <p className="muted">
        Supabase connection: {supabase ? "Configured" : "Missing env vars"}
      </p>
      <p className="muted">
        Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in
        your frontend environment.
      </p>
    </section>
  );
}

export default SettingsPage;
