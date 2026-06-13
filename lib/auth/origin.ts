import "server-only";
import { headers } from "next/headers";

// CSRF defense for server actions / route handlers: verify that the request
// originates from our own site. Next.js server actions are POST-only and this
// origin check rejects cross-site form posts.
export async function assertSameOrigin(): Promise<void> {
  const hdrs = await headers();
  const origin = hdrs.get("origin");
  const host = hdrs.get("host");

  // Same-origin navigations may omit Origin; only reject when it is present
  // and clearly mismatched.
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (host && originHost !== host) {
        throw new Error("Cross-origin verzoek geweigerd.");
      }
    } catch {
      throw new Error("Ongeldige origin.");
    }
  }
}
