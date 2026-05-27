import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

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

const columns = db
  .prepare("PRAGMA table_info(fonts)")
  .all()
  .map((c) => String(c.name));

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

// Transitional serif seeds — intentionally many similar entries.
// Note: many are "names" you can later map to real webfont files.
const fonts = [
  seed("baskerville", "Baskerville", ["baskerville", "book", "warm"], m(54, 68, 46, 62)),
  seed("new-baskerville", "New Baskerville", ["baskerville", "editorial"], m(52, 70, 48, 60)),
  seed("itc-new-baskerville", "ITC New Baskerville", [
    "baskerville",
    "editorial",
    "premium",
  ], m(56, 72, 44, 66)),
  seed("baskerville-old-face", "Baskerville Old Face", [
    "baskerville",
    "classic",
  ], m(58, 67, 42, 70)),
  seed("baskerville-10-pro", "Baskerville 10 Pro", [
    "baskerville",
    "text",
    "bookish",
  ], m(50, 73, 45, 58)),
  seed("baskerville-urw", "URW Baskerville", ["baskerville", "open-source"], m(53, 66, 47, 63)),
  seed("libre-baskerville", "Libre Baskerville", [
    "baskerville",
    "google",
    "readable",
  ], m(49, 74, 50, 55)),
  seed("mrs-eaves", "Mrs Eaves", ["baskerville", "soft", "elegant"], m(47, 61, 52, 78)),
  seed("eaves", "Eaves", ["baskerville", "classic", "book"], m(48, 63, 51, 74)),
  seed("baskervald", "Baskervald", ["baskerville", "revival"], m(55, 69, 43, 64)),
  seed("baskerville-display", "Baskerville Display", [
    "baskerville",
    "display",
  ], m(60, 77, 40, 52)),
  seed("baskerville-text", "Baskerville Text", ["baskerville", "text"], m(51, 71, 49, 57)),
  seed("baskerville-semi-bold", "Baskerville SemiBold", [
    "baskerville",
    "strong",
  ], m(63, 70, 44, 60)),
  seed("baskerville-italic", "Baskerville Italic", ["baskerville", "italic"], m(52, 69, 47, 61)),

  seed("times", "Times New Roman (Transitional-ish)", [
    "newspaper",
    "ubiquitous",
    "text",
  ], m(57, 58, 45, 54)),
  seed("plantin", "Plantin", ["transitional", "book", "soft"], m(59, 62, 43, 72)),
  seed("sab-on", "Sabon", ["transitional", "book", "oldworld"], m(53, 64, 44, 76)),
  seed("century-schoolbook", "Century Schoolbook", [
    "transitional",
    "text",
    "readable",
  ], m(61, 55, 41, 68)),
  seed("ionian", "Iowan Old Style (Transitional-ish)", [
    "text",
    "ios",
    "warm",
  ], m(58, 60, 46, 73)),
  seed("constantia", "Constantia (Transitional-ish)", [
    "text",
    "microsoft",
    "modern",
  ], m(62, 52, 48, 64)),
  seed("charter", "Charter (Transitional-ish)", ["text", "sturdy", "ink"], m(64, 49, 47, 59)),
  seed("pt-serif", "PT Serif (Transitional-ish)", ["text", "modern", "clean"], m(55, 51, 52, 56)),
  seed("noto-serif", "Noto Serif (Transitional-ish)", [
    "text",
    "global",
    "neutral",
  ], m(56, 50, 53, 55)),
  seed("source-serif", "Source Serif (Transitional-ish)", [
    "text",
    "adobe",
    "clean",
  ], m(54, 53, 54, 53)),
  seed("merriweather", "Merriweather (Transitional-ish)", [
    "text",
    "friendly",
    "web",
  ], m(52, 48, 56, 50)),
];

const upsert = db.prepare(`
  INSERT INTO fonts (
    id,
    name,
    classification,
    category,
    css_family,
    tags_json,
    downstroke_width,
    contrast,
    x_height,
    serif_bracket
  )
  VALUES (
    @id,
    @name,
    @classification,
    @category,
    @css_family,
    @tags_json,
    @downstroke_width,
    @contrast,
    @x_height,
    @serif_bracket
  )
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    classification = excluded.classification,
    category = excluded.category,
    css_family = excluded.css_family,
    tags_json = excluded.tags_json,
    downstroke_width = excluded.downstroke_width,
    contrast = excluded.contrast,
    x_height = excluded.x_height,
    serif_bracket = excluded.serif_bracket
`);

const tx = db.transaction(() => {
  for (const f of fonts) upsert.run(f);
});
tx();

const count = db
  .prepare(`SELECT COUNT(*) as n FROM fonts WHERE classification = 'transitional'`)
  .get().n;

console.log(
  `Seeded transitional fonts into ${path.relative(process.cwd(), dbPath)}. Count: ${count}`
);

function seed(id, name, tags, metrics) {
  return {
    id,
    name,
    classification: "transitional",
    category: "serif",
    css_family: cssFamilyForName(name),
    tags_json: JSON.stringify(tags),
    downstroke_width: metrics.downstroke_width,
    contrast: metrics.contrast,
    x_height: metrics.x_height,
    serif_bracket: metrics.serif_bracket,
  };
}

function cssFamilyForName(name) {
  // Basic default mapping for live previews until you wire up real webfonts.
  // First tries the display name, then common fallbacks.
  return `"${name}", Baskerville, "Baskerville Old Face", "Times New Roman", Times, ui-serif, serif`;
}

function m(downstroke_width, contrast, x_height, serif_bracket) {
  return { downstroke_width, contrast, x_height, serif_bracket };
}

