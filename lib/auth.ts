import crypto from "crypto";
import { getDB, uid, save } from "./store";
import { User } from "./types";

const SECRET = "demo-jwt-secret-change-me";

export function hashPassword(pw: string) {
  return crypto.createHash("sha256").update(pw).digest("hex");
}

export function signToken(userId: string, role: string) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ sub: userId, role, iat: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${sig}`;
}

export function createSession(userId: string) {
  const token = signToken(userId, userRole(userId));
  const db = getDB();
  db.sessions = db.sessions.filter((s) => s.userId !== userId);
  db.sessions.push({ token, userId, createdAt: new Date().toISOString() });
  save();
  return token;
}

export function userRole(userId: string) {
  const db = getDB();
  return db.users.find((u) => u.id === userId)?.role || "STUDENT";
}

export function getUserByToken(token?: string): User | null {
  if (!token) return null;
  const db = getDB();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) || null;
}

export function findOrCreateUser(email: string, password: string, name?: string) {
  const db = getDB();
  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) return existing;
  const user: User = {
    id: uid("usr"),
    email: email.toLowerCase(),
    password: hashPassword(password),
    name: name || email.split("@")[0],
    role: "STUDENT",
    skills: [],
    goalSkills: [],
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  save();
  return user;
}

export function publicUser(u: User) {
  return { id: u.id, email: u.email, name: u.name, role: u.role, skills: u.skills, goalSkills: u.goalSkills };
}
