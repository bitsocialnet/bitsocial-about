import { m } from "framer-motion";
import { Trans, useTranslation } from "react-i18next";
import ConceptFigure, { type ConceptFigureId } from "@/components/concept-figure";
import ReadMore from "@/components/read-more";
import SwipeRow from "@/components/swipe-row";
import { CHAIN_SITE_URL, DOCS_LINKS } from "@/lib/docs-links";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

const CARDS: Array<{
  descriptionKey: string;
  figure: ConceptFigureId;
  summaryKey: string;
  titleKey: string;
}> = [
  {
    figure: "free-network",
    titleKey: "economics.cards.network.title",
    summaryKey: "economics.cards.network.summary",
    descriptionKey: "economics.cards.network.description",
  },
  {
    figure: "competing-services",
    titleKey: "economics.cards.services.title",
    summaryKey: "economics.cards.services.summary",
    descriptionKey: "economics.cards.services.description",
  },
  {
    figure: "optional-token",
    titleKey: "economics.cards.token.title",
    summaryKey: "economics.cards.token.summary",
    descriptionKey: "economics.cards.token.description",
  },
];

const sourceLinkClassName =
  "font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-link-emphasis";

const richTextComponents = {
  strong: <strong className="font-semibold" />,
  forge: (
    <a
      href="https://bitsocialforge.com"
      target="_blank"
      rel="noreferrer"
      className={sourceLinkClassName}
    />
  ),
  bso: <a href={DOCS_LINKS.tokenHistory} className={sourceLinkClassName} />,
  chain: <a href={CHAIN_SITE_URL} className={sourceLinkClassName} />,
};

export default function Economics() {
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

  return (
    <section className="home-section" aria-labelledby="economics-title">
      <div className="mx-auto max-w-6xl">
        <div
          id="economics"
          data-home-section-label
          className="scroll-mt-[99px] md:scroll-mt-[103px]"
        >
          <m.div
            {...reveal(14, 0, 0.5)}
            className="home-section-question mb-5 block text-center font-display text-balance text-muted-foreground"
          >
            <a
              href="#economics"
              className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
            >
              {t("faq.items.economics.question")}
            </a>
          </m.div>
        </div>

        <m.h2
          id="economics-title"
          {...reveal(20, 0.1)}
          className="home-section-title mb-6 text-center font-display font-semibold text-balance text-headline"
        >
          {t("economics.title")}
        </m.h2>

        <m.p
          {...reveal(20, 0.2)}
          className="home-section-lede mx-auto mb-12 text-center text-balance text-muted-foreground"
        >
          {t("economics.supporting")}
        </m.p>

        <SwipeRow
          className="disclosure-row md:grid md:grid-cols-3 md:gap-x-4 lg:gap-x-5"
          itemLabels={CARDS.map(({ titleKey }) => t(titleKey))}
          label={t("economics.sectionLabel")}
        >
          {CARDS.map((card, index) => (
            <m.li key={card.figure} {...revealCard(20, 0.3 + index * 0.08)}>
              <article className="glass-card h-full overflow-hidden">
                <ConceptFigure id={card.figure} variant="header" />
                <div className="surface-pad">
                  <h3 className="card-title-fluid font-display font-semibold leading-snug text-foreground/95">
                    {t(card.titleKey)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground/95 md:text-base">
                    {t(card.summaryKey)}
                  </p>
                  <ReadMore topic={t(card.titleKey)}>
                    <p>
                      <Trans i18nKey={card.descriptionKey} components={richTextComponents} />
                    </p>
                  </ReadMore>
                </div>
              </article>
            </m.li>
          ))}
        </SwipeRow>
      </div>
    </section>
  );
}
