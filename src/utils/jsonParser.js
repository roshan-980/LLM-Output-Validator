export const parseJsonSafely = (value) => {
  if (!value || typeof value !== "string") {
    return { ok: false, data: null, error: "Response was empty or not a string" };
  }

  const cleaned = value
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return { ok: true, data: JSON.parse(cleaned), error: null };
  } catch (firstError) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start !== -1 && end !== -1 && end > start) {
      try {
        return { ok: true, data: JSON.parse(cleaned.slice(start, end + 1)), error: null };
      } catch {
        return { ok: false, data: null, error: firstError.message };
      }
    }

    return { ok: false, data: null, error: firstError.message };
  }
};
