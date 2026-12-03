/** "Lumina" wordmark (Playfair, as on the retail site) with a small TRADE tag to mark the B2B portal. */
export function BrandWordmark({
  tone = "dark",
  tag = "Trade",
  size = "md",
}: {
  tone?: "dark" | "light";
  tag?: string | null;
  size?: "md" | "lg";
}) {
  const light = tone === "light";
  return (
    <span className="inline-flex items-center gap-2 leading-none">
      <span
        className={`brand-mark ${size === "lg" ? "text-[26px]" : "text-[21px]"} ${light ? "text-white" : "text-ink"}`}
      >
        Lumina
      </span>
      {tag ? (
        <span className={`brand-tag ${light ? "border-white/25 text-white/60" : "border-ink/20 text-muted-foreground"}`}>
          {tag}
        </span>
      ) : null}
    </span>
  );
}
