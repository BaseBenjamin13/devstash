import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import authConfig from "@/auth.config";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  ...authConfig,
  callbacks: {
    session({ session, token }) {
      // With the JWT strategy, `token.sub` holds the database user id.
      if (token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});
