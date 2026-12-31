import { m } from "framer-motion";
import { useTranslation } from "react-i18next";
import CardInlineCta from "@/components/card-inline-cta";
import ConceptFigure from "@/components/concept-figure";
import SwipeRow from "@/components/swipe-row";
import { rememberScrollReturn } from "@/lib/scroll-return";
import { usePrefersReducedMotion } from "@/lib/use-media-query";
import { triggerFeatureGlow } from "@/lib/utils";

type ProblemId = "rented-identity" | "single-owner" | "one-rulebook";

interface Problem {
  /** The destination and its diagram always show the same solution. */
  answeredBy: "cryptographic-property" | "no-servers" | "no-global-bans";
  id: ProblemId;
}

/** Static i18n keys (avoid dynamic `t(\`...\${id}\`)` for tooling). */
const PROBLEM_I18N: Record<ProblemId, { answer: string; description: string; title: string }> = {
  "rented-identity": {
    answer: "problem.items.rented-identity.answer",
    description: "problem.items.rented-identity.description",
    title: "problem.items.rented-identity.title",
  },
  "single-owner": {
    answer: "problem.items.single-owner.answer",
    description: "problem.items.single-owner.description",
    title: "problem.items.single-owner.title",
  },
  "one-rulebook": {
    answer: "problem.items.one-rulebook.answer",
    description: "problem.items.one-rulebook.description",
    title: "problem.items.one-rulebook.title",
  },
};

const PROBLEMS: Problem[] = [
  { id: "rented-identity", answeredBy: "cryptographic-property" },
  { id: "single-owner", answeredBy: "no-servers" },
  { id: "one-rulebook", answeredBy: "no-global-bans" },
];

interface ProblemCardProps {
  onAnswerClick: (event: React.MouseEvent<HTMLAnchorElement>, answeredBy: string) => void;
  problem: Problem;
}

function ProblemCard({ onAnswerClick, problem }: ProblemCardProps) {
  const { t } = useTranslation();
  const keys = PROBLEM_I18N[problem.id];

  return (
    <article className="glass-card problem-card flex h-full flex-col overflow-hidden">
      <div className="relative border-b border-[var(--glass-border-subtle)]">
        <ConceptFigure
          id={problem.id}
          className="border-0 opacity-[calc(1-var(--solution-opacity,0))] transition-opacity duration-200 motion-reduce:transition-none"
        />
        <ConceptFigure
          id={problem.answeredBy}
          className="absolute inset-0 border-0 opacity-[var(--solution-opacity,0)] transition-opacity duration-200 motion-reduce:transition-none"
          svgClassName="h-full"
        />
      </div>
      <div className="surface-pad flex flex-1 flex-col">
        <h3 className="card-title-fluid mb-3 font-display font-semibold text-balance text-foreground/95">
          {t(keys.title)}
        </h3>
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground md:text-base">
          {t(keys.description)}
        </p>
        {/* Gap lives on the paragraph so the tallest card keeps it; mt-auto only bottom-aligns. */}
        <div className="mt-auto flex flex-col gap-2 border-t border-border/50 pt-5">
          <span className="text-micro-fluid pb-[10px] font-display uppercase tracking-[0.18em] text-muted-foreground/90">
            {t("problem.answerLabel")}
          </span>
          <CardInlineCta
            href={`#${problem.answeredBy}`}
            onClick={(event) => onAnswerClick(event, problem.answeredBy)}
          >
            {t(keys.answer)}
          </CardInlineCta>
        </div>
      </div>
    </article>
  );
}

export default function ProblemSection() {
  const { t } = useTranslation();
  const prefersReducedMotion = usePrefersReducedMotion();
  // Reduced motion jumps hydrated reveals to their end state; see usePrefersReducedMotion.
  const reveal = (y: number, delay = 0, duration = 0.6) =>
    prefersReducedMotion
      ? { animate: { opacity: 1, y: 0 }, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { duration, delay },
        };
  // Cards reveal with translateY only. A backdrop-filter is suppressed while an
  // ancestor animates opacity, which would blank the glass surface mid-reveal.
  const revealCard = (y: number, delay = 0, duration = 0.6) =>
    prefersReducedMotion
      ? { animate: { y: 0 }, transition: { duration: 0 } }
      : {
          initial: { y },
          whileInView: { y: 0 },
          viewport: { once: true },
          transition: { duration, delay },
        };

  const handleAnswerClick = (event: React.MouseEvent<HTMLAnchorElement>, answeredBy: string) => {
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    rememberScrollReturn();
    window.history.pushState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${answeredBy}`,
    );
    triggerFeatureGlow(answeredBy);
  };

  return (
    <section
      className="home-section -mt-[clamp(2.5rem,5vh,4rem)] pt-[clamp(2.5rem,5vh,4rem)] md:-mt-[clamp(3rem,5vh,4.5rem)] md:pt-[clamp(6rem,9vh,7.5rem)]"
      aria-labelledby="problem-title"
    >
      <div className="mx-auto max-w-6xl">
        <div id="problem" data-home-section-label className="scroll-mt-[99px] md:scroll-mt-[103px]">
          <m.div
            {...reveal(14, 0, 0.5)}
            className="home-section-question mb-5 block text-center font-display text-balance text-muted-foreground"
          >
            <a
              href="#problem"
              className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
            >
              {t("faq.items.problem.question")}
            </a>
          </m.div>
        </div>

        <m.h2
          id="problem-title"
          {...reveal(20, 0.1)}
          className="home-section-title mb-6 text-center font-display font-semibold text-balance text-headline"
        >
          {t("problem.title")}
        </m.h2>

        <m.p
          {...reveal(20, 0.2)}
          className="home-section-lede mx-auto mb-12 text-center text-balance text-muted-foreground"
        >
          {t("problem.supporting")}
        </m.p>

        <SwipeRow
          className="md:grid md:grid-cols-3 md:gap-4 lg:gap-5"
          itemLabels={PROBLEMS.map(({ id }) => t(PROBLEM_I18N[id].title))}
          label={t("problem.carouselLabel")}
        >
          {PROBLEMS.map((problem, index) => (
            <m.li key={problem.id} {...revealCard(20, 0.3 + index * 0.08)}>
              <ProblemCard problem={problem} onAnswerClick={handleAnswerClick} />
            </m.li>
          ))}
        </SwipeRow>

        <m.blockquote
          {...reveal(0, 0.55, 0.8)}
          className="mx-auto mt-14 block max-w-2xl text-balance text-center text-sm italic text-muted-foreground/90 md:text-base"
        >
          &ldquo;{t("problem.quote")}&rdquo;
          <span className="mt-1 block not-italic">{t("problem.quoteAttribution")}</span>
        </m.blockquote>
      </div>
    </section>
  );
}
