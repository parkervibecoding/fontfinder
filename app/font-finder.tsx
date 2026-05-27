"use client";

import { useMemo, useState } from "react";

type FontCategory = "sans" | "serif" | "mono" | "display";

export type FontRecord = {
  id: string;
  name: string;
  cssFamily: string;
  category: FontCategory;
  tags: string[];
  downstrokeWidth?: number; // 0–100
  contrast?: number; // 0–100 (vertical vs horizontal)
  xHeight?: number; // 0–100
  serifBracket?: number; // 0–100
};

const FAKE_FONTS: FontRecord[] = [
  {
    id: "geist-sans",
    name: "Geist Sans",
    cssFamily: "var(--font-geist-sans), ui-sans-serif, system-ui",
    category: "sans",
    tags: ["clean", "ui", "modern"],
    downstrokeWidth: 40,
    contrast: 20,
    xHeight: 62,
    serifBracket: 0,
  },
  {
    id: "geist-mono",
    name: "Geist Mono",
    cssFamily: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo",
    category: "mono",
    tags: ["code", "crisp", "technical"],
    downstrokeWidth: 46,
    contrast: 10,
    xHeight: 60,
    serifBracket: 0,
  },
  {
    id: "inter-like",
    name: "System Sans",
    cssFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto",
    category: "sans",
    tags: ["neutral", "readable", "everyday"],
    downstrokeWidth: 42,
    contrast: 18,
    xHeight: 64,
    serifBracket: 0,
  },
  {
    id: "georgia",
    name: "Georgia",
    cssFamily: "Georgia, ui-serif, serif",
    category: "serif",
    tags: ["editorial", "warm", "classic"],
    downstrokeWidth: 56,
    contrast: 52,
    xHeight: 44,
    serifBracket: 72,
  },
  {
    id: "times",
    name: "Times New Roman",
    cssFamily: "\"Times New Roman\", Times, ui-serif, serif",
    category: "serif",
    tags: ["traditional", "formal", "print"],
    downstrokeWidth: 58,
    contrast: 55,
    xHeight: 42,
    serifBracket: 66,
  },
  {
    id: "courier",
    name: "Courier New",
    cssFamily: "\"Courier New\", Courier, ui-monospace, monospace",
    category: "mono",
    tags: ["typewriter", "retro", "code"],
    downstrokeWidth: 52,
    contrast: 8,
    xHeight: 50,
    serifBracket: 0,
  },
  {
    id: "impact",
    name: "Impact",
    cssFamily: "Impact, Haettenschweiler, \"Arial Narrow Bold\", sans-serif",
    category: "display",
    tags: ["bold", "poster", "loud"],
    downstrokeWidth: 78,
    contrast: 5,
    xHeight: 70,
    serifBracket: 0,
  },
  {
    id: "palatino",
    name: "Palatino",
    cssFamily:
      "Palatino, Palatino Linotype, \"Book Antiqua\", ui-serif, serif",
    category: "serif",
    tags: ["bookish", "elegant", "literary"],
    downstrokeWidth: 60,
    contrast: 44,
    xHeight: 46,
    serifBracket: 80,
  },
];

function formatCategory(category: FontCategory) {
  switch (category) {
    case "sans":
      return "Sans";
    case "serif":
      return "Serif";
    case "mono":
      return "Mono";
    case "display":
      return "Display";
  }
}

export function FontFinder({ fonts }: { fonts?: FontRecord[] }) {
  const [selectedCategories, setSelectedCategories] = useState<
    Set<FontCategory>
  >(new Set());
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [previewText, setPreviewText] = useState(
    "Sphinx of black quartz, judge my vow."
  );

  const allFonts = fonts && fonts.length > 0 ? fonts : FAKE_FONTS;

  const [metricRanges, setMetricRanges] = useState({
    downstrokeWidth: { min: 0, max: 100 },
    contrast: { min: 0, max: 100 },
    xHeight: { min: 0, max: 100 },
    serifBracket: { min: 0, max: 100 },
  });

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const font of allFonts) for (const t of font.tags) tags.add(t);
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  }, [allFonts]);

  const filteredFonts = useMemo(() => {
    const hasCategoryFilter = selectedCategories.size > 0;
    const hasTagFilter = selectedTags.size > 0;

    return allFonts.filter((font) => {
      if (hasCategoryFilter && !selectedCategories.has(font.category))
        return false;
      if (hasTagFilter) {
        for (const t of selectedTags) {
          if (!font.tags.includes(t)) return false;
        }
      }
      if (!within(font.downstrokeWidth, metricRanges.downstrokeWidth))
        return false;
      if (!within(font.contrast, metricRanges.contrast)) return false;
      if (!within(font.xHeight, metricRanges.xHeight)) return false;
      if (!within(font.serifBracket, metricRanges.serifBracket)) return false;
      return true;
    });
  }, [allFonts, metricRanges, selectedCategories, selectedTags]);

  const toggleCategory = (cat: FontCategory) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const clearAll = () => {
    setSelectedCategories(new Set());
    setSelectedTags(new Set());
    setMetricRanges({
      downstrokeWidth: { min: 0, max: 100 },
      contrast: { min: 0, max: 100 },
      xHeight: { min: 0, max: 100 },
      serifBracket: { min: 0, max: 100 },
    });
  };

  const activeMetricCount =
    countActiveRange(metricRanges.downstrokeWidth) +
    countActiveRange(metricRanges.contrast) +
    countActiveRange(metricRanges.xHeight) +
    countActiveRange(metricRanges.serifBracket);

  const activeFilterCount =
    selectedCategories.size + selectedTags.size + activeMetricCount;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[260px_1fr]">
        <aside className="md:sticky md:top-8 md:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold tracking-tight text-slate-900">
                  Filters
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {activeFilterCount === 0
                    ? "No filters applied"
                    : `${activeFilterCount} active`}
                </div>
              </div>
              <button
                type="button"
                onClick={clearAll}
                disabled={activeFilterCount === 0}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear
              </button>
            </div>

            <div className="mt-5">
              <div className="text-xs font-semibold text-slate-700">
                Categories
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["sans", "serif", "mono", "display"] as const).map((cat) => {
                  const active = selectedCategories.has(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={[
                        "rounded-full px-3 py-1.5 text-xs font-medium transition",
                        active
                          ? "bg-slate-900 text-white"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      {formatCategory(cat)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <div className="text-xs font-semibold text-slate-700">Tags</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {allTags.map((tag) => {
                  const active = selectedTags.has(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={[
                        "rounded-full px-3 py-1.5 text-xs font-medium transition",
                        active
                          ? "bg-slate-900 text-white"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="text-xs font-semibold text-slate-700">
                Granular (0–100)
              </div>
              <div className="mt-3 space-y-4">
                <RangeFilter
                  label="Downstroke width"
                  value={metricRanges.downstrokeWidth}
                  onChange={(v) =>
                    setMetricRanges((prev) => ({ ...prev, downstrokeWidth: v }))
                  }
                />
                <RangeFilter
                  label="Contrast (vertical vs horizontal)"
                  value={metricRanges.contrast}
                  onChange={(v) =>
                    setMetricRanges((prev) => ({ ...prev, contrast: v }))
                  }
                />
                <RangeFilter
                  label="x-height"
                  value={metricRanges.xHeight}
                  onChange={(v) =>
                    setMetricRanges((prev) => ({ ...prev, xHeight: v }))
                  }
                />
                <RangeFilter
                  label="Serif bracket"
                  value={metricRanges.serifBracket}
                  onChange={(v) =>
                    setMetricRanges((prev) => ({ ...prev, serifBracket: v }))
                  }
                />
              </div>
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="text-sm font-semibold tracking-tight text-slate-900">
                  Fonts
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Showing {filteredFonts.length} of {allFonts.length}
                </div>
              </div>
              <label className="w-full sm:w-[360px]">
                <div className="text-xs font-semibold text-slate-700">
                  Preview text
                </div>
                <input
                  value={previewText}
                  onChange={(e) => setPreviewText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
                  placeholder="Type something…"
                />
              </label>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFonts.map((font) => (
              <article
                key={font.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {font.name}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {formatCategory(font.category)}
                    </div>
                  </div>
                </div>

                <div
                  className="mt-4 text-xl leading-snug text-slate-900"
                  style={{ fontFamily: font.cssFamily }}
                >
                  {previewText || "Preview"}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {font.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function within(value: number | undefined, range: { min: number; max: number }) {
  if (typeof value !== "number") return true;
  return value >= range.min && value <= range.max;
}

function countActiveRange(range: { min: number; max: number }) {
  return range.min !== 0 || range.max !== 100 ? 1 : 0;
}

function RangeFilter({
  label,
  value,
  onChange,
}: {
  label: string;
  value: { min: number; max: number };
  onChange: (next: { min: number; max: number }) => void;
}) {
  const min = Math.min(value.min, value.max);
  const max = Math.max(value.min, value.max);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-xs font-medium text-slate-700">{label}</div>
        <div className="tabular-nums text-[11px] text-slate-500">
          {min}–{max}
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <label className="block">
          <div className="sr-only">Min</div>
          <input
            type="range"
            min={0}
            max={100}
            value={min}
            onChange={(e) => onChange({ min: Number(e.target.value), max })}
            className="w-full"
          />
        </label>
        <label className="block">
          <div className="sr-only">Max</div>
          <input
            type="range"
            min={0}
            max={100}
            value={max}
            onChange={(e) => onChange({ min, max: Number(e.target.value) })}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}

