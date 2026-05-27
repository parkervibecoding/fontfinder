import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

export type FontRow = {
  id: string;
  name: string;
  classification: "transitional";
  category: "serif";
  css_family: string;
  tags_json: string;
  downstroke_width: number;
  contrast: number;
  x_height: number;
  serif_bracket: number;
  created_at: string;
};

let dbSingleton: import("better-sqlite3").Database | null = null;

export function getDb() {
  if (dbSingleton) return dbSingleton;

  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });

  const dbPath = path.join(dataDir, "fontfinder.sqlite");
  const db = new Database(dbPath);

  db.pragma("journal_mode = WAL");

  db.exec(`
    CREATE TABLE IF NOT EXISTS fonts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      classification TEXT NOT NULL,
      category TEXT NOT NULL,
      css_family TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      downstroke_width INTEGER NOT NULL DEFAULT 50,
      contrast INTEGER NOT NULL DEFAULT 50,
      x_height INTEGER NOT NULL DEFAULT 50,
      serif_bracket INTEGER NOT NULL DEFAULT 50,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE INDEX IF NOT EXISTS idx_fonts_classification ON fonts(classification);
    CREATE INDEX IF NOT EXISTS idx_fonts_category ON fonts(category);
  `);

  // Lightweight migrations for older DB files.
  const columns = db
    .prepare("PRAGMA table_info(fonts)")
    .all()
    .map((c: any) => String(c.name));

  if (!columns.includes("downstroke_width")) {
    db.exec("ALTER TABLE fonts ADD COLUMN downstroke_width INTEGER NOT NULL DEFAULT 50");
  }
  if (!columns.includes("contrast")) {
    db.exec("ALTER TABLE fonts ADD COLUMN contrast INTEGER NOT NULL DEFAULT 50");
  }
  if (!columns.includes("x_height")) {
    db.exec("ALTER TABLE fonts ADD COLUMN x_height INTEGER NOT NULL DEFAULT 50");
  }
  if (!columns.includes("serif_bracket")) {
    db.exec("ALTER TABLE fonts ADD COLUMN serif_bracket INTEGER NOT NULL DEFAULT 50");
  }

  dbSingleton = db;
  return db;
}

