type GeminiReply = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { message?: string; status?: string };
};

/** Calls Google Gemini from the server only so the API key never reaches the browser. */
export async function askModel(system: string, user: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("AI_NOT_CONFIGURED");

  const model = process.env.AI_MODEL?.trim() || "gemini-3.5-flash-lite";
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) throw new Error("AI_INVALID_MODEL");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 700,
        },
      }),
    });

    if (!response.ok) {
      // Never log provider error bodies or secret credentials.
      if (response.status === 400) throw new Error("AI_BAD_REQUEST");
      if (response.status === 401 || response.status === 403) throw new Error("AI_AUTH_ERROR");
      if (response.status === 404) throw new Error("AI_MODEL_UNAVAILABLE");
      if (response.status === 429) throw new Error("AI_RATE_LIMIT");
      throw new Error("AI_PROVIDER_UNAVAILABLE");
    }

    const data = (await response.json()) as GeminiReply;
    const first = data.candidates?.[0];
    const result = (first?.content?.parts || [])
      .map((part) => part.text || "")
      .join("")
      .trim();
    if (!result) throw new Error("AI_EMPTY_RESPONSE");
    return result;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw new Error("AI_TIMEOUT");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
