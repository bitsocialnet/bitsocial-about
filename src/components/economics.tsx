import { m } from "framer-motion";
import { Trans, useTranslation } from "react-i18next";
import { CHAIN_SITE_URL, DOCS_LINKS } from "@/lib/docs-links";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

const CARDS = [
  {
    id: "network",
    titleKey: "economics.cards.network.title",
    descriptionKey: "economics.cards.network.description",
  },
  {
    id: "services",
    titleKey: "economics.cards.services.title",
    descriptionKey: "economics.cards.services.description",
  },
  {
    id: "token",
    titleKey: "economics.cards.token.title",
    descriptionKey: "economics.cards.token.description",
  },
] as const;

const sourceLinkClassName =
  "font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-blue-glow";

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

        <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-3 lg:gap-5">
          {CARDS.map((card, index) => (
            <m.div key={card.id} {...revealCard(20, 0.3 + index * 0.08)}>
              <article className="glass-card surface-pad h-full">
                <h3 className="card-title-fluid font-display font-semibold leading-snug text-foreground/95 [overflow-wrap:anywhere]">
                  {t(card.titleKey)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground/95 md:text-base">
                  <Trans i18nKey={card.descriptionKey} components={richTextComponents} />
                </p>
              </article>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
