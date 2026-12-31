import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePrefersReducedMotion } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

interface SwipeRowProps {
  as?: "ol" | "ul";
  /** One `<li>` per item, in the same order as `itemLabels`. */
  children: ReactNode;
  className?: string;
  itemLabels: string[];
  label: string;
  /** Keep the row scrollable on wide screens too, with arrow buttons for mouse users. */
  wide?: boolean;
}

function getItems(row: HTMLElement | null) {
  return row ? Array.from(row.children) : [];
}

/**
 * A sideways row with one item in view and the next one peeking in. Phones always get the row;
 * wider screens fall back to the layout in `className` unless `wide` is set. The scrolling is
 * plain CSS, so it works before and without JavaScript.
 */
export default function SwipeRow({
  as: List = "ul",
  children,
  className,
  itemLabels,
  label,
  wide = false,
}: SwipeRowProps) {
  const { t } = useTranslation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const rowRef = useRef<HTMLUListElement & HTMLOListElement>(null);
  const [visible, setVisible] = useState({ active: 0, atEnd: false, atStart: true });

  const handleScroll = () => {
    const row = rowRef.current;
    if (!row) return;

    const bounds = row.getBoundingClientRect();
    const center = bounds.left + bounds.width / 2;
    const distances = getItems(row).map((item) => {
      const { left, width } = item.getBoundingClientRect();
      return Math.abs(left + width / 2 - center);
    });
    const active = distances.indexOf(Math.min(...distances));
    // scrollLeft counts down from zero in right-to-left languages.
    const scrolled = Math.abs(row.scrollLeft);
    const atStart = scrolled < 8;
    const atEnd = scrolled > row.scrollWidth - row.clientWidth - 8;
    setVisible((current) =>
      current.active === active && current.atStart === atStart && current.atEnd === atEnd
        ? current
        : { active, atEnd, atStart },
    );
  };

  const behavior = prefersReducedMotion ? "auto" : "smooth";

  const showItem = (index: number) => {
    getItems(rowRef.current)[index]?.scrollIntoView({
      behavior,
      block: "nearest",
      inline: "center",
    });
  };

  const showPage = (direction: -1 | 1) => {
    const row = rowRef.current;
    if (!row) return;
    const sign = getComputedStyle(row).direction === "rtl" ? -1 : 1;
    row.scrollBy({ behavior, left: direction * sign * row.clientWidth * 0.8 });
  };

  return (
    <div role="group" aria-label={label}>
      <List
        ref={rowRef}
        onScroll={handleScroll}
        className={cn("swipe-row", wide && "swipe-row-wide", className)}
      >
        {children}
      </List>

      <div className="js-only with-js mt-3 flex items-center justify-center gap-1.5 md:hidden">
        {itemLabels.map((itemLabel, index) => (
          <button
            key={itemLabel}
            type="button"
            aria-label={itemLabel}
            aria-current={visible.active === index}
            onClick={() => showItem(index)}
            className="group touch-target flex items-center justify-center"
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-1.5 w-6 origin-center transform-gpu rounded-full transition-[transform,background-color] duration-200 motion-reduce:transition-none",
                visible.active === index
                  ? "scale-x-100 bg-blue-glow"
                  : "scale-x-[0.25] bg-muted-foreground/20 group-hover:bg-muted-foreground/40",
              )}
            />
          </button>
        ))}
      </div>

      {wide ? (
        <div className="js-only with-js mt-5 hidden justify-center gap-3 md:flex">
          {([-1, 1] as const).map((direction) => {
            const Icon = direction === -1 ? ChevronLeft : ChevronRight;
            return (
              <button
                key={direction}
                type="button"
                aria-label={t(direction === -1 ? "home.previous" : "home.next")}
                disabled={direction === -1 ? visible.atStart : visible.atEnd}
                onClick={() => showPage(direction)}
                className="focus-ring-app grid size-11 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-colors enabled:hover:border-blue-glow enabled:hover:text-foreground disabled:opacity-35"
              >
                <Icon aria-hidden="true" className="size-5 rtl:rotate-180" />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
