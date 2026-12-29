import type { User as ApiUser } from "./api";

declare module "next-auth" {
  interface Session {
    user: ApiUser;
  }
  interface User extends ApiUser {
    accessToken: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    user: ApiUser;
    accessToken: string;
  }
}
