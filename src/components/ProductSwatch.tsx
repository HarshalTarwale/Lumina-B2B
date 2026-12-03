/** Lumina fabric / frame colours, matched from product names like "… — Graphite / White frame". */
const COLOURS: [RegExp, string][] = [
  [/sky\s*blue/i, "#a9c3dc"],
  [/graphite/i, "#2f3640"],
  [/cream/i, "#ece3d0"],
  [/white/i, "#f7f7f5"],
];

function matchColour(text: string | undefined): string | null {
  if (!text) return null;
  for (const [re, hex] of COLOURS) if (re.test(text)) return hex;
  return null;
}

/**
 * Small square tile previewing a product: pleated honeycomb fabric in its colour inside its frame colour.
 * Products with no colour in the name (kits, guides…) get a neutral tile with an icon.
 */
export function ProductSwatch({ name, size = 44 }: { name: string; size?: number }) {
  const [fabricPart, framePart] = name.split("/");
  const fabric = matchColour(fabricPart?.split("—")[1] ?? fabricPart);
  const frame = matchColour(framePart) ?? (fabric ? "#2f3640" : null);

  if (!fabric) {
    return (
      <span
        aria-hidden
        className="inline-flex shrink-0 items-center justify-center rounded-[8px] border border-border bg-muted text-muted-foreground"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M4.5 8 12 4l7.5 4L12 12z" />
          <path d="M4.5 8v8L12 20l7.5-4V8M12 12v8" />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className="inline-block shrink-0 rounded-[8px] border border-border p-[3px]"
      style={{ width: size, height: size, background: frame ?? "#2f3640" }}
    >
      <span
        className="block h-full w-full rounded-[4px]"
        style={{
          backgroundColor: fabric,
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(0,0,0,0.10) 0 1px, transparent 1px 4px)",
        }}
      />
    </span>
  );
}
