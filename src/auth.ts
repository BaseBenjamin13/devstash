import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import authConfig from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { signInSchema } from "@/lib/validations/auth";

const credentials = Credentials({
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },
  async authorize(input) {
    const parsed = signInSchema.safeParse(input);
    if (!parsed.success) return null;

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, name: true, email: true, image: true, password: true },
    });
    // OAuth-only users have no password and can't sign in this way.
    if (!user?.password) return null;

    const valid = await bcrypt.compare(parsed.data.password, user.password);
    if (!valid) return null;

    return { id: user.id, name: user.name, email: user.email, image: user.image };
  },
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  ...authConfig,
  // Swap the edge-safe Credentials placeholder for the real one.
  providers: [
    ...authConfig.providers.filter(
      (provider) => typeof provider === "function" || provider.id !== "credentials",
    ),
    credentials,
  ],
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
