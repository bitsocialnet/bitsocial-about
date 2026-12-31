import {
  BlockchainFigure,
  FederatedFigure,
  PeerToPeerCommunitiesFigure,
} from "@/components/concept-figures/approach-figures";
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
  CompetingServicesFigure,
  FreeNetworkFigure,
  OptionalTokenFigure,
} from "@/components/concept-figures/economics-figures";
import {
  AppFiltersFigure,
  CommunityRulesFigure,
  TextOnlyFigure,
} from "@/components/concept-figures/moderation-figures";
import {
  PlanAllFigure,
  PlanBoardsFigure,
  PlanChainFigure,
  PlanFeedFigure,
  PlanProvidersFigure,
} from "@/components/concept-figures/master-plan-figures";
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
  "community-rules": [CommunityRulesFigure, "0 0 320 144"],
  "app-filters": [AppFiltersFigure, "0 0 320 144"],
  "text-only": [TextOnlyFigure, "0 0 320 144"],
  "free-network": [FreeNetworkFigure, "0 0 320 144"],
  "competing-services": [CompetingServicesFigure, "0 0 320 144"],
  "optional-token": [OptionalTokenFigure, "0 0 320 144"],
  "plan-boards": [PlanBoardsFigure, "0 0 400 220"],
  "plan-feed": [PlanFeedFigure, "0 0 400 220"],
  "plan-chain": [PlanChainFigure, "0 0 400 220"],
  "plan-providers": [PlanProvidersFigure, "0 0 400 220"],
  "plan-all": [PlanAllFigure, "0 0 400 220"],
  "approach-federated": [FederatedFigure, "0 0 320 144"],
  "approach-blockchain": [BlockchainFigure, "0 0 320 144"],
  "approach-bitsocial": [PeerToPeerCommunitiesFigure, "0 0 320 144"],
} as const;

export type ConceptFigureId = keyof typeof FIGURES;
export type ConceptFigureVariant = "header" | "stage" | "plain";

const VARIANT_WRAPPER: Record<ConceptFigureVariant, string> = {
  header: "relative overflow-hidden border-b border-[var(--glass-border-subtle)] px-4 py-4",
  stage: "relative w-full max-w-[26rem] select-none",
  plain: "",
};

const VARIANT_SVG: Record<ConceptFigureVariant, string> = {
  header: "mx-auto block h-auto w-11/12 max-w-[18rem]",
  stage: "mx-auto block h-auto w-5/6",
  plain: "mx-auto block h-auto w-full",
};

/**
 * Most drawings restate the adjacent localized copy and stay hidden from assistive technology.
 * Pass `label` when the drawing shows something the copy does not say.
 */
export default function ConceptFigure({
  className,
  id,
  label,
  svgClassName,
  variant = "header",
}: {
  className?: string;
  id: ConceptFigureId;
  label?: string;
  svgClassName?: string;
  variant?: ConceptFigureVariant;
}) {
  const [Drawing, viewBox] = FIGURES[id];

  return (
    <div aria-hidden={label ? undefined : true} className={cn(VARIANT_WRAPPER[variant], className)}>
      <svg
        role={label ? "img" : undefined}
        aria-label={label}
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
