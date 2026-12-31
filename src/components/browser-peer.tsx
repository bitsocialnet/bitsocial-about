import { m } from "framer-motion";
import { Trans, useTranslation } from "react-i18next";
import CardInlineCta, { prominentCtaClassName } from "@/components/card-inline-cta";
import ConceptFigure, { type ConceptFigureId } from "@/components/concept-figure";
import ReadMore from "@/components/read-more";
import SwipeRow from "@/components/swipe-row";
import { DOCS_LINKS } from "@/lib/docs-links";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

type ReceiptId = "node" | "unstoppable";

type Receipt = {
  id: ReceiptId;
  figure: ConceptFigureId;
  titleKey: string;
  descriptionKey: string;
  summaryKey: string;
};

const RECEIPTS: Receipt[] = [
  {
    id: "node",
    figure: "browser-node",
    titleKey: "browserPeer.cards.node.title",
    summaryKey: "browserPeer.cards.node.summary",
    descriptionKey: "browserPeer.cards.node.description",
  },
  {
    id: "unstoppable",
    figure: "browser-unstoppable",
    titleKey: "browserPeer.cards.unstoppable.title",
    summaryKey: "browserPeer.cards.unstoppable.summary",
    descriptionKey: "browserPeer.cards.unstoppable.description",
  },
];

const sourceLinkClassName =
  "font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-blue-glow";

const richTextComponents = {
  strong: <strong className="font-semibold" />,
  helia: (
    <a href="https://helia.io/" target="_blank" rel="noreferrer" className={sourceLinkClassName} />
  ),
  gossipsub: (
    <a
      href="https://github.com/ChainSafe/js-libp2p-gossipsub/issues/545"
      target="_blank"
      rel="noreferrer"
      className={sourceLinkClassName}
    />
  ),
};

function ReceiptCard({ receipt }: { receipt: Receipt }) {
  const { t } = useTranslation();

  return (
    <article className="glass-card flex h-full flex-col overflow-hidden">
      <ConceptFigure
        id={receipt.figure}
        variant="header"
        className="px-5 py-4 md:px-6 md:py-5"
        svgClassName="max-w-[22rem]"
      />

      <div className="surface-pad flex flex-1 flex-col">
        <h3 className="card-title-fluid font-display font-semibold leading-snug text-foreground/95">
          {t(receipt.titleKey)}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground/95 md:text-base">
          {t(receipt.summaryKey)}
        </p>
        <ReadMore topic={t(receipt.titleKey)}>
          <p>
            <Trans i18nKey={receipt.descriptionKey} components={richTextComponents} />
          </p>
        </ReadMore>
      </div>
    </article>
  );
}

export default function BrowserPeer() {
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
    <section className="home-section" aria-labelledby="browser-peer-title">
      <div className="mx-auto max-w-6xl">
        <div
          id="browser-peer"
          data-home-section-label
          className="scroll-mt-[99px] md:scroll-mt-[103px]"
        >
          <m.div
            {...reveal(14, 0, 0.5)}
            className="home-section-question mb-5 block text-center font-display text-balance text-muted-foreground"
          >
            <a
              href="#browser-peer"
              className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
            >
              {t("faq.items.browser-peer.question")}
            </a>
          </m.div>
        </div>

        <m.h2
          id="browser-peer-title"
          {...reveal(20, 0.1)}
          className="home-section-title mb-6 text-center font-display font-semibold text-balance text-headline"
        >
          {t("browserPeer.title")}
        </m.h2>

        <m.p
          {...reveal(20, 0.2)}
          className="home-section-lede mx-auto mb-12 text-center text-balance text-muted-foreground"
        >
          {t("browserPeer.supporting")}
        </m.p>

        <SwipeRow
          className="md:grid md:grid-cols-2 md:gap-4 lg:gap-5"
          itemLabels={RECEIPTS.map(({ titleKey }) => t(titleKey))}
          label={t("browserPeer.sectionLabel")}
        >
          {RECEIPTS.map((receipt, index) => (
            <m.li key={receipt.id} {...revealCard(20, 0.3 + index * 0.08)}>
              <ReceiptCard receipt={receipt} />
            </m.li>
          ))}
        </SwipeRow>

        <m.div
          {...reveal(20, 0.45)}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <CardInlineCta
            href={DOCS_LINKS.browserP2P}
            className={`${prominentCtaClassName} w-full sm:w-auto`}
          >
            {t("browserPeer.docsCta")}
          </CardInlineCta>
        </m.div>
      </div>
    </section>
  );
}
