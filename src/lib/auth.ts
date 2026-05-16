import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import User from "@/models/User";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const forwardedFor = request.headers.get("x-forwarded-for") ?? "local";
        if (!checkRateLimit(`${forwardedFor}:${parsed.data.email}`)) return null;

        await connectDB();
        const user = await User.findOne({ email: parsed.data.email.toLowerCase() })
          .select("+password")
          .lean();

        if (!user?.password) return null;
        const passwordMatches = await bcrypt.compare(parsed.data.password, user.password);
        if (!passwordMatches) return null;

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          businessName: user.businessName ?? undefined,
          businessLogo: user.businessLogo ?? undefined,
          businessAddress: user.businessAddress ?? undefined,
          businessPhone: user.businessPhone ?? undefined,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "admin";
        token.businessName = user.businessName;
        token.businessLogo = user.businessLogo;
        token.businessAddress = user.businessAddress;
        token.businessPhone = user.businessPhone;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id ?? "";
      session.user.role = token.role ?? "admin";
      session.user.businessName = token.businessName;
      session.user.businessLogo = token.businessLogo;
      session.user.businessAddress = token.businessAddress;
      session.user.businessPhone = token.businessPhone;
      return session;
    },
  },
  trustHost: true,
});
