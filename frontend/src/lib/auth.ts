import { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { Role, User } from "@/types/api";
import { apiFetch } from "./api";

export const authOptions: NextAuthOptions = {
  // The session cookie uses the NextAuth defaults: encrypted, httpOnly, SameSite=Lax, and
  // Secure whenever NEXTAUTH_URL is https.
  session: { strategy: "jwt", maxAge: 24 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize(credentials) {
        const res = await apiFetch("/auth/login", {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: credentials?.username,
            password: credentials?.password,
          }),
        });

        if (res.status === 401 || res.status === 422) return null;
        if (!res.ok) throw new Error("API_UNAVAILABLE");

        const body: { accessToken: string; user: User } = await res.json();
        return { ...body.user, accessToken: body.accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.user = { id: user.id, username: user.username, role: user.role };
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // The access token is deliberately left out: it stays in the encrypted, httpOnly cookie.
    session({ session, token }) {
      session.user = token.user;
      return session;
    },
  },
};

/** For Route Handlers: returns a 401 or 403 response unless the user has the role. */
export async function denyUnlessRole(role: Role): Promise<Response | null> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "Please log in to continue." } },
      { status: 401 },
    );
  }
  if (session.user.role !== role) {
    return Response.json(
      { error: { code: "FORBIDDEN", message: `Only ${role} accounts can do this.` } },
      { status: 403 },
    );
  }
  return null;
}
