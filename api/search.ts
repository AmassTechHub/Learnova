type RequestBody = { pages?: unknown; query?: unknown };
type ApiRequest = { method?: string; body?: RequestBody };
type ApiResponse = { status: (code: number) => ApiResponse; json: (data: unknown) => void };

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { pages, query } = req.body || {};
  if (!Array.isArray(pages) || typeof query !== "string") {
    return res.status(400).json({ error: "Invalid payload" });
  }

  const q = query.trim().toLowerCase();
  if (!q) return res.status(200).json({ hits: [] });

  const hits = pages
    .map((text: unknown, index: number) => ({
      text: String(text || ""),
      page: index + 1,
    }))
    .filter((entry) => entry.text.toLowerCase().includes(q))
    .map((entry) => {
      const lower = entry.text.toLowerCase();
      const at = lower.indexOf(q);
      const start = Math.max(at - 45, 0);
      const end = Math.min(at + q.length + 70, entry.text.length);
      return { page: entry.page, preview: entry.text.slice(start, end).trim() };
    })
    .slice(0, 10);

  return res.status(200).json({ hits });
}
