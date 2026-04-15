import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, SendHorizontal, Sparkles } from "lucide-react";
import { sendStudyCoachMessage } from "../lib/api";
import type { ChatMessage } from "../types";

const SUGGESTIONS = [
  "How should I structure a week to master calculus?",
  "I freeze on math exams—what should I change?",
  "How do I get better at proofs for a real analysis course?",
  "Give me a plan to catch up mid-semester without burning out.",
];

function AskAiPage() {
  const [courseContext, setCourseContext] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoBanner, setDemoBanner] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const nextThread = [...messages, userMsg];
    setMessages(nextThread);
    setInput("");
    setLoading(true);

    try {
      const payload = nextThread.map(({ role, content }) => ({ role, content }));
      const { reply, demo } = await sendStudyCoachMessage(
        payload,
        courseContext.trim() || undefined
      );
      setDemoBanner(Boolean(demo));
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ask-ai-page">
      <header className="ask-ai-header">
        <div>
          <h1 className="ask-ai-title">Study coach</h1>
          <p className="muted" style={{ margin: "0.35rem 0 0", maxWidth: "52ch" }}>
            Ask how to approach a course, study math, prepare for exams, or build a
            weekly plan—like chatting with a tutor.
          </p>
        </div>
      </header>

      <div className="ask-ai-grid">
        <section className="panel chat-side">
          <label className="chat-course-label">
            <span>Course or topic (optional)</span>
            <input
              className="input"
              placeholder="e.g. MATH 201 — Linear Algebra"
              value={courseContext}
              onChange={(e) => setCourseContext(e.target.value)}
              disabled={loading}
            />
          </label>

          {demoBanner && (
            <p className="demo-banner">
              Demo mode: set <code>OPENAI_API_KEY</code> on the server for full AI
              answers.
            </p>
          )}

          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="chat-empty">
                <Sparkles size={22} className="chat-empty-icon" />
                <p className="muted" style={{ margin: 0 }}>
                  Try a suggestion below or describe your situation.
                </p>
              </div>
            )}
            {messages.map((m, i) => (
              <motion.div
                key={`${i}-${m.role}-${m.content.slice(0, 24)}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`chat-bubble chat-bubble-${m.role}`}
              >
                <span className="chat-bubble-meta">
                  {m.role === "user" ? "You" : "Coach"}
                </span>
                <div className="chat-bubble-body">{m.content}</div>
              </motion.div>
            ))}
            {loading && (
              <div className="chat-bubble chat-bubble-assistant chat-bubble-pending">
                <Loader2 className="spin" size={18} aria-hidden />
                <span>Thinking…</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && <p className="chat-error">{error}</p>}

          <div className="chat-composer">
            <textarea
              className="input chat-textarea"
              rows={3}
              placeholder="Ask anything about mastering this course…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
            />
            <button
              type="button"
              className="btn btn-primary chat-send"
              disabled={loading || !input.trim()}
              onClick={() => void send(input)}
            >
              <SendHorizontal size={18} />
              Send
            </button>
          </div>
        </section>

        <aside className="panel chat-tips">
          <h3 style={{ margin: "0 0 0.5rem" }}>Quick prompts</h3>
          <p className="muted" style={{ margin: "0 0 0.75rem", fontSize: "0.9rem" }}>
            Tap to send—edit the course field first if you want tailored advice.
          </p>
          <div className="suggestion-chips">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                className="suggestion-chip"
                disabled={loading}
                onClick={() => void send(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AskAiPage;
