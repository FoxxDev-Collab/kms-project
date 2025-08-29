import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./db";
import { compare } from "bcryptjs";
import { z } from "zod";
import logger from "./logger";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  adapter: PrismaAdapter(prisma),
  session: {
    // Credentials provider requires JWT strategy in Auth.js v5
    strategy: "jwt",
    // 8 hours absolute
    maxAge: 8 * 60 * 60,
  },
  // Harden cookie configuration (host-only, secure, httpOnly)
  cookies: {
    sessionToken: {
      name: "kms.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/", // required for __Host- prefix
        // In dev on http://localhost, Secure cookies won't be set by the browser.
        // Keep Secure only in production.
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user && user.id) {
        token.sub = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token?.sub) {
        // Attach the user id to session for server/client consumption
        (session.user as any).id = token.sub;
      }
      return session;
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const schema = z.object({
          email: z.string().email(),
          password: z.string().min(1),
        });
        const parsed = schema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.hash) {
          logger.warn("auth:authorize failed - user missing or no hash", { email });
          // audit failed login without user context
          await prisma.auditEvent.create({
            data: {
              userId: null,
              action: "login_failed",
              object: `User:${email}`,
              meta: JSON.stringify({ reason: "user_not_found_or_no_hash" }),
            },
          });
          return null;
        }
        const ok = await compare(password, user.hash);
        if (!ok) {
          logger.warn("auth:authorize failed - bad credentials", { userId: user.id });
          await prisma.auditEvent.create({
            data: {
              userId: user.id,
              action: "login_failed",
              object: `User:${user.id}`,
              meta: JSON.stringify({ reason: "bad_credentials" }),
            },
          });
          return null;
        }
        logger.info("auth:authorize success", { userId: user.id });
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  // You must set NEXTAUTH_SECRET in your .env
  trustHost: true,
  // Emit detailed debug logs in development
  debug: process.env.NODE_ENV === "development",
  events: {
    signIn: async ({ user }) => {
      try {
        logger.info("auth:event signIn", { userId: user?.id });
        await prisma.auditEvent.create({
          data: {
            userId: user?.id ?? null,
            action: "login_success",
            object: user?.id ? `User:${user.id}` : "User:unknown",
            meta: null,
          },
        });
      } catch {}
    },
    signOut: async (evt) => {
      try {
        const userId = ("token" in evt ? evt.token?.sub : null) ?? null;
        logger.info("auth:event signOut", { userId });
        await prisma.auditEvent.create({
          data: {
            userId,
            action: "logout",
            object: userId ? `User:${userId}` : "User:unknown",
            meta: null,
          },
        });
      } catch {}
    },
    session: async ({ session }) => {
      try {
        const userId = session?.user?.id ?? null;
        logger.debug("auth:event session", { userId, hasUser: !!session?.user });
        await prisma.auditEvent.create({
          data: {
            userId,
            action: "session_issued",
            object: userId ? `User:${userId}` : "User:unknown",
            meta: null,
          },
        });
      } catch {}
    },
  },
});

