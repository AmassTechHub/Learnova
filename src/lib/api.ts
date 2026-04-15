import type { SearchHit } from "../types";

const apiBase = import.meta.env.VITE_API_BASE_URL || "";

export async function searchSlides(
  pages: string[],
  query: string
): Promise<SearchHit[]> {
  if (!query.trim()) return [];

  const response = await fetch(`${apiBase}/api/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pages, query }),
  });

  if (!response.ok) {
    throw new Error("Search request failed");
  }

  const data = (await response.json()) as { hits: SearchHit[] };
  return data.hits;
}

export async function sendStudyCoachMessage(
  messages: { role: "user" | "assistant"; content: string }[],
  courseContext?: string
): Promise<{ reply: string; demo?: boolean }> {
  const response = await fetch(`${apiBase}/api/study-coach`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages,
      courseContext: courseContext?.trim() || undefined,
    }),
  });

  if (!response.ok) {
    let message = "Coach request failed";
    try {
      const err = (await response.json()) as { error?: string };
      if (err.error) message = err.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  return (await response.json()) as { reply: string; demo?: boolean };
}
