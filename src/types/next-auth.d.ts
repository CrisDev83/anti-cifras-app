import "next-auth";
import type { DefaultSession } from "next-auth";
import type { JWT } from "next-auth/jwt";

export type UserPlan = "free" | "pro";

declare module "next-auth" {
  interface Session {
    user: {
      plan?: UserPlan;
      isTester?: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    plan?: UserPlan;
  }
}
