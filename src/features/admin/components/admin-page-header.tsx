import type { ReactNode } from "react";

type AdminPageHeaderProps = {
  title: string;
  description?: string;
  /** Optional “how this works” callout shown under the description. */
  help?: ReactNode;
  /** Toolbar buttons (right on md+, below title on small screens). */
  actions?: ReactNode;
};

export function AdminPageHeader({
  title,
  description,
  help,
  actions,
}: AdminPageHeaderProps) {
  return (
    <header className="flex shrink-0 flex-col gap-4 border-b border-border pb-4 sm:pb-6 lg:flex-row lg:items-start lg:justify-between">
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
        {help ? <div className="mt-4 w-full">{help}</div> : null}
      </div>
      {actions ? (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-2 lg:w-auto lg:justify-end">
          {actions}
        </div>
      ) : null}
    </header>
  );
}