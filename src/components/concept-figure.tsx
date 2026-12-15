import { type ReactNode, useId } from "react";
import {
  BrowserNodeFigure,
  BrowserUnstoppableFigure,
} from "@/components/concept-figures/browser-figures";
import {
  CryptographicPropertyFigure,
  NoGlobalBansFigure,
  NoServersFigure,
  OpenSourceFigure,
  PeerToPeerFigure,
  SocialAppsFigure,
} from "@/components/concept-figures/feature-figures";
import {
  PlanAllFigure,
  PlanBoardsFigure,
  PlanChainFigure,
  PlanFeedFigure,
  PlanProvidersFigure,
} from "@/components/concept-figures/master-plan-figures";
import {
  AppFiltersFigure,
  CommunityRulesFigure,
  TextOnlyFigure,
} from "@/components/concept-figures/moderation-figures";
import { SchematicDefs } from "@/components/concept-figures/primitives";
import {
  OneRulebookFigure,
  RentedIdentityFigure,
  SingleOwnerFigure,
} from "@/components/concept-figures/problem-figures";
import { cn } from "@/lib/utils";

export type ConceptFigureId =
  | "rented-identity"
  | "single-owner"
  | "one-rulebook"
  | "browser-node"
  | "browser-unstoppable"
  | "community-rules"
  | "app-filters"
  | "text-only"
  | "open-source"
  | "peer-to-peer"
  | "social-apps"
  | "no-servers"
  | "no-global-bans"
  | "cryptographic-property"
  | "plan-boards"
  | "plan-feed"
  | "plan-chain"
  | "plan-providers"
  | "plan-all";

export type ConceptFigureVariant = "header" | "band" | "stage";

interface FigureSpec {
  render: (uid: string) => ReactNode;
  tone: "neutral" | "protocol";
  viewBox: string;
}

const FIGURE_SPECS: Record<ConceptFigureId, FigureSpec> = {
  "rented-identity": {
    viewBox: "0 0 320 144",
    tone: "neutral",
    render: (uid) => <RentedIdentityFigure uid={uid} />,
  },
  "single-owner": {
    viewBox: "0 0 320 144",
    tone: "neutral",
    render: (uid) => <SingleOwnerFigure uid={uid} />,
  },
  "one-rulebook": {
    viewBox: "0 0 320 144",
    tone: "neutral",
    render: (uid) => <OneRulebookFigure uid={uid} />,
  },
  "open-source": {
    viewBox: "0 0 380 210",
    tone: "protocol",
    render: (uid) => <OpenSourceFigure uid={uid} />,
  },
  "peer-to-peer": {
    viewBox: "0 0 380 210",
    tone: "protocol",
    render: (uid) => <PeerToPeerFigure uid={uid} />,
  },
  "social-apps": {
    viewBox: "0 0 380 210",
    tone: "protocol",
    render: (uid) => <SocialAppsFigure uid={uid} />,
  },
  "no-servers": {
    viewBox: "0 0 380 210",
    tone: "protocol",
    render: (uid) => <NoServersFigure uid={uid} />,
  },
  "no-global-bans": {
    viewBox: "0 0 380 210",
    tone: "protocol",
    render: (uid) => <NoGlobalBansFigure uid={uid} />,
  },
  "cryptographic-property": {
    viewBox: "0 0 380 210",
    tone: "protocol",
    render: (uid) => <CryptographicPropertyFigure uid={uid} />,
  },
  "browser-node": {
    viewBox: "0 0 420 184",
    tone: "protocol",
    render: (uid) => <BrowserNodeFigure uid={uid} />,
  },
  "browser-unstoppable": {
    viewBox: "0 0 420 184",
    tone: "protocol",
    render: (uid) => <BrowserUnstoppableFigure uid={uid} />,
  },
  "community-rules": {
    viewBox: "0 0 320 132",
    tone: "protocol",
    render: (uid) => <CommunityRulesFigure uid={uid} />,
  },
  "app-filters": {
    viewBox: "0 0 320 132",
    tone: "protocol",
    render: (uid) => <AppFiltersFigure uid={uid} />,
  },
  "text-only": {
    viewBox: "0 0 320 132",
    tone: "protocol",
    render: (uid) => <TextOnlyFigure uid={uid} />,
  },
  "plan-boards": {
    viewBox: "0 0 400 220",
    tone: "protocol",
    render: (uid) => <PlanBoardsFigure uid={uid} />,
  },
  "plan-feed": {
    viewBox: "0 0 400 220",
    tone: "protocol",
    render: (uid) => <PlanFeedFigure uid={uid} />,
  },
  "plan-chain": {
    viewBox: "0 0 400 220",
    tone: "protocol",
    render: (uid) => <PlanChainFigure uid={uid} />,
  },
  "plan-providers": {
    viewBox: "0 0 400 220",
    tone: "protocol",
    render: (uid) => <PlanProvidersFigure uid={uid} />,
  },
  "plan-all": {
    viewBox: "0 0 400 220",
    tone: "protocol",
    render: (uid) => <PlanAllFigure uid={uid} />,
  },
};

const VARIANT_WRAPPER: Record<ConceptFigureVariant, string> = {
  header:
    "relative overflow-hidden border-b border-[var(--glass-border-subtle)] bg-foreground/[0.025] px-4 py-3 text-foreground/85 dark:bg-white/[0.02]",
  band: "relative overflow-hidden border-y border-[var(--glass-border-subtle)] bg-foreground/[0.025] px-4 py-3 text-foreground/85 dark:bg-white/[0.02]",
  stage: "relative w-full max-w-[26rem] select-none text-foreground/85",
};

const VARIANT_SVG: Record<ConceptFigureVariant, string> = {
  header: "mx-auto block h-auto w-full max-w-[22rem]",
  band: "mx-auto block h-auto w-full max-w-[21rem]",
  stage: "mx-auto block h-auto w-full",
};

/**
 * Architectural schematic diagram restating a section's protocol claim.
 * Purely geometric & language-agnostic so all 36 locales, RTL, no-JS, and reduced-motion render identically.
 */
export default function ConceptFigure({
  className,
  id,
  svgClassName,
  variant = "header",
}: {
  className?: string;
  id: ConceptFigureId;
  svgClassName?: string;
  variant?: ConceptFigureVariant;
}) {
  const rawId = useId();
  const uid = `cf-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const spec = FIGURE_SPECS[id];

  return (
    <div aria-hidden="true" className={cn(VARIANT_WRAPPER[variant], className)}>
      {variant !== "stage" ? (
        <div
          className={cn(
            "pointer-events-none absolute inset-0",
            spec.tone === "protocol"
              ? "bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.06)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.11)_0%,transparent_70%)]"
              : "bg-[radial-gradient(ellipse_at_center,rgba(148,163,184,0.08)_0%,transparent_72%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.04)_0%,transparent_72%)]",
          )}
        />
      ) : null}
      <svg
        viewBox={spec.viewBox}
        className={cn("relative z-10", VARIANT_SVG[variant], svgClassName)}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <SchematicDefs uid={uid} />
        {spec.render(uid)}
      </svg>
    </div>
  );
}
