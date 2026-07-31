export const SESSION_COOKIE = "sema_session";

// Deriva um token de sessão a partir da senha de acesso, para não gravar a
// senha em texto puro no cookie do navegador. Funciona tanto no runtime
// Edge (middleware) quanto no runtime Node (route handlers).
export async function getExpectedSessionToken(): Promise<string> {
  const password = process.env.ACCESS_PASSWORD ?? "";
  const data = new TextEncoder().encode(`sema-sess:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
