import { m } from "framer-motion";
import { Check, ChevronDown, Minus, X } from "lucide-react";
import {
  Fragment,
  memo,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import ConceptFigure from "@/components/concept-figure";
import { COMPARISON_DOCS, RETIRED_COMPARISON_ANCHORS } from "@/lib/docs-links";
import { useIsHydrated } from "@/lib/initial-render";
import { loadGsap, type TweenLike } from "@/lib/motion-runtime";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

type Result = "benefit" | "limit" | "neutral";
type ApproachId = "federated" | "blockchain" | "bitsocial";
type Approach = { id: ApproachId; label: string; subtitle: string; drawing: string };

const ROW_KEYS = [
  "whoCanTurnOff",
  "selfHostingCost",
  "scalingModel",
  "customAntiSpam",
  "postingCost",
] as const;
type RowKey = (typeof ROW_KEYS)[number];
const OVERVIEW_RESULTS: Record<RowKey, Record<ApproachId, Result>> = {
  whoCanTurnOff: { federated: "limit", blockchain: "limit", bitsocial: "benefit" },
  selfHostingCost: { federated: "limit", blockchain: "neutral", bitsocial: "benefit" },
  scalingModel: { federated: "limit", blockchain: "limit", bitsocial: "benefit" },
  // Elsewhere this is mostly set for a whole server or chain, not chosen by each community.
  customAntiSpam: { federated: "neutral", blockchain: "neutral", bitsocial: "benefit" },
  postingCost: { federated: "benefit", blockchain: "limit", bitsocial: "benefit" },
};
type ComparisonRow = {
  label: string;
  values: Record<ApproachId, string>;
  results: Record<ApproachId, Result>;
};

function useSanctuaryComparisonData(t: TFunction) {
  return useMemo(() => {
    const approaches: Approach[] = [
      {
        id: "federated",
        label: t("sanctuary.approaches.federated.label"),
        subtitle: t("sanctuary.approaches.federated.subtitle"),
        drawing: t("sanctuary.approaches.federated.drawing"),
      },
      {
        id: "blockchain",
        label: t("sanctuary.approaches.blockchain.label"),
        subtitle: t("sanctuary.approaches.blockchain.subtitle"),
        drawing: t("sanctuary.approaches.blockchain.drawing"),
      },
      {
        id: "bitsocial",
        label: t("sanctuary.approaches.bitsocial.label"),
        subtitle: t("sanctuary.approaches.bitsocial.subtitle"),
        drawing: t("sanctuary.approaches.bitsocial.drawing"),
      },
    ];

    const rows = ROW_KEYS.map((id) => ({
      label: t(`sanctuary.rows.${id}.label`),
      results: OVERVIEW_RESULTS[id],
      values: {
        federated: t(`sanctuary.rows.${id}.federated`),
        blockchain: t(`sanctuary.rows.${id}.blockchain`),
        bitsocial: t(`sanctuary.rows.${id}.bitsocial`),
      },
    }));
    return { approaches, rows };
  }, [t]);
}

function useDefaultApproachIndex(approaches: Approach[]) {
  return useMemo(
    () =>
      Math.max(
        0,
        approaches.findIndex(({ id }) => id === "bitsocial"),
      ),
    [approaches],
  );
}
const MOBILE_CARD_SIDE_PEEK_CLASS = "w-9";
const MOBILE_CARD_FOCUS_TRANSITION = {
  type: "spring" as const,
  stiffness: 280,
  damping: 30,
  mass: 0.9,
};
// Centres the default card in the server markup, as the layout effect does once React starts.
const centreDefaultPanelScript = `(() => {
  const carousel = document.currentScript.previousElementSibling;
  const panel = carousel.querySelector('[role="tabpanel"][aria-hidden="false"]');
  carousel.scrollLeft = panel.offsetLeft - (carousel.clientWidth - panel.offsetWidth) / 2;
})()`;
const MOBILE_SCROLL_SETTLE_DELAY_MS = 96;
const MOBILE_TAB_SCROLL_BASE_DURATION_S = 0.2;
const MOBILE_TAB_SCROLL_MAX_DURATION_S = 0.44;
const MOBILE_TAB_SCROLL_DISTANCE_FACTOR = 2600;

function ComparisonValues({ approach, rows }: { approach: Approach; rows: ComparisonRow[] }) {
  return (
    <div className="space-y-3.5">
      {rows.map((row) => (
        <div key={row.label}>
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-0.5">
            {row.label}
          </p>
          <div className="flex gap-2 items-start">
            <ResultIcon result={row.results[approach.id]} />
            <p
              className={`text-sm font-medium min-w-0 ${approach.id === "bitsocial" ? "text-foreground" : "text-muted-foreground"}`}
            >
              {row.values[approach.id]}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
const ComparisonCard = memo(function ComparisonCard({
  approach,
  rows,
  isBitsocial,
}: {
  approach: Approach;
  rows: ComparisonRow[];
  isBitsocial: boolean;
}) {
  return (
    <div
      className={`glass-card h-full overflow-hidden [overflow-wrap:anywhere] ${
        isBitsocial ? "border !border-blue-glow shadow-[0_0_28px_rgba(37,99,235,0.28)]" : ""
      }`}
    >
      <ConceptFigure id={`approach-${approach.id}`} label={approach.drawing} />
      <div className="p-5 md:p-7 md:pt-5">
        <h3 className="text-base md:text-lg font-display font-semibold">{approach.label}</h3>
        <p className="mb-4 text-xs text-muted-foreground">{approach.subtitle}</p>
        <ComparisonValues approach={approach} rows={rows} />
      </div>
    </div>
  );
});

const NoJsMobileComparisonList = memo(function NoJsMobileComparisonList({
  approaches,
  rows,
}: {
  approaches: Approach[];
  rows: ComparisonRow[];
}) {
  return (
    <div className="space-y-3 md:hidden">
      {approaches.map((approach, index) => {
        const isBitsocial = approach.id === "bitsocial";

        return (
          <details
            key={approach.id}
            className={`glass-card overflow-hidden ${isBitsocial ? "border !border-blue-glow" : ""}`}
            open={index === 0}
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-base font-display font-semibold text-foreground">
                    {approach.label}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground/90">{approach.subtitle}</p>
              </div>
              <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/90" />
            </summary>

            <ConceptFigure
              id={`approach-${approach.id}`}
              label={approach.drawing}
              className="border-t"
            />
            <div className="px-5 pb-5 pt-4">
              <ComparisonValues approach={approach} rows={rows} />
            </div>
          </details>
        );
      })}
    </div>
  );
});

function centeredPanelOffset(carousel: HTMLDivElement, panel: HTMLDivElement) {
  // In RTL, scrolling toward the next panel gives a negative scrollLeft.
  return panel.offsetLeft - (carousel.clientWidth - panel.offsetWidth) / 2;
}

const MobileComparisonCarousel = memo(function MobileComparisonCarousel({
  approaches,
  rows,
  defaultApproachIndex,
}: {
  approaches: Approach[];
  rows: ComparisonRow[];
  defaultApproachIndex: number;
}) {
  const [activeIndex, setActiveIndex] = useState(defaultApproachIndex);
  const [highlightedIndex, setHighlightedIndex] = useState(defaultApproachIndex);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const hydrated = useIsHydrated();
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const scrollSettleTimeoutRef = useRef<number | null>(null);
  const scrollTweenRef = useRef<TweenLike | null>(null);
  const scrollAnimationRequestRef = useRef(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const getPanels = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel) {
      return [];
    }

    return Array.from(carousel.querySelectorAll<HTMLDivElement>("[role='tabpanel']"));
  }, []);

  const getPanelScrollLeft = useCallback(
    (nextIndex: number) => {
      const carousel = carouselRef.current;
      if (!carousel) {
        return 0;
      }

      const panel = getPanels()[nextIndex];
      if (!panel) {
        return 0;
      }

      return centeredPanelOffset(carousel, panel);
    },
    [getPanels],
  );

  const clampIndex = useCallback(
    (nextIndex: number) => Math.max(0, Math.min(approaches.length - 1, nextIndex)),
    [approaches.length],
  );

  const getClosestIndex = useCallback(
    (scrollLeft: number) => {
      const carousel = carouselRef.current;
      if (!carousel || carousel.clientWidth === 0) {
        return 0;
      }

      const panelOffsets = getPanels().map((panel) => centeredPanelOffset(carousel, panel));
      if (panelOffsets.length === 0) {
        return 0;
      }

      return clampIndex(
        panelOffsets.reduce((closestIndex, panelOffset, index) => {
          const closestOffset = panelOffsets[closestIndex] ?? Number.POSITIVE_INFINITY;

          return Math.abs(panelOffset - scrollLeft) < Math.abs(closestOffset - scrollLeft)
            ? index
            : closestIndex;
        }, 0),
      );
    },
    [clampIndex, getPanels],
  );

  const scrollToIndex = useCallback(
    (nextIndex: number, behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth") => {
      const carousel = carouselRef.current;
      if (!carousel) {
        return;
      }

      const boundedIndex = clampIndex(nextIndex);

      carousel.scrollTo({
        left: getPanelScrollLeft(boundedIndex),
        behavior,
      });
    },
    [clampIndex, getPanelScrollLeft, prefersReducedMotion],
  );

  const clearScrollSettleTimeout = useCallback(() => {
    if (scrollSettleTimeoutRef.current !== null) {
      window.clearTimeout(scrollSettleTimeoutRef.current);
      scrollSettleTimeoutRef.current = null;
    }
  }, []);

  const cancelScrollAnimation = useCallback(() => {
    scrollAnimationRequestRef.current += 1;
    scrollTweenRef.current?.kill();
    scrollTweenRef.current = null;

    const carousel = carouselRef.current;
    if (carousel) {
      carousel.style.scrollSnapType = "";
    }
  }, []);

  const animateToIndex = useCallback(
    (nextIndex: number) => {
      const carousel = carouselRef.current;
      if (!carousel) {
        return;
      }

      const boundedIndex = clampIndex(nextIndex);
      const targetScrollLeft = getPanelScrollLeft(boundedIndex);

      if (Math.abs(targetScrollLeft - carousel.scrollLeft) < 1) {
        setHighlightedIndex((currentIndex) =>
          currentIndex === boundedIndex ? currentIndex : boundedIndex,
        );
        setActiveIndex((currentIndex) =>
          currentIndex === boundedIndex ? currentIndex : boundedIndex,
        );
        return;
      }

      const distance = Math.abs(targetScrollLeft - carousel.scrollLeft);
      const duration = Math.min(
        MOBILE_TAB_SCROLL_MAX_DURATION_S,
        MOBILE_TAB_SCROLL_BASE_DURATION_S + distance / MOBILE_TAB_SCROLL_DISTANCE_FACTOR,
      );

      setPendingIndex((currentIndex) =>
        currentIndex === boundedIndex ? currentIndex : boundedIndex,
      );
      clearScrollSettleTimeout();
      cancelScrollAnimation();
      carousel.style.scrollSnapType = "none";
      const animationRequest = scrollAnimationRequestRef.current;

      void loadGsap()
        .then((gsap) => {
          // A newer tap, swipe or resize already reset the snap and pending tab for its own
          // request, so a superseded load must leave them alone.
          if (scrollAnimationRequestRef.current !== animationRequest) {
            return;
          }

          if (!gsap) {
            carousel.style.scrollSnapType = "";
            setPendingIndex(null);
            return;
          }

          scrollTweenRef.current = gsap.to(carousel, {
            scrollLeft: targetScrollLeft,
            duration,
            ease: "power2.out",
            overwrite: true,
            onComplete: () => {
              if (scrollAnimationRequestRef.current !== animationRequest) {
                return;
              }

              carousel.style.scrollSnapType = "";
              scrollTweenRef.current = null;
              setPendingIndex(null);
              setHighlightedIndex((currentIndex) =>
                currentIndex === boundedIndex ? currentIndex : boundedIndex,
              );
              setActiveIndex((currentIndex) =>
                currentIndex === boundedIndex ? currentIndex : boundedIndex,
              );
            },
          });
        })
        .catch(() => {
          if (scrollAnimationRequestRef.current !== animationRequest) {
            return;
          }

          carousel.style.scrollSnapType = "";
          scrollTweenRef.current = null;
          setPendingIndex(null);
          scrollToIndex(boundedIndex, "smooth");
          setHighlightedIndex((currentIndex) =>
            currentIndex === boundedIndex ? currentIndex : boundedIndex,
          );
          setActiveIndex((currentIndex) =>
            currentIndex === boundedIndex ? currentIndex : boundedIndex,
          );
        });
    },
    [
      cancelScrollAnimation,
      clampIndex,
      clearScrollSettleTimeout,
      getPanelScrollLeft,
      scrollToIndex,
    ],
  );

  const setPage = useCallback(
    (nextIndex: number, behavior?: ScrollBehavior) => {
      const boundedIndex = clampIndex(nextIndex);

      if (behavior === "auto" || prefersReducedMotion) {
        setPendingIndex(null);
        setHighlightedIndex((currentIndex) =>
          currentIndex === boundedIndex ? currentIndex : boundedIndex,
        );
        setActiveIndex((currentIndex) =>
          currentIndex === boundedIndex ? currentIndex : boundedIndex,
        );
        clearScrollSettleTimeout();
        cancelScrollAnimation();
        scrollToIndex(boundedIndex, "auto");
        return;
      }

      animateToIndex(boundedIndex);
    },
    [
      animateToIndex,
      cancelScrollAnimation,
      clampIndex,
      clearScrollSettleTimeout,
      prefersReducedMotion,
      scrollToIndex,
    ],
  );

  const syncActiveIndex = useCallback(() => {
    scrollSettleTimeoutRef.current = null;

    const carousel = carouselRef.current;
    if (!carousel || carousel.clientWidth === 0 || scrollTweenRef.current) {
      return;
    }

    const nextIndex = getClosestIndex(carousel.scrollLeft);

    startTransition(() => {
      setPendingIndex(null);
      setHighlightedIndex((currentIndex) =>
        currentIndex === nextIndex ? currentIndex : nextIndex,
      );
      setActiveIndex((currentIndex) => (currentIndex === nextIndex ? currentIndex : nextIndex));
    });
  }, [getClosestIndex]);

  const handleScroll = useCallback(() => {
    if (scrollTweenRef.current) {
      return;
    }

    const carousel = carouselRef.current;
    if (carousel) {
      const nextIndex = getClosestIndex(carousel.scrollLeft);

      startTransition(() => {
        setHighlightedIndex((currentIndex) =>
          currentIndex === nextIndex ? currentIndex : nextIndex,
        );
      });
    }

    clearScrollSettleTimeout();
    scrollSettleTimeoutRef.current = window.setTimeout(
      syncActiveIndex,
      MOBILE_SCROLL_SETTLE_DELAY_MS,
    );
  }, [clearScrollSettleTimeout, getClosestIndex, syncActiveIndex]);

  const handlePointerDownCapture = useCallback(() => {
    setPendingIndex(null);
    clearScrollSettleTimeout();
    cancelScrollAnimation();
  }, [cancelScrollAnimation, clearScrollSettleTimeout]);

  useLayoutEffect(() => {
    scrollToIndex(defaultApproachIndex, "auto");
  }, [scrollToIndex, defaultApproachIndex]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) {
      return;
    }

    const observer = new ResizeObserver(() => {
      setPage(activeIndex, "auto");
    });

    observer.observe(carousel);

    return () => {
      observer.disconnect();
    };
  }, [activeIndex, setPage]);

  useEffect(() => {
    return () => {
      clearScrollSettleTimeout();
      cancelScrollAnimation();
    };
  }, [cancelScrollAnimation, clearScrollSettleTimeout]);

  return (
    <m.div
      initial={hydrated ? { y: 30 } : false}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="md:hidden"
    >
      <div className="flex gap-1.5 justify-center mb-5" role="tablist">
        {approaches.map((approach, index) => (
          <button
            key={approach.id}
            role="tab"
            aria-selected={highlightedIndex === index}
            aria-controls={`panel-${approach.id}`}
            id={`tab-${approach.id}`}
            onClick={() => setPage(index)}
            className={`touch-target rounded-full border border-transparent px-2 sm:px-4 py-2 text-xs font-display font-medium transition-colors duration-200 motion-reduce:transition-none ${
              approach.id === "bitsocial" ? "shrink-0" : "min-w-0 [overflow-wrap:anywhere]"
            } ${
              (pendingIndex ?? highlightedIndex) === index
                ? approach.id === "bitsocial"
                  ? "bg-blue-core text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                  : "glass-card text-foreground"
                : approach.id === "bitsocial"
                  ? "border-blue-core/30 bg-blue-core/10 text-blue-glow hover:bg-blue-core/15 hover:border-blue-glow"
                  : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {approach.label}
          </button>
        ))}
      </div>

      <div className="-mx-6 overflow-visible">
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          onPointerDownCapture={handlePointerDownCapture}
          className="relative overflow-x-auto overscroll-x-contain snap-x snap-mandatory py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="flex items-stretch gap-3">
            <div aria-hidden className={`${MOBILE_CARD_SIDE_PEEK_CLASS} shrink-0`} />
            {approaches.map((approach, index) => {
              const isActive = activeIndex === index;

              return (
                <m.div
                  key={approach.id}
                  id={`panel-${approach.id}`}
                  role="tabpanel"
                  aria-hidden={!isActive}
                  aria-labelledby={`tab-${approach.id}`}
                  initial={false}
                  animate={{ scale: isActive ? 1 : 0.985 }}
                  transition={prefersReducedMotion ? { duration: 0 } : MOBILE_CARD_FOCUS_TRANSITION}
                  className="w-[calc(100vw-4.5rem)] shrink-0 snap-center px-2 transform-gpu"
                >
                  <ComparisonCard
                    approach={approach}
                    rows={rows}
                    isBitsocial={approach.id === "bitsocial"}
                  />
                </m.div>
              );
            })}
            <div aria-hidden className={`${MOBILE_CARD_SIDE_PEEK_CLASS} shrink-0`} />
          </div>
        </div>
        {!hydrated ? (
          <script dangerouslySetInnerHTML={{ __html: centreDefaultPanelScript }} />
        ) : null}
      </div>

      <div className="flex justify-center gap-1.5 mt-4" aria-hidden>
        {approaches.map((approach, index) => (
          <button
            key={approach.id}
            tabIndex={-1}
            aria-label={approach.label}
            onClick={() => setPage(index)}
            className="group touch-target flex items-center justify-center"
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-6 origin-center transform-gpu rounded-full transition-[transform,background-color,opacity] duration-200 motion-reduce:transition-none ${
                index === highlightedIndex
                  ? "scale-x-100 bg-blue-glow"
                  : "scale-x-[0.25] bg-muted-foreground/20 group-hover:bg-muted-foreground/40"
              }`}
            />
          </button>
        ))}
      </div>
    </m.div>
  );
});

function ResultIcon({ result }: { result: Result }) {
  const { t } = useTranslation();
  const Icon = result === "benefit" ? Check : result === "limit" ? X : Minus;
  const tone =
    result === "benefit"
      ? "text-emerald-600 dark:text-emerald-400"
      : result === "limit"
        ? "text-red-500 dark:text-red-400"
        : "text-muted-foreground";
  return (
    <>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone}`} aria-hidden />
      <span className="sr-only">{t(`sanctuary.result.${result}`)} </span>
    </>
  );
}

export default function SanctuaryCommunication() {
  const { t } = useTranslation();
  const hydrated = useIsHydrated();
  const { approaches, rows } = useSanctuaryComparisonData(t);
  const defaultApproachIndex = useDefaultApproachIndex(approaches);
  const noJsMobileApproaches = useMemo(() => {
    const bitsocialApproach = approaches.find(({ id }) => id === "bitsocial");
    const otherApproaches = approaches.filter(({ id }) => id !== "bitsocial");

    return bitsocialApproach ? [bitsocialApproach, ...otherApproaches] : approaches;
  }, [approaches]);

  return (
    <section className="home-section">
      <div className="mx-auto max-w-6xl">
        {/* Section label — reads last (smallest, muted) per visual hierarchy principle */}
        <div
          id="decentralized"
          data-home-section-label
          className="scroll-mt-[99px] md:scroll-mt-[103px]"
        >
          <m.div
            initial={hydrated ? { opacity: 0, y: 20 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="home-section-question mb-5 block text-center font-display text-balance text-muted-foreground"
          >
            <a
              data-sanctuary-label
              href="#decentralized"
              className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
            >
              {t("faq.items.decentralized.question")}
            </a>
          </m.div>
        </div>

        {/* Hero statement — reads first (biggest, boldest) */}
        <m.h2
          initial={hydrated ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="home-section-title mb-6 text-center font-display font-semibold text-balance text-headline"
        >
          {t("sanctuary.headline")}
        </m.h2>

        {/* Supporting text — reads second */}
        <m.p
          initial={hydrated ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="home-section-lede mx-auto mb-10 text-center text-balance text-muted-foreground"
        >
          {t("sanctuary.supporting")}
        </m.p>

        <div className="with-js md:hidden">
          <MobileComparisonCarousel
            approaches={approaches}
            rows={rows}
            defaultApproachIndex={defaultApproachIndex}
          />
        </div>
        {!hydrated ? (
          <div className="without-js">
            <NoJsMobileComparisonList approaches={noJsMobileApproaches} rows={rows} />
          </div>
        ) : null}

        {/* ---- Desktop: three-column grid ---- */}
        <div className="hidden md:grid md:grid-cols-3 gap-5">
          {approaches.map((a, i) => (
            <m.div
              key={a.id}
              initial={hydrated ? { y: 20 } : false}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
            >
              <ComparisonCard approach={a} rows={rows} isBitsocial={a.id === "bitsocial"} />
            </m.div>
          ))}
        </div>

        <m.p
          initial={hydrated ? { opacity: 0, y: 16 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mx-auto mt-10 max-w-2xl text-balance text-center text-sm text-muted-foreground"
        >
          {RETIRED_COMPARISON_ANCHORS.map((anchor) => (
            <span key={anchor} id={anchor} className="scroll-mt-[60vh]" />
          ))}
          {t("sanctuary.docsLinksLabel")}{" "}
          {COMPARISON_DOCS.map(({ anchor, href, name }, index) => (
            <Fragment key={anchor}>
              {index > 0 ? <span aria-hidden="true"> · </span> : null}
              <a
                id={anchor}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="scroll-mt-[60vh] whitespace-nowrap font-semibold text-foreground/95 underline decoration-blue-core/35 underline-offset-4 transition-colors target:text-blue-glow target:decoration-blue-glow hover:text-blue-glow hover:decoration-blue-glow"
              >
                {name}
              </a>
            </Fragment>
          ))}
        </m.p>
      </div>
    </section>
  );
}
