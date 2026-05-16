import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "admin" | "staff";
      businessName?: string;
      businessLogo?: string;
      businessAddress?: string;
      businessPhone?: string;
    } & DefaultSession["user"];
  }

  interface User {
    role?: "admin" | "staff";
    businessName?: string;
    businessLogo?: string;
    businessAddress?: string;
    businessPhone?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "admin" | "staff";
    businessName?: string;
    businessLogo?: string;
    businessAddress?: string;
    businessPhone?: string;
  }
}
