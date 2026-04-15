type ChatTurn = { role?: string; content?: unknown };
type RequestBody = { messages?: unknown; courseContext?: unknown };
type ApiRequest = { method?: string; body?: RequestBody };
type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
};

const SYSTEM =
  "You are Learnova Study Coach, a patient expert tutor. Help students master courses—especially mathematics and other STEM—with concrete study strategies, practice routines, and step-by-step reasoning when they ask how to approach a topic. Be concise and actionable. Use short sections or bullet lists when helpful. If essential details are missing (exam date, syllabus, weak areas), ask one clarifying question at the end. Do not claim to know their institution's policies or unseen assignments.";

const FALLBACK_REPLY =
  "Add OPENAI_API_KEY in Vercel (Project → Settings → Environment Variables) or in Learnova/server `.env` when using the local API. Until then: (1) list 3–5 learning outcomes for the course, (2) study 45–60 minutes daily with mixed practice—not only rereading, (3) for math, alternate textbook examples with closed-book retries, (4) use spaced review (Anki or a simple calendar), (5) after each session, write one sentence on what was hard.";

function normalizeMessages(raw: unknown): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(raw)) return [];
  const out: { role: "user" | "assistant"; content: string }[] = [];
  for (const item of raw) {
    const m = item as ChatTurn;
    const role = m.role;
    const content = typeof m.content === "string" ? m.content.trim() : "";
    if (!content) continue;
    if (role === "user" || role === "assistant") {
      out.push({ role, content });
    }
  }
  return out.slice(-24);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages: rawMessages, courseContext: rawContext } = req.body || {};
  const messages = normalizeMessages(rawMessages);
  if (messages.length === 0) {
    return res.status(400).json({ error: "Send at least one user or assistant message" });
  }

  const course =
    typeof rawContext === "string" && rawContext.trim() ? rawContext.trim() : "";
  const systemContent = course ? `${SYSTEM}\nThe student says they are focused on: ${course}.` : SYSTEM;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({ reply: FALLBACK_REPLY, demo: true });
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

    const data = (await openaiRes.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content?.trim() || "";
    if (!reply) {
      return res.status(502).json({ error: "Empty coach response" });
    }
    return res.status(200).json({ reply });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Study coach failed" });
  }
}
