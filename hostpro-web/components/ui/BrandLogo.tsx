/**
 * Host Pro — logotype officiel (kit logo, public/brand/).
 * `tone="light"` : version prune + or, à poser sur fond clair (défaut).
 * `tone="dark"`  : version crème + or clair, à poser sur fond sombre.
 * Le SVG est recadré au plus près des lettres : `height` = hauteur visible.
 */
const RATIO = 4059 / 797;

export function BrandLogo({
  height = 24,
  tone = "light",
  className,
  priority = false,
}: {
  height?: number;
  tone?: "light" | "dark";
  className?: string;
  priority?: boolean;
}) {
  const src = tone === "dark" ? "/brand/hostpro-logo-dark.svg?v=6" : "/brand/hostpro-logo.svg?v=6";
  const width = Math.round(height * RATIO);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Host Pro"
      width={width}
      height={height}
      draggable={false}
      fetchPriority={priority ? "high" : undefined}
      className={className}
      style={{ display: "block", width, height, userSelect: "none" }}
    />
  );
}
