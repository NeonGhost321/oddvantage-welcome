import { createServerFn } from "@tanstack/react-start";

export const askVantage = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const prompt =
      typeof input === "object" && input && "prompt" in input
        ? String((input as { prompt: unknown }).prompt)
        : "";
    const clean = prompt.trim().slice(0, 600);
    if (clean.length < 2) throw new Error("Ask a question first.");
    return { prompt: clean };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "AI is not available right now." };

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 280,
        temperature: 0.4,
        messages: [
          {
            role: "system",
            content:
              "You are the ODD-Vantage research assistant. Explain sports probabilities versus market prices in plain English. Never guarantee an outcome. Never say sure win, fixed, lock, or 100%. Mention uncertainty. Keep answers under 120 words. The reader is 18+.",
          },
          { role: "user", content: data.prompt },
        ],
      }),
    });

    if (!res.ok) return { ok: false as const, error: `Assistant unavailable (${res.status}).` };
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = body.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) return { ok: false as const, error: "No answer came back." };
    return { ok: true as const, text };
  });
