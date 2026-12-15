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
import {
  OneRulebookFigure,
  RentedIdentityFigure,
  SingleOwnerFigure,
} from "@/components/concept-figures/problem-figures";
import { cn } from "@/lib/utils";

const FIGURES = {
  "rented-identity": [RentedIdentityFigure, "0 0 320 144"],
  "single-owner": [SingleOwnerFigure, "0 0 320 144"],
  "one-rulebook": [OneRulebookFigure, "0 0 320 144"],
  "open-source": [OpenSourceFigure, "0 0 380 210"],
  "peer-to-peer": [PeerToPeerFigure, "0 0 380 210"],
  "social-apps": [SocialAppsFigure, "0 0 380 210"],
  "no-servers": [NoServersFigure, "0 0 380 210"],
  "no-global-bans": [NoGlobalBansFigure, "0 0 380 210"],
  "cryptographic-property": [CryptographicPropertyFigure, "0 0 380 210"],
  "browser-node": [BrowserNodeFigure, "0 0 420 184"],
  "browser-unstoppable": [BrowserUnstoppableFigure, "0 0 420 184"],
  "community-rules": [CommunityRulesFigure, "0 0 320 132"],
  "app-filters": [AppFiltersFigure, "0 0 320 132"],
  "text-only": [TextOnlyFigure, "0 0 320 132"],
  "plan-boards": [PlanBoardsFigure, "0 0 400 220"],
  "plan-feed": [PlanFeedFigure, "0 0 400 220"],
  "plan-chain": [PlanChainFigure, "0 0 400 220"],
  "plan-providers": [PlanProvidersFigure, "0 0 400 220"],
  "plan-all": [PlanAllFigure, "0 0 400 220"],
} as const;

export type ConceptFigureId = keyof typeof FIGURES;
export type ConceptFigureVariant = "header" | "band" | "stage";

const VARIANT_WRAPPER: Record<ConceptFigureVariant, string> = {
  header: "relative overflow-hidden border-b border-[var(--glass-border-subtle)] px-4 py-4",
  band: "relative overflow-hidden border-y border-[var(--glass-border-subtle)] px-4 py-4",
  stage: "relative w-full max-w-[26rem] select-none",
};

const VARIANT_SVG: Record<ConceptFigureVariant, string> = {
  header: "mx-auto block h-auto w-11/12 max-w-[18rem]",
  band: "mx-auto block h-auto w-11/12 max-w-[17rem]",
  stage: "mx-auto block h-auto w-5/6",
};

/** Each drawing restates the adjacent localized copy without adding text or motion. */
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
  const [Drawing, viewBox] = FIGURES[id];

  return (
    <div aria-hidden="true" className={cn(VARIANT_WRAPPER[variant], className)}>
      <svg
        viewBox={viewBox}
        className={cn("concept-figure", VARIANT_SVG[variant], svgClassName)}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Drawing />
      </svg>
    </div>
  );
}
