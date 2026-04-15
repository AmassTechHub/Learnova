type RequestBody = { level?: string };
type ApiRequest = { method?: string; body?: RequestBody };
type ApiResponse = { status: (code: number) => ApiResponse; json: (data: unknown) => void };

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { level = "balanced" } = req.body || {};
  const presets: Record<string, { focusMinutes: number; breakMinutes: number }> =
    {
      light: { focusMinutes: 25, breakMinutes: 5 },
      balanced: { focusMinutes: 45, breakMinutes: 15 },
      deep: { focusMinutes: 60, breakMinutes: 15 },
    };

  const preset = presets[level] || presets.balanced;
  return res.status(200).json({ preset });
}
