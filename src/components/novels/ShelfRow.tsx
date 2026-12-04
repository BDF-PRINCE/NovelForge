import { ArrowRight, BookOpen, Globe2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { TitlePlate } from "@/components/ui/TitlePlate";

export interface ShelfItem {
  id: string;
  title: string;
  tags: string[];
  description: string;
  chapters?: string;
  source?: string;
  cover?: string;
  coverSeed?: string;
  actionLabel?: string;
  onSelect: () => void;
}

export function ShelfRow({ item, index }: { item: ShelfItem; index: number }) {
  return (
    <article
      className={cn(
        "flex items-start gap-4 border-b border-ink-700 py-[7px]",
        index === 0 && "border-t border-ink-700 pt-[12px]",
      )}
    >
      {item.cover ? (
        <img
          src={item.cover}
          alt=""
          className="h-[110px] w-[115px] shrink-0 rounded-[5px] object-cover"
          loading="lazy"
        />
      ) : (
        <TitlePlate
          title={item.title}
          source={item.coverSeed ?? item.title}
          className="h-[110px] w-[115px] rounded-[5px]"
        />
      )}

      <div className="min-w-0 flex-1 pt-[6px]">
        <h3 className="selectable truncate font-display text-[23px] leading-[1.05] text-parchment-50">
          {item.title}
        </h3>
        {item.tags.length > 0 && (
          <div className="mt-[9px] flex flex-wrap gap-x-4 gap-y-1 text-[15px] leading-none text-parchment-400">
            {item.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}
        <p className="mt-[9px] line-clamp-2 max-w-[700px] text-[16px] leading-[1.42] text-parchment-400">
          {item.description}
        </p>
      </div>

      <div className="flex h-[110px] w-[200px] shrink-0 flex-col items-stretch justify-between pt-[5px]">
        <div className="flex items-center justify-between gap-3 text-[15px] text-parchment-400">
          {item.chapters ? (
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-[13px] w-[13px]" strokeWidth={1.6} />
              {item.chapters}
            </span>
          ) : (
            <span />
          )}
          {item.source ? (
            <span className="flex items-center gap-1.5 text-parchment-200">
              <Globe2 className="h-[13px] w-[13px]" strokeWidth={1.6} />
              {item.source}
            </span>
          ) : (
            <span />
          )}
        </div>

        <button
          type="button"
          onClick={item.onSelect}
          className="ml-auto flex h-[35px] w-[90px] items-center justify-center gap-1.5 rounded-[4px] border border-ink-600 bg-ink-850 text-[15px] text-parchment-200 transition-colors hover:border-vermilion-600 hover:bg-vermilion-900 hover:text-parchment-50"
        >
          {item.actionLabel ?? "Select"}
          <ArrowRight className="h-[13px] w-[13px]" strokeWidth={1.6} />
        </button>
      </div>
    </article>
  );
}
