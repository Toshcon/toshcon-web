export function isSameOriginLogin(origin: string | null, contentType: string | null, expectedUrl: string) {
  if (!origin || contentType?.split(";")[0]?.trim().toLowerCase() !== "application/json") return false;
  try { return new URL(origin).origin === new URL(expectedUrl).origin; }
  catch { return false; }
}
