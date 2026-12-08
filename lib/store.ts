import fs from "fs";
import path from "path";
import { DB } from "./types";
import { seedData } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function loadDB(): DB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      return { ...structuredClone(seedData), ...parsed };
    }
  } catch (e) {
    console.error("Failed to read db.json, reseeding", e);
  }
  return structuredClone(seedData);
}

let db: DB = loadDB();
let dirty = false;

function persist() {
  dirty = true;
  // debounce writes
}

function flushSoon() {
  if (!dirty) return;
  dirty = false;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to persist db.json", e);
  }
}

setInterval(() => {
  if (dirty) {
    dirty = false;
    try {
      if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
    } catch {}
  }
}, 1500);

process.on("exit", () => {
  if (dirty) {
    try {
      if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
    } catch {}
  }
});

export function getDB(): DB {
  return db;
}

export function save() {
  persist();
  flushSoon();
}

export function resetDB() {
  db = structuredClone(seedData);
  save();
  return db;
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
