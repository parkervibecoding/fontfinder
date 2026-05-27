import { FontFinder } from "./font-finder";
import { getDb } from "../lib/db";

export default async function Home() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, name, category, css_family, tags_json,
              downstroke_width, contrast, x_height, serif_bracket
       FROM fonts
       WHERE classification = 'transitional'
       ORDER BY name ASC`
    )
    .all() as Array<{
    id: string;
    name: string;
    category: string;
    css_family: string;
    tags_json: string;
    downstroke_width: number;
    contrast: number;
    x_height: number;
    serif_bracket: number;
  }>;

  const fonts = rows.map((r) => ({
    id: r.id,
    name: r.name,
    // seeded rows are currently all serif
    category: "serif" as "serif",
    cssFamily: r.css_family,
    tags: safeParseJsonArray(r.tags_json),
    downstrokeWidth: Number(r.downstroke_width),
    contrast: Number(r.contrast),
    xHeight: Number(r.x_height),
    serifBracket: Number(r.serif_bracket),
  }));

  return (
    <main className="min-h-screen bg-white px-6 py-14 text-slate-900">
      <header className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-slate-50/60 p-10">
        <h1 className="text-balance text-5xl font-semibold tracking-tight">
          FontFinder
        </h1>
        <h2 className="mt-4 text-pretty text-lg font-normal text-slate-600">
          Discover typefaces by aesthetic characteristics.
        </h2>
      </header>

      <div className="mt-10">
        <FontFinder fonts={fonts} />
      </div>
    </main>
  );
}

function safeParseJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}