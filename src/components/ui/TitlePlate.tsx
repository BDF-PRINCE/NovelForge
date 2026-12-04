import { cn } from "@/lib/utils";

/** Placeholder cover for a title with no artwork: its initials on an
 * accent-tinted plate. The angle varies with the title so rows differ. */
export function TitlePlate({
  title,
  source,
  className,
}: {
  title: string;
  source: string;
  className?: string;
}) {
  const angle = 110 + (hash(`${title}·${source}`) % 6) * 25;
  return (
    <div
      className={cn("title-plate", className)}
      style={{ "--plate-angle": `${angle}deg` } as React.CSSProperties}
      aria-hidden="true"
    >
      {initials(title)}
    </div>
  );
}

function hash(value: string): number {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) >>> 0;
  }
  return result;
}

function initials(title: string): string {
  const words = title
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "NF";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
