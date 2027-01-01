import { m } from "framer-motion";
import { Puzzle, Server, User, type LucideIcon } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

const OPTION_KEYS = [
  "arbitraryChallenges.options.code",
  "arbitraryChallenges.options.service",
  "arbitraryChallenges.options.proof",
  "arbitraryChallenges.options.next",
];

// Solid page color under the tint, so the background network does not run through the text.
const challengeSurfaceClassName =
  "border-blue-core/40 bg-background bg-gradient-to-b from-blue-core/[0.05] to-blue-core/[0.05] dark:border-blue-core/55 dark:from-blue-core/[0.12] dark:to-blue-core/[0.12]";

function PeerNode({
  label,
  hint,
  icon: Icon,
  highlight = false,
}: {
  label: string;
  hint: string;
  icon: LucideIcon;
  highlight?: boolean;
}) {
  return (
    <div
      className={`relative flex items-center gap-3 rounded-2xl border px-4 py-3 ${
        highlight ? challengeSurfaceClassName : "border-border bg-background"
      }`}
    >
      <Icon
        className={`h-5 w-5 shrink-0 ${highlight ? "text-blue-glow" : "text-foreground/90"}`}
        aria-hidden
      />
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold leading-tight text-foreground/88">
          {label}
        </p>
        <p className="text-xs leading-tight text-muted-foreground/90">{hint}</p>
      </div>
    </div>
  );
}

function ExchangeConnector({
  t,
  prefersReducedMotion,
}: {
  t: (key: string) => string;
  prefersReducedMotion: boolean;
}) {
  // A new key remounts the paths when the preference turns to reduced motion after hydration;
  // otherwise they would keep the zero-length dash of the hydrated pathLength reveal.
  const pathKey = prefersReducedMotion ? "static" : "animated";
  const requestLabel = t("arbitraryChallenges.diagram.request");
  const challengeLabel = t("arbitraryChallenges.diagram.challenge");

  return (
    <div className="relative flex w-full items-center justify-center md:w-auto">
      {/* Mobile vertical */}
      <div className="flex w-full flex-col items-center gap-1.5 md:hidden">
        <span className="text-sm text-muted-foreground">{requestLabel}</span>
        <svg
          aria-hidden
          className="text-blue-glow/60 dark:text-blue-glow/75"
          width="40"
          height="64"
          viewBox="0 0 40 64"
          fill="none"
        >
          <m.path
            key={`request-${pathKey}`}
            d="M14 6 L14 58"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="3 4"
            strokeLinecap="round"
            {...(prefersReducedMotion
              ? {}
              : {
                  initial: { pathLength: 0 },
                  whileInView: { pathLength: 1 },
                  viewport: { once: true },
                  transition: { duration: 0.9, delay: 0.2 },
                })}
          />
          <path d="M8 50 L14 58 L20 50" stroke="currentColor" strokeWidth="1.4" fill="none" />
          <m.path
            key={`challenge-${pathKey}`}
            d="M26 58 L26 6"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="3 4"
            strokeLinecap="round"
            {...(prefersReducedMotion
              ? {}
              : {
                  initial: { pathLength: 0 },
                  whileInView: { pathLength: 1 },
                  viewport: { once: true },
                  transition: { duration: 0.9, delay: 0.35 },
                })}
          />
          <path d="M20 14 L26 6 L32 14" stroke="currentColor" strokeWidth="1.4" fill="none" />
        </svg>
        <span className="text-sm text-muted-foreground">{challengeLabel}</span>
      </div>

      {/* Desktop horizontal */}
      <div className="hidden flex-col items-center md:flex">
        <span className="text-sm mb-1 text-muted-foreground">{requestLabel}</span>
        <svg
          aria-hidden
          className="text-blue-glow/60 dark:text-blue-glow/75"
          width="180"
          height="44"
          viewBox="0 0 180 44"
          fill="none"
        >
          <m.path
            key={`request-${pathKey}`}
            d="M8 14 L172 14"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="3 4"
            strokeLinecap="round"
            {...(prefersReducedMotion
              ? {}
              : {
                  initial: { pathLength: 0 },
                  whileInView: { pathLength: 1 },
                  viewport: { once: true },
                  transition: { duration: 0.9, delay: 0.2 },
                })}
          />
          <path d="M164 8 L172 14 L164 20" stroke="currentColor" strokeWidth="1.4" fill="none" />
          <m.path
            key={`challenge-${pathKey}`}
            d="M172 30 L8 30"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="3 4"
            strokeLinecap="round"
            {...(prefersReducedMotion
              ? {}
              : {
                  initial: { pathLength: 0 },
                  whileInView: { pathLength: 1 },
                  viewport: { once: true },
                  transition: { duration: 0.9, delay: 0.35 },
                })}
          />
          <path d="M16 24 L8 30 L16 36" stroke="currentColor" strokeWidth="1.4" fill="none" />
        </svg>
        <span className="text-sm mt-1 text-muted-foreground">{challengeLabel}</span>
      </div>
    </div>
  );
}

function NodeModuleConnector({ prefersReducedMotion }: { prefersReducedMotion: boolean }) {
  // A new key remounts the paths when the preference turns to reduced motion after hydration;
  // otherwise they would keep the zero-length dash of the hydrated pathLength reveal.
  const pathKey = prefersReducedMotion ? "static" : "animated";
  const dashAnim = prefersReducedMotion
    ? {}
    : {
        initial: { pathLength: 0 },
        whileInView: { pathLength: 1 },
        viewport: { once: true },
        transition: { duration: 0.5, delay: 0.45 },
      };

  return (
    <span
      aria-hidden
      className="absolute left-1/2 top-full -translate-x-1/2 text-blue-core/50 dark:text-blue-core/65"
    >
      {/* Mobile bridge: node bottom → challenge module (32px gap) */}
      <svg className="block md:hidden" width="16" height="32" viewBox="0 0 16 32" fill="none">
        <m.path
          key={pathKey}
          d="M8 0 L8 32"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray="3 4"
          strokeLinecap="round"
          {...dashAnim}
        />
      </svg>
      {/* Desktop bridge: node sits 8px above the grid baseline, so the run is 40px */}
      <svg className="hidden md:block" width="16" height="40" viewBox="0 0 16 40" fill="none">
        <m.path
          key={pathKey}
          d="M8 0 L8 40"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray="3 4"
          strokeLinecap="round"
          {...dashAnim}
        />
      </svg>
    </span>
  );
}

function ProtocolDiagram({
  t,
  prefersReducedMotion,
}: {
  t: (key: string) => string;
  prefersReducedMotion: boolean;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-2">
      <div className="flex justify-center md:justify-end">
        <PeerNode
          label={t("arbitraryChallenges.diagram.user")}
          hint={t("arbitraryChallenges.diagram.userHint")}
          icon={User}
        />
      </div>

      <ExchangeConnector t={t} prefersReducedMotion={prefersReducedMotion} />

      <div className="flex justify-center md:justify-start">
        <div className="relative">
          <PeerNode
            label={t("arbitraryChallenges.diagram.node")}
            hint={t("arbitraryChallenges.diagram.nodeHint")}
            icon={Server}
            highlight
          />
          <NodeModuleConnector prefersReducedMotion={prefersReducedMotion} />
        </div>
      </div>
    </div>
  );
}

function ChallengeModule({ t }: { t: (key: string) => string }) {
  return (
    <div className={`mx-auto max-w-2xl rounded-2xl border p-5 md:p-6 ${challengeSurfaceClassName}`}>
      <div className="flex items-center justify-center gap-3">
        <Puzzle className="h-5 w-5 shrink-0 text-blue-glow" aria-hidden />
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold leading-tight text-foreground/88">
            {t("arbitraryChallenges.diagram.module")}
          </p>
          <p className="text-xs leading-tight text-muted-foreground/90">
            {t("arbitraryChallenges.diagram.moduleHint")}
          </p>
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-1.5 text-sm font-medium text-foreground/90">
        {OPTION_KEYS.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
    </div>
  );
}

export default function ArbitraryChallenges() {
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

  return (
    <section className="home-section" aria-labelledby="arbitrary-challenges-title">
      <div className="mx-auto max-w-6xl">
        <div
          id="arbitrary-challenges"
          data-home-section-label
          className="scroll-mt-[99px] md:scroll-mt-[103px]"
        >
          <m.div
            {...reveal(14, 0, 0.5)}
            className="home-section-question mb-5 block text-center font-display text-balance text-muted-foreground"
          >
            <a
              href="#arbitrary-challenges"
              className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
            >
              {t("faq.items.arbitrary-challenges.question")}
            </a>
          </m.div>
        </div>

        <m.h2
          id="arbitrary-challenges-title"
          {...reveal(20, 0.1)}
          className="home-section-title mb-6 text-center font-display font-semibold text-balance text-headline"
        >
          {t("arbitraryChallenges.title")}
        </m.h2>

        <m.p
          {...reveal(20, 0.2)}
          className="home-section-lede mx-auto mb-12 text-balance text-center text-muted-foreground"
        >
          <Trans
            i18nKey="arbitraryChallenges.supporting"
            components={{
              antiSpamChallenge: (
                <Link
                  to="/projects?category=anti-spam"
                  className="font-semibold text-foreground underline decoration-blue-core/35 underline-offset-4 transition-colors hover:text-link-emphasis hover:decoration-blue-glow"
                />
              ),
            }}
          />
        </m.p>

        <m.div {...reveal(20, 0.3)} className="mx-auto max-w-3xl">
          <ProtocolDiagram t={t} prefersReducedMotion={prefersReducedMotion} />

          <div className="mt-8">
            <ChallengeModule t={t} />
          </div>
        </m.div>

        <m.blockquote
          {...reveal(0, 0.6, 0.8)}
          className="mx-auto mt-14 block max-w-2xl text-balance text-center text-sm italic text-muted-foreground/90 md:text-base"
        >
          &ldquo;{t("arbitraryChallenges.quote")}&rdquo;
          <span className="mt-1 block not-italic">{t("arbitraryChallenges.quoteAttribution")}</span>
        </m.blockquote>
      </div>
    </section>
  );
}
