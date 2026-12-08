import { NextRequest } from "next/server";
import { getUserByToken } from "./auth";
import { User } from "./types";

export function getToken(req: NextRequest): string | undefined {
  const header = req.headers.get("authorization");
  if (header && header.startsWith("Bearer ")) return header.slice(7);
  const cookie = req.cookies.get("token")?.value;
  if (cookie) return cookie;
  const q = req.nextUrl.searchParams.get("token");
  if (q) return q;
  return undefined;
}

export function requireUser(req: NextRequest): User | null {
  return getUserByToken(getToken(req));
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
