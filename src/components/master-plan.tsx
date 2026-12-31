import { m } from "framer-motion";
import type { TFunction } from "i18next";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import ConceptFigure, { type ConceptFigureId } from "@/components/concept-figure";
import CardInlineCta, { prominentCtaClassName } from "@/components/card-inline-cta";
import EasterEggOverlay from "@/components/easter-egg-overlay";
import { CHAIN_SITE_URL, DOCS_LINKS, HOOKS_SITE_URL } from "@/lib/docs-links";
import { replaceUrlHash } from "@/lib/home-section-nav";
import SwipeRow from "@/components/swipe-row";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

const EASTER_EGG_GIF = "/spongebob-easter-egg.gif";
const masterPlanLogoSrcSet = "/logo-small.png 64w, /apple-touch-icon.png 180w, /logo.png 640w";
const masterPlanLogoClassName =
  "h-10 w-10 transition-all duration-300 hover:drop-shadow-[0_0_12px_rgba(37,99,235,0.8)]";
const phaseCtaButtonClassName = "w-full max-w-full !rounded-3xl !py-2 text-sm sm:w-auto";
const richTextComponents = {
  forgeLink: (
    <a
      href="https://bitsocialforge.com"
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium underline decoration-current/35 underline-offset-4 transition-colors hover:text-blue-glow hover:decoration-blue-glow"
    />
  ),
  rpcLink: (
    <a
      href="https://bitsocialforge.com/#forge-rpc"
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium underline decoration-current/35 underline-offset-4 transition-colors hover:text-blue-glow hover:decoration-blue-glow"
    />
  ),
  wetubeLink: (
    <a
      href="https://github.com/bitsocialnet/wetube"
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium underline decoration-current/35 underline-offset-4 transition-colors hover:text-blue-glow hover:decoration-blue-glow"
    />
  ),
  strong: <strong className="font-semibold" />,
};

type PhaseCta = {
  href: string;
  label: string;
  context?: string;
};

type PhaseDescription = {
  id: string;
  content: ReactNode;
};

type PhaseItem = {
  ctas: PhaseCta[];
  figure: ConceptFigureId;
  id: string;
  phase: string;
  status?: string;
  title: string;
  description: PhaseDescription;
  extraDescriptions?: PhaseDescription[];
};

function MasterPlanLogoImage({ alt }: { alt: string }) {
  return (
    <img
      src="/logo.png"
      srcSet={masterPlanLogoSrcSet}
      sizes="40px"
      width={40}
      height={40}
      alt={alt}
      className={masterPlanLogoClassName}
    />
  );
}

function PhaseCtas({ ctas }: { ctas: PhaseCta[] }) {
  return (
    <div className="flex flex-col gap-2 pt-6 sm:flex-row sm:flex-wrap">
      {ctas.map((cta) => (
        <CardInlineCta
          key={`${cta.href}-${cta.label}`}
          href={cta.href}
          className={`${prominentCtaClassName} ${phaseCtaButtonClassName}`}
        >
          {cta.label}
          {cta.context ? <span className="sr-only">: {cta.context}</span> : null}
        </CardInlineCta>
      ))}
    </div>
  );
}

function getPhases(t: TFunction): PhaseItem[] {
  return [
    {
      ctas: [
        {
          href: "https://5chan.app",
          label: t("masterPlan.cta.try5chan"),
        },
        {
          href: "https://seedit.app",
          label: t("masterPlan.cta.trySeedit"),
        },
        {
          href: HOOKS_SITE_URL,
          label: t("masterPlan.cta.buildYourOwn"),
        },
      ],
      id: "master-plan-phase-1",
      figure: "plan-boards",
      phase: t("masterPlan.phases.phase1.phase"),
      status: t("masterPlan.phases.phase1.status"),
      title: t("masterPlan.phases.phase1.title"),
      description: {
        id: "phase1-description",
        content: (
          <Trans i18nKey="masterPlan.phases.phase1.description" components={richTextComponents} />
        ),
      },
      extraDescriptions: [
        {
          id: "phase1-directories-description",
          content: (
            <Trans
              i18nKey="masterPlan.phases.phase1.directoriesDescription"
              components={richTextComponents}
            />
          ),
        },
        {
          id: "phase1-rpc-description",
          content: (
            <Trans
              i18nKey="masterPlan.phases.phase1.rpcDescription"
              components={richTextComponents}
            />
          ),
        },
      ],
    },
    {
      ctas: [
        {
          href: DOCS_LINKS.flagshipBitsocialApp,
          label: t("masterPlan.cta.learnMore"),
          context: t("masterPlan.phases.phase2.title"),
        },
      ],
      id: "master-plan-phase-2",
      figure: "plan-feed",
      phase: t("masterPlan.phases.phase2.phase"),
      status: t("masterPlan.phases.phase2.status"),
      title: t("masterPlan.phases.phase2.title"),
      description: {
        id: "phase2-description",
        content: (
          <Trans i18nKey="masterPlan.phases.phase2.description" components={richTextComponents} />
        ),
      },
      extraDescriptions: [
        {
          id: "phase2-feed-market",
          content: (
            <Trans i18nKey="masterPlan.phases.phase2.feedMarket" components={richTextComponents} />
          ),
        },
        {
          id: "phase2-rpc-nodes",
          content: (
            <Trans i18nKey="masterPlan.phases.phase2.rpcNodes" components={richTextComponents} />
          ),
        },
      ],
    },
    {
      ctas: [
        {
          href: CHAIN_SITE_URL,
          label: t("masterPlan.cta.learnMore"),
          context: t("masterPlan.phases.phase3.title"),
        },
      ],
      id: "master-plan-phase-3",
      figure: "plan-chain",
      phase: t("masterPlan.phases.phase3.phase"),
      title: t("masterPlan.phases.phase3.title"),
      description: {
        id: "phase3-description",
        content: (
          <Trans i18nKey="masterPlan.phases.phase3.description" components={richTextComponents} />
        ),
      },
    },
    {
      ctas: [
        {
          href: DOCS_LINKS.scaleBitsocialEconomies,
          label: t("masterPlan.cta.learnMore"),
          context: t("masterPlan.phases.phase4.title"),
        },
      ],
      id: "master-plan-phase-4",
      figure: "plan-providers",
      phase: t("masterPlan.phases.phase4.phase"),
      title: t("masterPlan.phases.phase4.title"),
      description: {
        id: "phase4-description",
        content: (
          <Trans i18nKey="masterPlan.phases.phase4.description" components={richTextComponents} />
        ),
      },
    },
    {
      ctas: [
        {
          href: DOCS_LINKS.decentralizeAllSocialMedia,
          label: t("masterPlan.cta.learnMore"),
          context: t("masterPlan.phases.phase5.title"),
        },
      ],
      id: "master-plan-phase-5",
      figure: "plan-all",
      phase: t("masterPlan.phases.phase5.phase"),
      title: t("masterPlan.phases.phase5.title"),
      description: {
        id: "phase5-description",
        content: (
          <Trans i18nKey="masterPlan.phases.phase5.description" components={richTextComponents} />
        ),
      },
    },
  ];
}

function MasterPlanIntro({
  prefersReducedMotion,
  subtitle,
  t,
}: {
  prefersReducedMotion: boolean;
  subtitle: string;
  t: TFunction;
}) {
  const reveal = (delay = 0) =>
    prefersReducedMotion
      ? { animate: { opacity: 1, y: 0 }, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { duration: 0.6, delay },
        };

  return (
    <>
      <div
        id="master-plan"
        data-home-section-label
        className="scroll-mt-[99px] md:scroll-mt-[103px]"
      >
        <m.div
          {...reveal(0)}
          className="home-section-question mb-5 block text-center font-display text-balance text-muted-foreground"
        >
          <a
            href="#master-plan"
            className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
          >
            {t("faq.items.master-plan.question")}
          </a>
        </m.div>
      </div>
      <m.h2
        {...reveal(0.1)}
        className="home-section-title mb-6 text-center font-display font-semibold text-balance text-headline"
      >
        {t("masterPlan.title")}
      </m.h2>
      <m.p
        {...reveal(0.2)}
        className="home-section-lede mx-auto text-center text-balance text-muted-foreground"
      >
        {subtitle}
      </m.p>
    </>
  );
}

const PHASE_HASH_PREFIX = "#master-plan-phase-";

function PhasePanel({ item }: { item: PhaseItem }) {
  const descriptions = [item.description, ...(item.extraDescriptions ?? [])];

  return (
    <div className="surface-pad !pt-0">
      {descriptions.map((description) => (
        <p
          key={description.id}
          className="mb-4 text-sm leading-relaxed text-muted-foreground last:mb-0 md:text-base"
        >
          {description.content}
        </p>
      ))}
      <PhaseCtas ctas={item.ctas} />
    </div>
  );
}

function PhaseStep({
  index,
  item,
  prefersReducedMotion,
}: {
  index: number;
  item: PhaseItem;
  prefersReducedMotion: boolean;
}) {
  const isEven = index % 2 === 0;
  const stepReveal = prefersReducedMotion
    ? { animate: "shown" }
    : { initial: "hidden", whileInView: "shown", viewport: { once: true } };
  const revealTransition = (duration: number) =>
    prefersReducedMotion ? { duration: 0 } : { duration, ease: [0.4, 0, 0.2, 1] as const };

  return (
    <m.li
      {...stepReveal}
      className="relative md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-start md:gap-10 md:py-9 md:[--plan-middle:min(11rem,(50cqi_-_4rem)/3)]"
    >
      <m.span
        variants={{ hidden: { scaleY: 0 }, shown: { scaleY: 1 } }}
        transition={revealTransition(0.9)}
        aria-hidden="true"
        className="absolute inset-y-0 left-1/2 -ml-px hidden w-0.5 md:block origin-top bg-gradient-to-b from-blue-core via-blue-glow to-blue-core"
      />

      {/* Align to the diagram, so expanding the panel never moves the header under the pointer. */}
      <span
        aria-hidden="true"
        className={`relative hidden size-10 place-items-center rounded-full border bg-background font-display text-sm font-semibold tabular-nums md:order-2 md:grid md:mt-[calc(var(--plan-middle)-1.25rem)] ${
          item.status
            ? "border-blue-core/60 text-blue-glow shadow-[0_0_20px_rgba(37,99,235,0.22)] dark:text-[#7cb2ff]"
            : "border-border text-muted-foreground"
        }`}
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      <m.div
        id={item.id}
        variants={{ hidden: { x: isEven ? 40 : -40 }, shown: { x: 0 } }}
        transition={revealTransition(0.5)}
        className={`nojs-target-highlight relative w-full max-w-lg scroll-mt-[99px] rounded-3xl bg-background md:mt-[calc(var(--plan-middle)-3.75rem)] md:scroll-mt-[103px] ${
          isEven ? "md:order-3 md:justify-self-start" : "md:order-1 md:justify-self-end"
        }`}
      >
        <div className="glass-card overflow-hidden">
          <div className="md:hidden">
            <ConceptFigure id={item.figure} variant="header" />
          </div>
          <details
            className="group/phase"
            onToggle={({ currentTarget }) => {
              const hash = `#${item.id}`;
              if (currentTarget.open) replaceUrlHash(hash);
              else if (window.location.hash === hash) replaceUrlHash("#master-plan");
            }}
          >
            <summary className="surface-pad cursor-pointer list-none rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              <h3 className="flex items-center justify-between gap-5">
                <span className="min-w-0">
                  <span className="mb-2 block font-display text-sm font-medium text-blue-glow dark:text-[#7cb2ff]">
                    {item.phase}
                    {item.status ? (
                      <>
                        {" "}
                        <span className="ms-1.5 text-muted-foreground">{item.status}</span>
                      </>
                    ) : null}
                  </span>
                  <span className="block font-display text-xl font-semibold leading-tight text-balance text-foreground/95 md:text-2xl">
                    {item.title}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-colors group-hover/phase:border-blue-glow group-open/phase:text-blue-glow motion-reduce:transition-none"
                >
                  <ChevronDown className="size-5 transition-transform duration-300 group-open/phase:rotate-180 motion-reduce:transition-none" />
                </span>
              </h3>
            </summary>
            <PhasePanel item={item} />
          </details>
        </div>
      </m.div>

      <div
        className={`hidden w-full items-center md:flex md:h-[calc(var(--plan-middle)*2)] ${
          isEven ? "md:order-1 md:justify-end" : "md:order-3 md:justify-start"
        }`}
      >
        <ConceptFigure
          id={item.figure}
          variant="stage"
          className="max-w-[33rem]"
          svgClassName="w-full"
        />
      </div>
    </m.li>
  );
}

function PhaseTimeline({
  epilogue,
  epilogueFinal,
  phases,
  prefersReducedMotion,
  sectionLabel,
}: {
  epilogue: string;
  epilogueFinal: string;
  phases: PhaseItem[];
  prefersReducedMotion: boolean;
  sectionLabel: string;
}) {
  // Links from the docs and the FAQ point directly at individual phases.
  useEffect(() => {
    const openLinkedPhase = () => {
      const { hash } = window.location;
      if (!hash.startsWith(PHASE_HASH_PREFIX)) return;
      const card = document.getElementById(hash.slice(1));
      const phase = card?.querySelector("details");
      if (phase) phase.open = true;

      // On phones the phases sit in a sideways row, so bring the linked one into it.
      const row = card?.closest<HTMLElement>(".swipe-row");
      if (!card || !row) return;
      const cardBounds = card.getBoundingClientRect();
      const rowBounds = row.getBoundingClientRect();
      row.scrollLeft +=
        cardBounds.left + cardBounds.width / 2 - (rowBounds.left + rowBounds.width / 2);
    };

    openLinkedPhase();
    window.addEventListener("hashchange", openLinkedPhase);
    return () => window.removeEventListener("hashchange", openLinkedPhase);
  }, []);

  return (
    <>
      <SwipeRow
        as="ol"
        className="mt-8 items-start md:mt-6 md:block md:[container-type:inline-size]"
        itemLabels={phases.map(({ phase, title }) => `${phase}: ${title}`)}
        label={sectionLabel}
      >
        {phases.map((item, index) => (
          <PhaseStep
            key={item.id}
            index={index}
            item={item}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </SwipeRow>
      <div className="glass-card surface-pad mx-auto mt-8 max-w-3xl text-center md:mt-0">
        <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{epilogue}</p>
        <p className="mt-4 font-display text-lg font-semibold leading-snug text-balance text-foreground/95 md:text-xl">
          {epilogueFinal}
        </p>
      </div>
      <svg aria-hidden="true" width="2" height="144" className="mx-auto block text-blue-glow">
        <path d="M1 0V48" stroke="currentColor" strokeWidth="2" />
        <path d="M1 48V104" stroke="currentColor" strokeWidth="2" strokeDasharray="6 4" />
        <path d="M1 104V144" stroke="currentColor" strokeWidth="2" strokeDasharray="2 4" />
      </svg>
    </>
  );
}

function EndLogo({
  logoAlt,
  onClick,
  prefersReducedMotion,
}: {
  logoAlt: string;
  onClick: () => void;
  prefersReducedMotion: boolean;
}) {
  return (
    <div className="mt-2 flex justify-center">
      <m.button
        type="button"
        onClick={onClick}
        className="js-only cursor-pointer"
        whileHover={prefersReducedMotion ? undefined : { scale: 1.1 }}
      >
        <MasterPlanLogoImage alt={logoAlt} />
      </m.button>
      <noscript>
        <a
          href={EASTER_EGG_GIF}
          target="_blank"
          rel="noopener noreferrer"
          className="nojs-inline-flex cursor-pointer"
        >
          <MasterPlanLogoImage alt={logoAlt} />
        </a>
      </noscript>
    </div>
  );
}

export default function MasterPlan() {
  const { t } = useTranslation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [showGif, setShowGif] = useState(false);
  const phases = getPhases(t);
  const easterEggAlt = t("masterPlan.easterEggAlt");
  const logoAlt = t("masterPlan.logoAlt");

  return (
    <section className="home-section overflow-x-clip">
      <div className="mx-auto max-w-6xl">
        <MasterPlanIntro
          prefersReducedMotion={prefersReducedMotion}
          subtitle={t("masterPlan.subtitle")}
          t={t}
        />
        <PhaseTimeline
          epilogue={t("masterPlan.epilogue")}
          epilogueFinal={t("masterPlan.epilogueFinal")}
          phases={phases}
          prefersReducedMotion={prefersReducedMotion}
          sectionLabel={t("masterPlan.sectionLabel")}
        />
        <EndLogo
          logoAlt={logoAlt}
          onClick={() => setShowGif(true)}
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>

      <EasterEggOverlay
        imageSrc={EASTER_EGG_GIF}
        alt={easterEggAlt}
        open={showGif}
        onOpenChange={setShowGif}
      />
    </section>
  );
}
