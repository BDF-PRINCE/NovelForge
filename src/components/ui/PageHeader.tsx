import { cn } from "@/lib/utils";

/** Scholium's page header: title and subtitle on the left, actions right. */
export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "page-header flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-1",
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-[20px] font-semibold leading-tight text-parchment-50">{title}</h1>
        <p className="mt-1 max-w-[620px] text-[13px] leading-relaxed text-parchment-400">
          {description}
        </p>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
