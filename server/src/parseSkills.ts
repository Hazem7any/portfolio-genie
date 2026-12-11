export type SuggestedSkill = {name: string; category: "Core" | "Technical" | "Creative" | "Tools"};

const categories: Record<string, SuggestedSkill["category"]> = {
  core: "Core", fundamental: "Core", fundamentals: "Core", general: "Core", soft: "Core",
  technical: "Technical", technology: "Technical", hard: "Technical", tech: "Technical",
  creative: "Creative", design: "Creative", creativity: "Creative",
  tools: "Tools", tool: "Tools", software: "Tools"
};

/** Parse genuine model output without fabricating missing skills. */
export function parseSuggestedSkills(raw: string, existing: string[]): SuggestedSkill[] {
  const seen = new Set(existing.map(s => s.trim().toLocaleLowerCase()));
  const result: SuggestedSkill[] = [];
  let lines: string[] = raw.replace(/```(?:json|text)?/gi, "").split(/\r?\n/);
  // Some models return JSON rather than the requested newline-delimited format.
  try {
    const json = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, "").trim());
    const entries = Array.isArray(json) ? json : Array.isArray(json?.skills) ? json.skills : [];
    if (entries.length) lines = entries.map((v: unknown) => {
      if (!v || typeof v !== "object") return "";
      const item = v as Record<string,unknown>;
      return `${typeof item.name === "string" ? item.name : ""}|${typeof item.category === "string" ? item.category : ""}`;
    });
  } catch { /* Plain-text responses are expected. */ }
  for (let line of lines) {
    line = line.trim().replace(/^[-*•]+\s*/, "").replace(/^\d+[.)]\s*/, "").replace(/^\*{1,2}|\*{1,2}$/g, "");
    const pieces = line.split(/\s*[|｜]\s*/);
    if (pieces.length !== 2) continue;
    const name = pieces[0].trim().replace(/^\*+|\*+$/g, "");
    const normalized = pieces[1].trim().replace(/^\*+|\*+$/g, "").toLowerCase();
    const category = categories[normalized];
    if (!name || name.length < 2 || name.length > 65 || !category) continue;
    const id = name.toLocaleLowerCase();
    if (seen.has(id)) continue;
    seen.add(id); result.push({name,category});
    if (result.length === 8) break;
  }
  return result;
}
