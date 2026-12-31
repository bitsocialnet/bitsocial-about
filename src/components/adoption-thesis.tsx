import { m } from "framer-motion";
import { DollarSign, Server, ShieldCheck, type LucideIcon } from "lucide-react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

type Pillar = {
  icon: LucideIcon;
  label: string;
};

type CohortId = "innovators" | "earlyAdopters" | "earlyMajority" | "lateMajority" | "laggards";

// The technology-adoption split cuts the bell at whole standard deviations, so five equal columns
// one deviation wide put each band directly above its own text. The last column stops at +2.
const COLUMN = 200;
const WIDTH = COLUMN * 5;
const MEAN = COLUMN * 3;
const CHASM_X = COLUMN * 2;
// Half the width of the break in the curve, taken equally from the bands on either side.
const CHASM_HALF_GAP = 20;
const BASELINE = 210;
const PEAK = 34;

function curveY(x: number) {
  return BASELINE - Math.exp(-((x - MEAN) ** 2) / (2 * COLUMN * COLUMN)) * (BASELINE - PEAK);
}

function curvePoints(start: number, end: number): string {
  let points = "";
  for (let x = start; x <= end; x += 5) {
    points += `${x === start ? "" : " "}${x},${curveY(x).toFixed(1)}`;
  }
  return points;
}

const CURVE_PATHS = [
  `M${curvePoints(0, CHASM_X - CHASM_HALF_GAP)}`,
  `M${curvePoints(CHASM_X + CHASM_HALF_GAP, WIDTH)}`,
];

const COHORTS: Array<{
  color: string;
  id: CohortId;
  labelKey: string;
  reasonKey: string;
}> = [
  {
    id: "innovators",
    labelKey: "adoptionThesis.cohorts.innovators.label",
    reasonKey: "adoptionThesis.cohorts.innovators.reason",
    color: "#6cb0fb",
  },
  {
    id: "earlyAdopters",
    labelKey: "adoptionThesis.cohorts.earlyAdopters.label",
    reasonKey: "adoptionThesis.cohorts.earlyAdopters.reason",
    color: "#3b82f6",
  },
  {
    id: "earlyMajority",
    labelKey: "adoptionThesis.cohorts.earlyMajority.label",
    reasonKey: "adoptionThesis.cohorts.earlyMajority.reason",
    color: "#2563eb",
  },
  {
    id: "lateMajority",
    labelKey: "adoptionThesis.cohorts.lateMajority.label",
    reasonKey: "adoptionThesis.cohorts.lateMajority.reason",
    color: "#2f55b8",
  },
  {
    id: "laggards",
    labelKey: "adoptionThesis.cohorts.laggards.label",
    reasonKey: "adoptionThesis.cohorts.laggards.reason",
    color: "#64748b",
  },
];

function getPillars(t: TFunction): Pillar[] {
  return [
    {
      icon: ShieldCheck,
      label: t("adoptionThesis.pillars.adminless.label"),
    },
    {
      icon: Server,
      label: t("adoptionThesis.pillars.serverless.label"),
    },
    {
      icon: DollarSign,
      label: t("adoptionThesis.pillars.economics.label"),
    },
  ];
}

function PillarStrip({ pillars }: { pillars: Pillar[] }) {
  return (
    <ul className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6">
      {pillars.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-blue-core/35 bg-blue-core/[0.08] text-blue-glow dark:border-blue-core/50 dark:bg-blue-core/[0.16]"
          >
            <Icon className="h-5 w-5" />
          </span>
          <p className="font-display text-base font-semibold leading-tight text-foreground/95">
            {label}
          </p>
        </li>
      ))}
    </ul>
  );
}

function AdoptionCurve({ prefersReducedMotion }: { prefersReducedMotion: boolean }) {
  const { t, i18n } = useTranslation();
  const direction = i18n.dir();
  // A new key remounts the path when the preference turns to reduced motion after hydration;
  // otherwise it would keep the zero-length dash of the hydrated pathLength reveal.
  const pathKey = prefersReducedMotion ? "static" : "animated";
  const motionProps = prefersReducedMotion
    ? {}
    : {
        initial: { pathLength: 0 },
        whileInView: { pathLength: 1 },
        viewport: { once: true },
        transition: { duration: 1.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    // The curve reads left to right in every language, so its columns must not mirror under it.
    <div dir="ltr" className="mt-7">
      {/* Phones scroll the chart sideways so every reason stays under its own band. */}
      <div
        role="region"
        aria-label={t("adoptionThesis.sectionLabel")}
        tabIndex={0}
        className="-mx-[var(--space-surface)] overflow-x-auto overscroll-x-contain px-[var(--space-surface)] [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0"
      >
        <div className="w-[42rem] md:w-full">
          <span
            dir={direction}
            className="relative block w-fit -translate-x-1/2 rounded-full bg-blue-core/10 px-2.5 py-0.5 font-display text-xs font-semibold text-blue-core dark:text-[#7cb2ff] md:text-sm"
            style={{ left: `${(CHASM_X / WIDTH) * 100}%` }}
          >
            {t("adoptionThesis.curve.chasm")}
          </span>
          <svg
            viewBox={`0 0 ${WIDTH} ${BASELINE}`}
            className="block w-full select-none"
            role="img"
            aria-label={t("adoptionThesis.diagramLabel")}
          >
            <defs>
              <linearGradient
                id="adoption-curve-stroke"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2={WIDTH}
                y2="0"
              >
                <stop offset="0" stopColor="#1a4fd0" />
                <stop offset="0.55" stopColor="#2563eb" />
                <stop offset="1" stopColor="#7cb2ff" />
              </linearGradient>
            </defs>

            {COHORTS.map(({ id, color }, index) => {
              const left = index * COLUMN;
              const start = left === CHASM_X ? left + CHASM_HALF_GAP : left;
              const end = left + COLUMN === CHASM_X ? CHASM_X - CHASM_HALF_GAP : left + COLUMN;
              return (
                <path
                  key={id}
                  d={`M${start},${BASELINE} L${curvePoints(start, end)} L${end},${BASELINE} Z`}
                  fill={color}
                  fillOpacity={0.38}
                />
              );
            })}

            {COHORTS.slice(1).map(({ id }, index) => {
              const x = (index + 1) * COLUMN;
              if (x === CHASM_X) return null;
              return (
                <line
                  key={id}
                  x1={x}
                  x2={x}
                  y1={curveY(x)}
                  y2={BASELINE}
                  stroke="currentColor"
                  className="text-muted-foreground/30"
                  strokeWidth={1.5}
                  strokeDasharray="4 6"
                />
              );
            })}

            <path
              d={`M${CHASM_X},0 V${BASELINE}`}
              stroke="currentColor"
              className="text-blue-glow"
              strokeWidth={2}
              strokeDasharray="3 6"
            />

            {CURVE_PATHS.map((d) => (
              <m.path
                key={`${pathKey}-${d}`}
                d={d}
                fill="none"
                stroke="url(#adoption-curve-stroke)"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3.5}
                {...motionProps}
              />
            ))}
          </svg>

          <ul className="grid grid-cols-5 border-t border-[var(--glass-border-subtle)] pt-4">
            {COHORTS.map(({ id, labelKey, reasonKey }) => (
              <li key={id} dir={direction} className="px-2.5 text-center">
                <p className="text-xs text-muted-foreground md:text-sm">{t(labelKey)}</p>
                <p className="mt-1 font-display text-sm font-semibold leading-snug text-balance text-foreground/95">
                  {t(reasonKey)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p
        dir={direction}
        className="mx-auto mt-6 max-w-lg text-balance text-center text-sm italic leading-relaxed text-muted-foreground"
      >
        {t("adoptionThesis.curve.caption")}
      </p>
    </div>
  );
}

export default function AdoptionThesis() {
  const { t } = useTranslation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const pillars = getPillars(t);
  // Reduced motion jumps hydrated reveals to their end state; see usePrefersReducedMotion.
  const reveal = (y: number, delay = 0, duration = 0.6) =>
    prefersReducedMotion
      ? { animate: { y: 0 }, transition: { duration: 0 } }
      : {
          initial: { y },
          whileInView: { y: 0 },
          viewport: { once: true },
          transition: { duration, delay },
        };

  return (
    <section className="home-section" aria-labelledby="adoption-thesis-title">
      <div className="mx-auto max-w-6xl">
        <div
          id="adoption-thesis"
          data-home-section-label
          className="scroll-mt-[99px] md:scroll-mt-[103px]"
        >
          <m.div
            {...reveal(14, 0, 0.5)}
            className="home-section-question mb-5 block text-center font-display text-balance text-muted-foreground"
          >
            <a
              href="#adoption-thesis"
              className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
            >
              {t("faq.items.adoption-thesis.question")}
            </a>
          </m.div>
        </div>

        <m.h2
          id="adoption-thesis-title"
          {...reveal(20, 0.1)}
          className="home-section-title mb-6 text-center font-display font-semibold text-balance text-headline"
        >
          {t("adoptionThesis.title")}
        </m.h2>

        <m.p
          {...reveal(20, 0.2)}
          className="home-section-lede mx-auto mb-10 text-center text-balance text-muted-foreground"
        >
          {t("adoptionThesis.supporting")}
        </m.p>

        <m.div
          {...reveal(20, 0.3)}
          className="glass-card surface-pad mx-auto max-w-4xl [overflow-wrap:anywhere]"
        >
          <PillarStrip pillars={pillars} />
          <AdoptionCurve prefersReducedMotion={prefersReducedMotion} />
        </m.div>
      </div>
    </section>
  );
}
