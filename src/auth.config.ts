import GitHub from "next-auth/providers/github";
import type { NextAuthConfig } from "next-auth";

// Edge-safe config: no adapter or Prisma imports, so the proxy can use it.
export default {
  providers: [GitHub],
} satisfies NextAuthConfig;
