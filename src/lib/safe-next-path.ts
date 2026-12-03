/** Allow only same-origin relative paths (no open redirects). */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const t = raw.trim();
  // Browsers treat "/\evil.com" like "//evil.com", so backslashes are refused too.
  if (!t.startsWith("/") || t.startsWith("//") || t.includes("\\") || t.includes("://")) return null;
  return t;
}
