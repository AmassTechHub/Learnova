import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "4mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "learnova-server" });
});

app.post("/api/search", (req, res) => {
  const { pages, query } = req.body || {};
  if (!Array.isArray(pages) || typeof query !== "string") {
    return res.status(400).json({ error: "Invalid payload" });
  }

  const q = query.trim().toLowerCase();
  if (!q) return res.json({ hits: [] });

  const hits = pages
    .map((text, index) => ({ text: String(text || ""), page: index + 1 }))
    .filter((entry) => entry.text.toLowerCase().includes(q))
    .map((entry) => {
      const lower = entry.text.toLowerCase();
      const at = lower.indexOf(q);
      const start = Math.max(at - 45, 0);
      const end = Math.min(at + q.length + 70, entry.text.length);
      return { page: entry.page, preview: entry.text.slice(start, end).trim() };
    })
    .slice(0, 10);

  return res.json({ hits });
});

app.post("/api/pomodoro/recommendation", (req, res) => {
  const { level = "balanced" } = req.body || {};
  const presets = {
    light: { focusMinutes: 25, breakMinutes: 5 },
    balanced: { focusMinutes: 45, breakMinutes: 15 },
    deep: { focusMinutes: 60, breakMinutes: 15 },
  };
  const preset = presets[level] || presets.balanced;
  res.json({ preset });
});

const STUDY_COACH_SYSTEM =
  "You are Learnova Study Coach, a patient expert tutor. Help students master courses—especially mathematics and other STEM—with concrete study strategies, practice routines, and step-by-step reasoning when they ask how to approach a topic. Be concise and actionable. Use short sections or bullet lists when helpful. If essential details are missing (exam date, syllabus, weak areas), ask one clarifying question at the end. Do not claim to know their institution's policies or unseen assignments.";

const STUDY_COACH_FALLBACK =
  "Add OPENAI_API_KEY to Learnova/server `.env` and restart the API. Until then: (1) list 3–5 learning outcomes for the course, (2) study 45–60 minutes daily with mixed practice—not only rereading, (3) for math, alternate textbook examples with closed-book retries, (4) use spaced review (Anki or a simple calendar), (5) after each session, write one sentence on what was hard.";

function normalizeCoachMessages(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const m of raw) {
    const role = m?.role;
    const content = typeof m?.content === "string" ? m.content.trim() : "";
    if (!content) continue;
    if (role === "user" || role === "assistant") out.push({ role, content });
  }
  return out.slice(-24);
}

app.post("/api/study-coach", async (req, res) => {
  const { messages: rawMessages, courseContext: rawContext } = req.body || {};
  const messages = normalizeCoachMessages(rawMessages);
  if (messages.length === 0) {
    return res.status(400).json({ error: "Send at least one user or assistant message" });
  }

  const course =
    typeof rawContext === "string" && rawContext.trim() ? rawContext.trim() : "";
  const systemContent = course
    ? `${STUDY_COACH_SYSTEM}\nThe student says they are focused on: ${course}.`
    : STUDY_COACH_SYSTEM;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.json({ reply: STUDY_COACH_FALLBACK, demo: true });
  }

  try {
    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "system", content: systemContent }, ...messages],
        max_tokens: 1500,
        temperature: 0.65,
      }),
    });

    if (!openaiRes.ok) {
      const detail = await openaiRes.text();
      console.error("OpenAI error", openaiRes.status, detail);
      return res.status(502).json({ error: "Study coach is temporarily unavailable" });
    }

    const data = await openaiRes.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || "";
    if (!reply) {
      return res.status(502).json({ error: "Empty coach response" });
    }
    return res.json({ reply });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Study coach failed" });
  }
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`Learnova API running on http://localhost:${port}`);
});
