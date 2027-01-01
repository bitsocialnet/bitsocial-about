import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

/** Keeps the long explanation one click away. `topic` tells screen readers what it is about. */
export default function ReadMore({ children, topic }: { children: ReactNode; topic: string }) {
  const { t } = useTranslation();

  return (
    <details className="group/more mt-2">
      <summary className="touch-target inline-flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-md py-1 font-display text-sm font-semibold text-foreground/85 transition-colors hover:text-link-emphasis focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        {t("home.readMore")}
        <span className="sr-only">: {topic}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 transition-transform duration-300 group-open/more:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="space-y-3 pt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
        {children}
      </div>
    </details>
  );
}
