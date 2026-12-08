import { NextRequest } from "next/server";
import { json, requireUser } from "@/lib/api";
import { findOrCreateUser, hashPassword, createSession, publicUser } from "@/lib/auth";
import { getDB, save } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { email, password, name } = body;

  if (!email || !password) {
    return json({ error: "Email and password are required" }, 400);
  }

  const user = findOrCreateUser(String(email), String(password), name ? String(name) : undefined);

  // Validate password for existing users
  const submittedPassword = String(password);
  const passwordIsValid =
    user.password === hashPassword(submittedPassword) ||
    user.password === submittedPassword;

  if (!passwordIsValid) {
    return json({ error: "Invalid email or password" }, 401);
  }

  if (user.password === submittedPassword) {
    user.password = hashPassword(submittedPassword);
    save();
  }

  const token = createSession(user.id);

  return json({ token, user: publicUser(user) });
}

export async function GET(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);
  return json({ user: publicUser(user) });
}

export async function DELETE(req: NextRequest) {
  const user = requireUser(req);
  if (!user) return json({ error: "Not authenticated" }, 401);
  const db = getDB();
  db.sessions = db.sessions.filter((s) => s.userId !== user.id);
  return json({ ok: true });
}
