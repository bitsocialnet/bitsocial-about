import { m } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Minus, X } from "lucide-react";
import {
  Fragment,
  memo,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import EasterEggOverlay from "@/components/easter-egg-overlay";
import NetworkComparison from "@/components/network-comparison";
import { closeDeepComparisonHash, openDeepComparisonHash } from "@/lib/deep-comparison-history";
import { DOCS_LINKS } from "@/lib/docs-links";
import { useIsHydrated } from "@/lib/initial-render";
import { LANGUAGE_QUERY_PARAM } from "@/lib/locales";
import { THEME_QUERY_PARAM } from "@/lib/theme";
import { loadGsap, type TweenLike } from "@/lib/motion-runtime";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

const DEEP_COMPARISON_SERVICE_IDS = [
  "nostr",
  "bluesky",
  "mastodon",
  "lemmy",
  "farcaster",
  "lens",
  "deso",
  "steemit",
] as const;
type DeepComparisonServiceId = (typeof DEEP_COMPARISON_SERVICE_IDS)[number];

type Result = "benefit" | "limit" | "neutral";
type ApproachId = "federated" | "blockchain" | "bitsocial";
type Approach = { id: ApproachId; label: string; subtitle: string };

const ROW_KEYS = [
  "whoHoldsSwitch",
  "selfHostingCost",
  "scalingModel",
  "customAntiSpam",
  "postingCost",
] as const;
type RowKey = (typeof ROW_KEYS)[number];
const OVERVIEW_RESULTS: Record<RowKey, Record<ApproachId, Result>> = {
  whoHoldsSwitch: { federated: "limit", blockchain: "limit", bitsocial: "benefit" },
  selfHostingCost: { federated: "limit", blockchain: "neutral", bitsocial: "benefit" },
  scalingModel: { federated: "limit", blockchain: "limit", bitsocial: "benefit" },
  // Elsewhere this is mostly set for a whole server or chain, not chosen by each community.
  customAntiSpam: { federated: "neutral", blockchain: "neutral", bitsocial: "benefit" },
  postingCost: { federated: "benefit", blockchain: "limit", bitsocial: "benefit" },
};
type ComparisonRow = {
  label: string;
  values: Record<ApproachId, string>;
  results: Record<ApproachId, Result>;
};

const DEEP_COMPARISON_ROW_KEYS = [
  "hosting",
  "dataLayer",
  "portability",
  "communityModel",
  "replies",
  "identity",
  "contentDiscovery",
  "tradeoff",
] as const;
type DeepComparisonRowKey = (typeof DEEP_COMPARISON_ROW_KEYS)[number];
type DeepComparisonRow = {
  bitsocial: string;
  detail: string;
  bitsocialDetail?: string;
  results: Record<"bitsocial" | "service", Result>;
  id: DeepComparisonRowKey;
  label: string;
  service: string;
  sources: DeepComparisonSource[];
};
type DeepComparisonSource = {
  href: string;
  label: string;
  shortLabel: string;
};
type DeepComparison = {
  docsHref: string;
  id: DeepComparisonServiceId;
  label: string;
  rows: DeepComparisonRow[];
};

const DEEP_COMPARISON_HASH_BY_SERVICE: Record<DeepComparisonServiceId, string> = {
  nostr: "nostr-comparison",
  bluesky: "bluesky-comparison",
  mastodon: "mastodon-comparison",
  lemmy: "lemmy-comparison",
  farcaster: "farcaster-comparison",
  lens: "lens-comparison",
  deso: "deso-comparison",
  steemit: "steemit-comparison",
};
// Some services share a guide. Link to the section relevant to each comparison.
const DEEP_COMPARISON_DOCS_HREF_BY_SERVICE: Record<DeepComparisonServiceId, string> = {
  nostr: DOCS_LINKS.nostrComparison,
  bluesky: DOCS_LINKS.blueskyComparison,
  mastodon: `${DOCS_LINKS.activityPubComparison}#identity-belongs-to-a-domain`,
  lemmy: `${DOCS_LINKS.activityPubComparison}#where-a-community-lives`,
  farcaster: DOCS_LINKS.farcasterComparison,
  lens: `${DOCS_LINKS.blockchainSocialComparison}#lens`,
  deso: `${DOCS_LINKS.blockchainSocialComparison}#deso`,
  steemit: `${DOCS_LINKS.blockchainSocialComparison}#steem`,
};
const SOURCES = {
  bitsocialHardware: {
    label: "Bitsocial node requirements",
    shortLabel: "Bitsocial Hardware",
    href: "https://docs.bitsocial.net/hardware-requirements/",
  },
  bitsocialProtocol: {
    label: "Bitsocial peer-to-peer protocol",
    shortLabel: "Bitsocial Protocol",
    href: DOCS_LINKS.peerToPeerProtocol,
  },
  blueskyPds: {
    label: "Hosting a Bluesky personal data server",
    shortLabel: "Bluesky PDS",
    href: "https://github.com/bluesky-social/pds#configure-dns-for-your-domain",
  },
  mastodonServerMigration: {
    label: "Moving a Mastodon server",
    shortLabel: "Mastodon Hosting",
    href: "https://docs.joinmastodon.org/admin/migrating/",
  },
  lemmyHosting: {
    label: "Hosting a Lemmy instance",
    shortLabel: "Lemmy Hosting",
    href: "https://join-lemmy.org/docs/administration/install_docker.html",
  },
  atprotoOverview: {
    label: "AT Protocol overview",
    shortLabel: "ATProto Overview",
    href: "https://atproto.com/guides/overview",
  },
  atprotoRepository: {
    label: "AT Protocol repository specification",
    shortLabel: "ATProto Repository",
    href: "https://atproto.com/specs/repository",
  },
  atprotoSelfHosting: {
    label: "AT Protocol self-hosting guide",
    shortLabel: "ATProto Self-hosting",
    href: "https://atproto.com/guides/self-hosting",
  },
  atprotoIdentity: {
    label: "AT Protocol identity guide",
    shortLabel: "ATProto Identity",
    href: "https://atproto.com/guides/identity",
  },
  atprotoFeeds: {
    label: "AT Protocol custom feeds guide",
    shortLabel: "ATProto Feeds",
    href: "https://atproto.com/guides/feeds",
  },
  blueskyThreadgate: {
    label: "Bluesky reply controls",
    shortLabel: "Threadgate",
    href: "https://github.com/bluesky-social/atproto/blob/main/packages/bsky/lexicons/app/bsky/feed/threadgate.json",
  },
  nip01: {
    label: "NIP-01: basic relay protocol",
    shortLabel: "NIP-01",
    href: "https://github.com/nostr-protocol/nips/blob/master/01.md",
  },
  nip29: {
    label: "NIP-29: relay-based groups",
    shortLabel: "NIP-29",
    href: "https://nips.nostr.com/29",
  },
  nip42: {
    label: "NIP-42: relay authentication",
    shortLabel: "NIP-42",
    href: "https://nips.nostr.com/42",
  },
  nip50: { label: "NIP-50: relay search", shortLabel: "NIP-50", href: "https://nips.nostr.com/50" },
  nip65: {
    label: "NIP-65: relay list metadata and outbox",
    shortLabel: "NIP-65",
    href: "https://nips.nostr.com/65",
  },
  bitsocialBrowserP2pDocs: {
    label: "Bitsocial Docs: Browser Peer-to-Peer",
    shortLabel: "Browser P2P",
    href: DOCS_LINKS.browserP2P,
  },
  bitsocialChallengesDocs: {
    label: "Bitsocial Docs: Custom Anti-Spam Challenges",
    shortLabel: "Bitsocial Docs",
    href: DOCS_LINKS.customChallenges,
  },
  bitsocialDiscoveryDocs: {
    label: "Bitsocial Docs: Content Discovery",
    shortLabel: "Bitsocial Docs",
    href: DOCS_LINKS.contentDiscovery,
  },
  bitsocialIdentityDocs: {
    label: "Bitsocial Docs: Identity and Community Ownership",
    shortLabel: "Bitsocial Docs",
    href: DOCS_LINKS.identityAndOwnership,
  },
  bitsocialModerationDocs: {
    label: "Bitsocial Docs: Local Moderation",
    shortLabel: "Bitsocial Moderation",
    href: DOCS_LINKS.localModeration,
  },
  bitsocialPersistenceDocs: {
    label: "Bitsocial Docs: Where Posts Live and How Long They Last",
    shortLabel: "Bitsocial Docs",
    href: DOCS_LINKS.contentPersistence,
  },
  bsip03: {
    label: "BSIP-3: Communities and Pages",
    shortLabel: "BSIP-3",
    href: "https://bsips.bitsocial.net/bsip-3",
  },
  mastodonActivityPub: {
    label: "Mastodon ActivityPub documentation",
    shortLabel: "Mastodon ActivityPub",
    href: "https://docs.joinmastodon.org/spec/activitypub/",
  },
  mastodonWebFinger: {
    label: "Mastodon WebFinger documentation",
    shortLabel: "Mastodon WebFinger",
    href: "https://docs.joinmastodon.org/spec/webfinger/",
  },
  mastodonAccountMigration: {
    label: "Mastodon account migration guide",
    shortLabel: "Mastodon Migration",
    href: "https://docs.joinmastodon.org/user/moving/",
  },
  mastodonModeration: {
    label: "Mastodon moderation actions",
    shortLabel: "Mastodon Moderation",
    href: "https://docs.joinmastodon.org/admin/moderation/",
  },
  mastodonRunServer: {
    label: "Mastodon running your own server guide",
    shortLabel: "Mastodon Hosting",
    href: "https://docs.joinmastodon.org/user/run-your-own/",
  },
  mastodonSignup: {
    label: "Mastodon signing up for an account",
    shortLabel: "Mastodon Signup",
    href: "https://docs.joinmastodon.org/user/signup/",
  },
  lemmyFederation: {
    label: "Lemmy federation documentation",
    shortLabel: "Lemmy Federation",
    href: "https://join-lemmy.org/docs/contributors/05-federation.html",
  },
  lemmyCensorship: {
    label: "Lemmy censorship resistance",
    shortLabel: "Lemmy Censorship",
    href: "https://join-lemmy.org/docs/users/05-censorship-resistance.html",
  },
  farcasterUsernames: {
    label: "Farcaster usernames",
    shortLabel: "Farcaster Usernames",
    href: "https://docs.farcaster.xyz/learn/what-is-farcaster/usernames",
  },
  farcasterChannels: {
    label: "Farcaster channels",
    shortLabel: "Farcaster Channels",
    href: "https://docs.farcaster.xyz/learn/what-is-farcaster/channels",
  },
  snapchainWhitepaper: {
    label: "Snapchain whitepaper",
    shortLabel: "Snapchain Whitepaper",
    href: "https://snapchain.farcaster.xyz/whitepaper",
  },
  snapchainHttpApi: {
    label: "Snapchain HTTP API",
    shortLabel: "Snapchain HTTP API",
    href: "https://snapchain.farcaster.xyz/reference/httpapi/httpapi",
  },
  farcasterArchitecture: {
    label: "Farcaster architecture overview",
    shortLabel: "Farcaster Architecture",
    href: "https://docs.farcaster.xyz/learn/architecture/overview",
  },
  farcasterStorage: {
    label: "Farcaster storage registry documentation",
    shortLabel: "Farcaster Storage",
    href: "https://docs.farcaster.xyz/reference/contracts/reference/storage-registry",
  },
  lensV3: {
    label: "Lens Protocol V3 repository",
    shortLabel: "Lens V3",
    href: "https://github.com/lens-protocol/lens-v3",
  },
  lensNews: {
    label: "Introducing the New Lens",
    shortLabel: "Lens V3 Intro",
    href: "https://lens.xyz/news/introducing-the-new-lens",
  },
  lensMetadata: {
    label: "Lens metadata standards",
    shortLabel: "Lens Metadata",
    href: "https://lens.xyz/docs/protocol/best-practices/metadata-standards",
  },
  desoOnChainData: {
    label: "DeSo on-chain data documentation",
    shortLabel: "DeSo On-chain Data",
    href: "https://docs.deso.org/deso-blockchain/on-chain-data",
  },
  desoModeration: {
    label: "DeSo content moderation documentation",
    shortLabel: "DeSo Moderation",
    href: "https://docs.deso.org/deso-blockchain/content-moderation",
  },
  desoFeeds: {
    label: "DeSo feeds and moderation documentation",
    shortLabel: "DeSo Feeds",
    href: "https://docs.deso.org/deso-features/feeds-and-moderation",
  },
  desoIdentity: {
    label: "DeSo identity documentation",
    shortLabel: "DeSo Identity",
    href: "https://docs.deso.org/deso-identity/identity",
  },
  desoSocialTransactions: {
    label: "DeSo Social Transactions API",
    shortLabel: "DeSo Social Tx",
    href: "https://docs.deso.org/deso-backend/construct-transactions/social-transactions-api",
  },
  steemGithub: {
    label: "Steem blockchain repository",
    shortLabel: "Steem GitHub",
    href: "https://github.com/steemit/steem",
  },
  steemDeveloperCommunities: {
    label: "Steem community operations",
    shortLabel: "Steem Communities",
    href: "https://developers.steem.io/api/broadcast_ops_communities/",
  },
  steemResourceCredits: {
    label: "Steem Resource Credits",
    shortLabel: "Steem RC",
    href: "https://developers.steem.io/api/rc_api/",
  },
  communityBackup: {
    label: "Bitsocial CLI community backup",
    shortLabel: "Bitsocial CLI",
    href: "https://github.com/bitsocialnet/bitsocial-cli#bitsocial-community-export-address",
  },
  bsoResolver: {
    label: "Ethereum registry for .bso names",
    shortLabel: ".bso",
    href: "https://github.com/bitsocialnet/bso-resolver#api",
  },
  nip05: {
    label: "Nostr domain identifiers",
    shortLabel: "NIP-05",
    href: "https://github.com/nostr-protocol/nips/blob/master/05.md",
  },
  atprotoGroups: {
    label: "AT Protocol group portability",
    shortLabel: "AT Groups",
    href: "https://atproto.com/blog/atmospheric-groups-intro",
  },
  atprotoSpaces: {
    label: "AT Protocol Spaces",
    shortLabel: "AT Spaces",
    href: "https://atproto.com/guides/spaces",
  },
  groupHost: {
    label: "Bluesky Group Host beta",
    shortLabel: "Group Host",
    href: "https://bsky.social/about/support/tos-group-host",
  },
  mastodonPosting: {
    label: "Mastodon post visibility",
    shortLabel: "Mastodon Posts",
    href: "https://docs.joinmastodon.org/user/posting/",
  },
  mastodonSearch: {
    label: "Mastodon search",
    shortLabel: "Mastodon Search",
    href: "https://docs.joinmastodon.org/user/network/",
  },
  lemmyModeration: {
    label: "Lemmy moderation",
    shortLabel: "Lemmy Moderation",
    href: "https://join-lemmy.org/docs/users/04-moderation.html",
  },
  lemmyBrowse: {
    label: "Finding communities on Lemmy",
    shortLabel: "Lemmy",
    href: "https://join-lemmy.org/docs/users/01-getting-started.html",
  },
  snapchainWriting: {
    label: "Writing to Snapchain",
    shortLabel: "Snapchain",
    href: "https://snapchain.farcaster.xyz/guides/writing-messages",
  },
  lensFeedRules: {
    label: "Lens feed rules",
    shortLabel: "Lens Feed Rules",
    href: "https://lens.xyz/docs/protocol/feeds/feed-rules",
  },
  lensPostRules: {
    label: "Lens post rules",
    shortLabel: "Lens Post Rules",
    href: "https://lens.xyz/docs/protocol/feeds/post-rules",
  },
  lensAccount: {
    label: "Creating a Lens account",
    shortLabel: "Lens Accounts",
    href: "https://lens.xyz/docs/protocol/accounts/create",
  },
  lensSponsorship: {
    label: "Lens transaction sponsorship",
    shortLabel: "Lens Sponsorship",
    href: "https://lens.xyz/docs/protocol/concepts/sponsorship",
  },
  desoMembership: {
    label: "DeSo associations and membership",
    shortLabel: "DeSo Associations",
    href: "https://docs.deso.org/deso-features/associations",
  },
  steemIndexer: {
    label: "Steemit community moderation",
    shortLabel: "Hivemind",
    href: "https://github.com/steemit/hivemind/blob/master/hive/indexer/community.py#L199-L224",
  },
  steemGlossary: {
    label: "Steem account keys and voting power",
    shortLabel: "Steem Glossary",
    href: "https://developers.steem.io/glossary/",
  },
} satisfies Record<string, DeepComparisonSource>;

// A mark describes the individual claim, never the whole service.
type Claim = {
  result: Result;
  sources: (keyof typeof SOURCES)[];
};
const CLAIMS: Record<DeepComparisonRowKey, Record<DeepComparisonServiceId | "bitsocial", Claim>> = {
  hosting: {
    nostr: { result: "limit", sources: ["nip29", "nip01"] },
    bluesky: { result: "limit", sources: ["blueskyPds", "atprotoSelfHosting"] },
    mastodon: { result: "limit", sources: ["mastodonRunServer"] },
    lemmy: { result: "limit", sources: ["lemmyHosting", "lemmyFederation"] },
    farcaster: { result: "limit", sources: ["farcasterStorage", "snapchainWriting"] },
    lens: { result: "limit", sources: ["lensSponsorship", "lensFeedRules"] },
    deso: { result: "limit", sources: ["desoSocialTransactions", "desoOnChainData"] },
    steemit: { result: "neutral", sources: ["steemResourceCredits", "steemGlossary"] },
    bitsocial: {
      result: "benefit",
      sources: ["bitsocialHardware", "bitsocialProtocol", "bitsocialChallengesDocs"],
    },
  },
  dataLayer: {
    nostr: { result: "limit", sources: ["nip01", "nip65"] },
    bluesky: { result: "limit", sources: ["atprotoOverview", "atprotoRepository"] },
    mastodon: { result: "limit", sources: ["mastodonActivityPub"] },
    lemmy: { result: "limit", sources: ["lemmyFederation"] },
    farcaster: { result: "limit", sources: ["snapchainHttpApi", "snapchainWhitepaper"] },
    lens: { result: "neutral", sources: ["lensMetadata", "lensV3"] },
    deso: { result: "limit", sources: ["desoOnChainData"] },
    steemit: { result: "limit", sources: ["steemGithub", "steemDeveloperCommunities"] },
    bitsocial: {
      result: "benefit",
      sources: ["bitsocialPersistenceDocs", "bitsocialBrowserP2pDocs"],
    },
  },
  portability: {
    nostr: { result: "neutral", sources: ["nip29"] },
    bluesky: { result: "neutral", sources: ["atprotoIdentity", "atprotoGroups"] },
    mastodon: {
      result: "neutral",
      sources: ["mastodonServerMigration", "mastodonAccountMigration"],
    },
    lemmy: { result: "limit", sources: ["lemmyFederation", "lemmyCensorship"] },
    farcaster: { result: "limit", sources: ["farcasterChannels", "farcasterArchitecture"] },
    lens: { result: "benefit", sources: ["lensV3", "lensNews"] },
    deso: { result: "benefit", sources: ["desoOnChainData", "desoMembership"] },
    steemit: { result: "benefit", sources: ["steemDeveloperCommunities", "steemGithub"] },
    bitsocial: { result: "benefit", sources: ["communityBackup", "bitsocialIdentityDocs"] },
  },
  communityModel: {
    nostr: { result: "neutral", sources: ["nip29"] },
    bluesky: { result: "neutral", sources: ["atprotoFeeds", "atprotoGroups", "groupHost"] },
    mastodon: { result: "neutral", sources: ["mastodonModeration"] },
    lemmy: { result: "limit", sources: ["lemmyModeration", "lemmyCensorship"] },
    farcaster: { result: "benefit", sources: ["farcasterChannels"] },
    lens: { result: "benefit", sources: ["lensFeedRules", "lensV3"] },
    deso: { result: "neutral", sources: ["desoMembership", "desoFeeds"] },
    steemit: { result: "benefit", sources: ["steemDeveloperCommunities"] },
    bitsocial: { result: "benefit", sources: ["bitsocialModerationDocs", "bsip03"] },
  },
  replies: {
    nostr: { result: "benefit", sources: ["nip29", "nip42"] },
    bluesky: { result: "benefit", sources: ["blueskyThreadgate", "atprotoSpaces"] },
    mastodon: { result: "benefit", sources: ["mastodonModeration", "mastodonPosting"] },
    lemmy: { result: "benefit", sources: ["lemmyModeration"] },
    farcaster: { result: "benefit", sources: ["farcasterChannels"] },
    lens: { result: "benefit", sources: ["lensPostRules", "lensFeedRules"] },
    deso: { result: "neutral", sources: ["desoSocialTransactions", "desoModeration"] },
    steemit: {
      result: "benefit",
      sources: ["steemResourceCredits", "steemDeveloperCommunities", "steemIndexer"],
    },
    bitsocial: {
      result: "benefit",
      sources: ["bitsocialChallengesDocs", "bitsocialModerationDocs"],
    },
  },
  identity: {
    nostr: { result: "benefit", sources: ["nip01", "nip05"] },
    bluesky: { result: "neutral", sources: ["atprotoIdentity", "atprotoRepository"] },
    mastodon: { result: "limit", sources: ["mastodonWebFinger", "mastodonAccountMigration"] },
    lemmy: { result: "limit", sources: ["lemmyFederation", "lemmyBrowse"] },
    farcaster: { result: "benefit", sources: ["farcasterUsernames", "snapchainWriting"] },
    lens: { result: "benefit", sources: ["lensAccount"] },
    deso: { result: "benefit", sources: ["desoIdentity", "desoSocialTransactions"] },
    steemit: { result: "benefit", sources: ["steemGlossary"] },
    bitsocial: { result: "benefit", sources: ["bitsocialIdentityDocs", "bsoResolver"] },
  },
  contentDiscovery: {
    nostr: { result: "benefit", sources: ["nip50", "nip29"] },
    bluesky: { result: "benefit", sources: ["atprotoFeeds", "atprotoOverview"] },
    mastodon: { result: "benefit", sources: ["mastodonSearch"] },
    lemmy: { result: "neutral", sources: ["lemmyBrowse"] },
    farcaster: { result: "benefit", sources: ["farcasterChannels"] },
    lens: { result: "benefit", sources: ["lensNews", "lensV3"] },
    deso: { result: "benefit", sources: ["desoFeeds"] },
    steemit: { result: "benefit", sources: ["steemDeveloperCommunities", "steemGithub"] },
    bitsocial: { result: "benefit", sources: ["bitsocialDiscoveryDocs"] },
  },
  tradeoff: {
    nostr: { result: "benefit", sources: ["nip65", "nip29"] },
    bluesky: { result: "benefit", sources: ["atprotoSelfHosting", "atprotoOverview"] },
    mastodon: { result: "benefit", sources: ["mastodonSignup", "mastodonRunServer"] },
    lemmy: { result: "benefit", sources: ["lemmyBrowse", "lemmyModeration"] },
    farcaster: { result: "benefit", sources: ["farcasterStorage", "snapchainWriting"] },
    lens: { result: "benefit", sources: ["lensSponsorship", "lensFeedRules"] },
    deso: { result: "benefit", sources: ["desoOnChainData", "desoSocialTransactions"] },
    steemit: { result: "benefit", sources: ["steemGlossary", "steemResourceCredits"] },
    bitsocial: { result: "neutral", sources: ["bitsocialPersistenceDocs", "bitsocialProtocol"] },
  },
};

function getDeepComparisonHash(serviceId: DeepComparisonServiceId) {
  return `#${DEEP_COMPARISON_HASH_BY_SERVICE[serviceId]}`;
}

function getDeepComparisonServiceFromHash(hash: string): DeepComparisonServiceId | null {
  const normalizedHash = hash.replace(/^#/, "");

  return (
    DEEP_COMPARISON_SERVICE_IDS.find(
      (serviceId) => DEEP_COMPARISON_HASH_BY_SERVICE[serviceId] === normalizedHash,
    ) ?? null
  );
}

function getSanctuaryDeepComparisons(t: TFunction): DeepComparison[] {
  return DEEP_COMPARISON_SERVICE_IDS.map((id) => {
    const first: DeepComparisonRowKey =
      id === "nostr" ? "dataLayer" : id === "lemmy" ? "portability" : "hosting";
    const rowKeys = [first, ...DEEP_COMPARISON_ROW_KEYS.filter((key) => key !== first)];
    const detailKey = "detail" + id.charAt(0).toUpperCase() + id.slice(1);
    return {
      docsHref: DEEP_COMPARISON_DOCS_HREF_BY_SERVICE[id],
      id,
      label: t(`sanctuary.deepComparison.services.${id}`),
      rows: rowKeys.map((rowKey) => {
        const key = `sanctuary.deepComparison.rows.${rowKey}`;
        const { bitsocial, [id]: service } = CLAIMS[rowKey];
        const cost = rowKey === "hosting" && ["farcaster", "lens", "deso", "steemit"].includes(id);
        return {
          id: rowKey,
          label: t(`${key}.${cost ? "costLabel" : "label"}`),
          service: t(`${key}.${id}`),
          bitsocial: t(`${key}.${cost ? "noFee" : "bitsocial"}`),
          detail: t(`${key}.${rowKey === "contentDiscovery" ? "detail" : detailKey}`),
          bitsocialDetail: cost || rowKey === "contentDiscovery" ? undefined : t(`${key}.detail`),
          results: { service: service.result, bitsocial: bitsocial.result },
          sources: [...service.sources, ...bitsocial.sources].map((source) => SOURCES[source]),
        };
      }),
    };
  });
}

function useSanctuaryComparisonData(t: TFunction) {
  return useMemo(() => {
    const approaches: Approach[] = [
      {
        id: "federated",
        label: t("sanctuary.approaches.federated.label"),
        subtitle: t("sanctuary.approaches.federated.subtitle"),
      },
      {
        id: "blockchain",
        label: t("sanctuary.approaches.blockchain.label"),
        subtitle: t("sanctuary.approaches.blockchain.subtitle"),
      },
      {
        id: "bitsocial",
        label: t("sanctuary.approaches.bitsocial.label"),
        subtitle: t("sanctuary.approaches.bitsocial.subtitle"),
      },
    ];

    const rows = ROW_KEYS.map((id) => ({
      label: t(`sanctuary.rows.${id}.label`),
      results: OVERVIEW_RESULTS[id],
      values: {
        federated: t(`sanctuary.rows.${id}.federated`),
        blockchain: t(`sanctuary.rows.${id}.blockchain`),
        bitsocial: t(`sanctuary.rows.${id}.bitsocial`),
      },
    }));
    return { approaches, rows };
  }, [t]);
}

function useDefaultApproachIndex(approaches: Approach[]) {
  return useMemo(
    () =>
      Math.max(
        0,
        approaches.findIndex(({ id }) => id === "bitsocial"),
      ),
    [approaches],
  );
}
const MOBILE_CARD_SIDE_PEEK_CLASS = "w-9";
const MOBILE_CARD_FOCUS_TRANSITION = {
  type: "spring" as const,
  stiffness: 280,
  damping: 30,
  mass: 0.9,
};
const MOBILE_SCROLL_SETTLE_DELAY_MS = 96;
const MOBILE_TAB_SCROLL_BASE_DURATION_S = 0.2;
const MOBILE_TAB_SCROLL_MAX_DURATION_S = 0.44;
const MOBILE_TAB_SCROLL_DISTANCE_FACTOR = 2600;

function ComparisonValues({ approach, rows }: { approach: Approach; rows: ComparisonRow[] }) {
  return (
    <div className="space-y-3.5">
      {rows.map((row) => (
        <div key={row.label}>
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-0.5">
            {row.label}
          </p>
          <div className="flex gap-2 items-start">
            <ResultIcon result={row.results[approach.id]} />
            <p
              className={`text-sm font-medium min-w-0 ${approach.id === "bitsocial" ? "text-foreground" : "text-muted-foreground"}`}
            >
              {row.values[approach.id]}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
const ComparisonCard = memo(function ComparisonCard({
  approach,
  rows,
  isBitsocial,
}: {
  approach: Approach;
  rows: ComparisonRow[];
  isBitsocial: boolean;
}) {
  return (
    <div
      className={`glass-card p-5 md:p-7 h-full [overflow-wrap:anywhere] ${
        isBitsocial ? "border !border-blue-glow shadow-[0_0_28px_rgba(37,99,235,0.28)]" : ""
      }`}
    >
      <div className="mb-4 pb-3 border-b border-[var(--glass-border-subtle)]">
        <h3 className="text-base md:text-lg font-display font-semibold">{approach.label}</h3>
        <p className="text-xs text-muted-foreground">{approach.subtitle}</p>
      </div>
      <ComparisonValues approach={approach} rows={rows} />
    </div>
  );
});

const NoJsMobileComparisonList = memo(function NoJsMobileComparisonList({
  approaches,
  rows,
}: {
  approaches: Approach[];
  rows: ComparisonRow[];
}) {
  return (
    <div className="space-y-3 md:hidden">
      {approaches.map((approach, index) => {
        const isBitsocial = approach.id === "bitsocial";

        return (
          <details
            key={approach.id}
            className={`glass-card overflow-hidden ${isBitsocial ? "border !border-blue-glow" : ""}`}
            open={index === 0}
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-base font-display font-semibold text-foreground">
                    {approach.label}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground/70">{approach.subtitle}</p>
              </div>
              <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/60" />
            </summary>

            <div className="border-t border-[var(--glass-border-subtle)] px-5 pb-5 pt-4">
              <ComparisonValues approach={approach} rows={rows} />
            </div>
          </details>
        );
      })}
    </div>
  );
});

function centeredPanelOffset(carousel: HTMLDivElement, panel: HTMLDivElement) {
  // In RTL, scrolling toward the next panel gives a negative scrollLeft.
  return panel.offsetLeft - (carousel.clientWidth - panel.offsetWidth) / 2;
}

const MobileComparisonCarousel = memo(function MobileComparisonCarousel({
  approaches,
  rows,
  defaultApproachIndex,
}: {
  approaches: Approach[];
  rows: ComparisonRow[];
  defaultApproachIndex: number;
}) {
  const [activeIndex, setActiveIndex] = useState(defaultApproachIndex);
  const [highlightedIndex, setHighlightedIndex] = useState(defaultApproachIndex);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const scrollSettleTimeoutRef = useRef<number | null>(null);
  const scrollTweenRef = useRef<TweenLike | null>(null);
  const scrollAnimationRequestRef = useRef(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const getPanels = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel) {
      return [];
    }

    return Array.from(carousel.querySelectorAll<HTMLDivElement>("[role='tabpanel']"));
  }, []);

  const getPanelScrollLeft = useCallback(
    (nextIndex: number) => {
      const carousel = carouselRef.current;
      if (!carousel) {
        return 0;
      }

      const panel = getPanels()[nextIndex];
      if (!panel) {
        return 0;
      }

      return centeredPanelOffset(carousel, panel);
    },
    [getPanels],
  );

  const clampIndex = useCallback(
    (nextIndex: number) => Math.max(0, Math.min(approaches.length - 1, nextIndex)),
    [approaches.length],
  );

  const getClosestIndex = useCallback(
    (scrollLeft: number) => {
      const carousel = carouselRef.current;
      if (!carousel || carousel.clientWidth === 0) {
        return 0;
      }

      const panelOffsets = getPanels().map((panel) => centeredPanelOffset(carousel, panel));
      if (panelOffsets.length === 0) {
        return 0;
      }

      return clampIndex(
        panelOffsets.reduce((closestIndex, panelOffset, index) => {
          const closestOffset = panelOffsets[closestIndex] ?? Number.POSITIVE_INFINITY;

          return Math.abs(panelOffset - scrollLeft) < Math.abs(closestOffset - scrollLeft)
            ? index
            : closestIndex;
        }, 0),
      );
    },
    [clampIndex, getPanels],
  );

  const scrollToIndex = useCallback(
    (nextIndex: number, behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth") => {
      const carousel = carouselRef.current;
      if (!carousel) {
        return;
      }

      const boundedIndex = clampIndex(nextIndex);

      carousel.scrollTo({
        left: getPanelScrollLeft(boundedIndex),
        behavior,
      });
    },
    [clampIndex, getPanelScrollLeft, prefersReducedMotion],
  );

  const clearScrollSettleTimeout = useCallback(() => {
    if (scrollSettleTimeoutRef.current !== null) {
      window.clearTimeout(scrollSettleTimeoutRef.current);
      scrollSettleTimeoutRef.current = null;
    }
  }, []);

  const cancelScrollAnimation = useCallback(() => {
    scrollAnimationRequestRef.current += 1;
    scrollTweenRef.current?.kill();
    scrollTweenRef.current = null;

    const carousel = carouselRef.current;
    if (carousel) {
      carousel.style.scrollSnapType = "";
    }
  }, []);

  const animateToIndex = useCallback(
    (nextIndex: number) => {
      const carousel = carouselRef.current;
      if (!carousel) {
        return;
      }

      const boundedIndex = clampIndex(nextIndex);
      const targetScrollLeft = getPanelScrollLeft(boundedIndex);

      if (Math.abs(targetScrollLeft - carousel.scrollLeft) < 1) {
        setHighlightedIndex((currentIndex) =>
          currentIndex === boundedIndex ? currentIndex : boundedIndex,
        );
        setActiveIndex((currentIndex) =>
          currentIndex === boundedIndex ? currentIndex : boundedIndex,
        );
        return;
      }

      const distance = Math.abs(targetScrollLeft - carousel.scrollLeft);
      const duration = Math.min(
        MOBILE_TAB_SCROLL_MAX_DURATION_S,
        MOBILE_TAB_SCROLL_BASE_DURATION_S + distance / MOBILE_TAB_SCROLL_DISTANCE_FACTOR,
      );

      setPendingIndex((currentIndex) =>
        currentIndex === boundedIndex ? currentIndex : boundedIndex,
      );
      clearScrollSettleTimeout();
      cancelScrollAnimation();
      carousel.style.scrollSnapType = "none";
      const animationRequest = scrollAnimationRequestRef.current;

      void loadGsap()
        .then((gsap) => {
          // A newer tap, swipe or resize already reset the snap and pending tab for its own
          // request, so a superseded load must leave them alone.
          if (scrollAnimationRequestRef.current !== animationRequest) {
            return;
          }

          if (!gsap) {
            carousel.style.scrollSnapType = "";
            setPendingIndex(null);
            return;
          }

          scrollTweenRef.current = gsap.to(carousel, {
            scrollLeft: targetScrollLeft,
            duration,
            ease: "power2.out",
            overwrite: true,
            onComplete: () => {
              if (scrollAnimationRequestRef.current !== animationRequest) {
                return;
              }

              carousel.style.scrollSnapType = "";
              scrollTweenRef.current = null;
              setPendingIndex(null);
              setHighlightedIndex((currentIndex) =>
                currentIndex === boundedIndex ? currentIndex : boundedIndex,
              );
              setActiveIndex((currentIndex) =>
                currentIndex === boundedIndex ? currentIndex : boundedIndex,
              );
            },
          });
        })
        .catch(() => {
          if (scrollAnimationRequestRef.current !== animationRequest) {
            return;
          }

          carousel.style.scrollSnapType = "";
          scrollTweenRef.current = null;
          setPendingIndex(null);
          scrollToIndex(boundedIndex, "smooth");
          setHighlightedIndex((currentIndex) =>
            currentIndex === boundedIndex ? currentIndex : boundedIndex,
          );
          setActiveIndex((currentIndex) =>
            currentIndex === boundedIndex ? currentIndex : boundedIndex,
          );
        });
    },
    [
      cancelScrollAnimation,
      clampIndex,
      clearScrollSettleTimeout,
      getPanelScrollLeft,
      scrollToIndex,
    ],
  );

  const setPage = useCallback(
    (nextIndex: number, behavior?: ScrollBehavior) => {
      const boundedIndex = clampIndex(nextIndex);

      if (behavior === "auto" || prefersReducedMotion) {
        setPendingIndex(null);
        setHighlightedIndex((currentIndex) =>
          currentIndex === boundedIndex ? currentIndex : boundedIndex,
        );
        setActiveIndex((currentIndex) =>
          currentIndex === boundedIndex ? currentIndex : boundedIndex,
        );
        clearScrollSettleTimeout();
        cancelScrollAnimation();
        scrollToIndex(boundedIndex, "auto");
        return;
      }

      animateToIndex(boundedIndex);
    },
    [
      animateToIndex,
      cancelScrollAnimation,
      clampIndex,
      clearScrollSettleTimeout,
      prefersReducedMotion,
      scrollToIndex,
    ],
  );

  const syncActiveIndex = useCallback(() => {
    scrollSettleTimeoutRef.current = null;

    const carousel = carouselRef.current;
    if (!carousel || carousel.clientWidth === 0 || scrollTweenRef.current) {
      return;
    }

    const nextIndex = getClosestIndex(carousel.scrollLeft);

    startTransition(() => {
      setPendingIndex(null);
      setHighlightedIndex((currentIndex) =>
        currentIndex === nextIndex ? currentIndex : nextIndex,
      );
      setActiveIndex((currentIndex) => (currentIndex === nextIndex ? currentIndex : nextIndex));
    });
  }, [getClosestIndex]);

  const handleScroll = useCallback(() => {
    if (scrollTweenRef.current) {
      return;
    }

    const carousel = carouselRef.current;
    if (carousel) {
      const nextIndex = getClosestIndex(carousel.scrollLeft);

      startTransition(() => {
        setHighlightedIndex((currentIndex) =>
          currentIndex === nextIndex ? currentIndex : nextIndex,
        );
      });
    }

    clearScrollSettleTimeout();
    scrollSettleTimeoutRef.current = window.setTimeout(
      syncActiveIndex,
      MOBILE_SCROLL_SETTLE_DELAY_MS,
    );
  }, [clearScrollSettleTimeout, getClosestIndex, syncActiveIndex]);

  const handlePointerDownCapture = useCallback(() => {
    setPendingIndex(null);
    clearScrollSettleTimeout();
    cancelScrollAnimation();
  }, [cancelScrollAnimation, clearScrollSettleTimeout]);

  useLayoutEffect(() => {
    scrollToIndex(defaultApproachIndex, "auto");
  }, [scrollToIndex, defaultApproachIndex]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) {
      return;
    }

    const observer = new ResizeObserver(() => {
      setPage(activeIndex, "auto");
    });

    observer.observe(carousel);

    return () => {
      observer.disconnect();
    };
  }, [activeIndex, setPage]);

  useEffect(() => {
    return () => {
      clearScrollSettleTimeout();
      cancelScrollAnimation();
    };
  }, [cancelScrollAnimation, clearScrollSettleTimeout]);

  return (
    <m.div
      initial={{ y: 30 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="md:hidden"
    >
      <div className="flex gap-1.5 justify-center mb-5" role="tablist">
        {approaches.map((approach, index) => (
          <button
            key={approach.id}
            role="tab"
            aria-selected={highlightedIndex === index}
            aria-controls={`panel-${approach.id}`}
            id={`tab-${approach.id}`}
            onClick={() => setPage(index)}
            className={`touch-target min-w-0 [overflow-wrap:anywhere] rounded-full border border-transparent px-2 sm:px-4 py-2 text-xs font-display font-medium transition-colors duration-200 motion-reduce:transition-none ${
              (pendingIndex ?? highlightedIndex) === index
                ? approach.id === "bitsocial"
                  ? "bg-blue-core text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                  : "glass-card text-foreground"
                : approach.id === "bitsocial"
                  ? "border-blue-core/30 bg-blue-core/10 text-blue-glow hover:bg-blue-core/15 hover:border-blue-glow"
                  : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {approach.label}
          </button>
        ))}
      </div>

      <div className="-mx-6 overflow-visible">
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          onPointerDownCapture={handlePointerDownCapture}
          className="relative overflow-x-auto overscroll-x-contain snap-x snap-mandatory py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="flex items-stretch gap-3">
            <div aria-hidden className={`${MOBILE_CARD_SIDE_PEEK_CLASS} shrink-0`} />
            {approaches.map((approach, index) => {
              const isActive = activeIndex === index;

              return (
                <m.div
                  key={approach.id}
                  id={`panel-${approach.id}`}
                  role="tabpanel"
                  aria-hidden={!isActive}
                  aria-labelledby={`tab-${approach.id}`}
                  animate={{ scale: isActive ? 1 : 0.985 }}
                  transition={prefersReducedMotion ? { duration: 0 } : MOBILE_CARD_FOCUS_TRANSITION}
                  className="w-[calc(100vw-4.5rem)] shrink-0 snap-center px-2 transform-gpu"
                >
                  <ComparisonCard
                    approach={approach}
                    rows={rows}
                    isBitsocial={approach.id === "bitsocial"}
                  />
                </m.div>
              );
            })}
            <div aria-hidden className={`${MOBILE_CARD_SIDE_PEEK_CLASS} shrink-0`} />
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-1.5 mt-4" aria-hidden>
        {approaches.map((approach, index) => (
          <button
            key={approach.id}
            tabIndex={-1}
            aria-label={approach.label}
            onClick={() => setPage(index)}
            className="group touch-target flex items-center justify-center"
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-6 origin-center transform-gpu rounded-full transition-[transform,background-color,opacity] duration-200 motion-reduce:transition-none ${
                index === highlightedIndex
                  ? "scale-x-100 bg-blue-glow"
                  : "scale-x-[0.25] bg-muted-foreground/20 group-hover:bg-muted-foreground/40"
              }`}
            />
          </button>
        ))}
      </div>
    </m.div>
  );
});

const CELL_CLASSES: Record<Result, string> = {
  benefit:
    "border-emerald-500/30 bg-emerald-500/[0.07] text-foreground dark:border-emerald-400/45 dark:bg-emerald-500/[0.12]",
  limit:
    "border-red-500/25 bg-red-500/[0.04] text-foreground dark:border-red-400/45 dark:bg-red-500/[0.09]",
  neutral: "border-[var(--glass-border-subtle)] bg-muted/40 text-foreground",
};

function ResultIcon({ result }: { result: Result }) {
  const { t } = useTranslation();
  const Icon = result === "benefit" ? Check : result === "limit" ? X : Minus;
  const tone =
    result === "benefit"
      ? "text-emerald-600 dark:text-emerald-400"
      : result === "limit"
        ? "text-red-500 dark:text-red-400"
        : "text-muted-foreground";
  return (
    <>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone}`} aria-hidden />
      <span className="sr-only">{t(`sanctuary.result.${result}`)} </span>
    </>
  );
}

function ComparisonCell({
  row,
  side,
  label,
}: {
  row: DeepComparisonRow;
  side: "service" | "bitsocial";
  label?: string;
}) {
  const result = row.results[side];
  return (
    <div className={`rounded-[1rem] border p-3 ${CELL_CLASSES[result]}`}>
      {label ? (
        <p className="mb-1 text-xs font-display font-semibold uppercase tracking-[0.16em]">
          {label}
        </p>
      ) : null}
      <div className="flex items-start gap-2">
        <ResultIcon result={result} />
        <p className="text-sm leading-relaxed">{row[side]}</p>
      </div>
    </div>
  );
}

function ComparisonDetails({
  row,
  comparison,
  t,
}: {
  row: DeepComparisonRow;
  comparison: DeepComparison;
  t: TFunction;
}) {
  return (
    <div className="text-sm leading-relaxed text-foreground">
      <p>
        {row.bitsocialDetail && <strong className="me-2 font-semibold">{comparison.label}</strong>}
        {row.detail}
      </p>
      {row.bitsocialDetail && (
        <p className="mt-1">
          <strong className="me-2 font-semibold">
            {t("sanctuary.deepComparison.table.bitsocial")}
          </strong>
          {row.bitsocialDetail}
        </p>
      )}
      <DeepComparisonSourceLinks sources={row.sources} t={t} />
    </div>
  );
}

function DeepComparisonSourceLinks({
  sources,
  t,
}: {
  sources: DeepComparisonSource[];
  t: TFunction;
}) {
  if (sources.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5">
      <span className="text-micro-fluid font-display font-normal leading-none text-foreground/75">
        {t("sanctuary.deepComparison.sourcesLabel")}
      </span>
      {sources.map((source) => {
        const isExternal = source.href.startsWith("http");

        return (
          <a
            key={source.href}
            href={source.href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noreferrer" : undefined}
            title={source.label}
            className="text-micro-fluid ring-glow cta-glow rounded-full border border-blue-core/20 bg-blue-core/[0.06] px-2 py-1 font-display font-semibold leading-none text-foreground/75 hover:border-blue-glow hover:bg-blue-core/[0.12] hover:text-foreground dark:border-blue-core/35 dark:bg-blue-core/[0.14] dark:text-foreground/80 dark:hover:border-blue-glow dark:hover:bg-blue-core/[0.2] motion-reduce:transition-none"
          >
            {source.shortLabel}
          </a>
        );
      })}
    </div>
  );
}

function DeepComparisonExpandButton({
  className = "mt-3",
  controls,
  topic,
  expanded,
  onClick,
  t,
}: {
  className?: string;
  controls: string;
  topic: string;
  expanded: boolean;
  onClick: () => void;
  t: TFunction;
}) {
  return (
    <button
      type="button"
      aria-controls={expanded ? controls : undefined}
      aria-expanded={expanded}
      data-expanded={expanded ? "true" : undefined}
      onClick={onClick}
      className={`${className} text-micro-fluid ring-glow cta-glow flex w-fit items-center gap-1.5 rounded-full border border-blue-core/30 bg-blue-core/[0.07] px-3 py-1.5 font-display font-semibold text-foreground/80 hover:border-blue-glow hover:bg-blue-core/[0.13] hover:text-foreground active:border-blue-core/45 active:bg-blue-core/[0.12] data-[expanded=true]:border-blue-core/45 data-[expanded=true]:bg-blue-core/[0.12] data-[expanded=true]:hover:border-blue-glow data-[expanded=true]:hover:bg-blue-core/[0.13] dark:border-blue-core/45 dark:bg-blue-core/[0.18] dark:text-foreground/85 dark:hover:border-blue-glow dark:hover:bg-blue-core/[0.24] dark:data-[expanded=true]:border-blue-core/45 dark:data-[expanded=true]:bg-blue-glow/[0.08] dark:data-[expanded=true]:hover:border-blue-glow dark:data-[expanded=true]:hover:bg-blue-core/[0.24] [&:focus-within:not(:focus-visible)]:border-blue-core/40 [&:focus:not(:focus-visible)]:border-blue-core/40 [&:focus-within:not(:focus-visible):hover]:border-blue-glow [&:focus:not(:focus-visible):hover]:border-blue-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-glow focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none`}
    >
      {expanded ? t("sanctuary.deepComparison.collapse") : t("sanctuary.deepComparison.expand")}
      <span className="sr-only"> {topic}</span>
      <ChevronDown
        className={`h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none ${
          expanded ? "rotate-180" : ""
        }`}
        aria-hidden
      />
    </button>
  );
}

function DeepComparisonOverlay({
  comparison,
  open,
  onOpenChange,
  t,
}: {
  comparison: DeepComparison;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  t: TFunction;
}) {
  const title = t("sanctuary.deepComparison.modalTitle", { service: comparison.label });
  const [expandedRows, setExpandedRows] = useState<ReadonlySet<DeepComparisonRowKey>>(
    () => new Set(),
  );
  const toggleExpandedRow = (rowId: DeepComparisonRowKey) => {
    setExpandedRows((currentRows) => {
      const nextRows = new Set(currentRows);

      if (nextRows.has(rowId)) {
        nextRows.delete(rowId);
      } else {
        nextRows.add(rowId);
      }

      return nextRows;
    });
  };

  return (
    <EasterEggOverlay
      ariaLabel={title}
      contentInitialScale={1}
      contentClassName="glass-card deep-comparison-modal-surface [overflow-wrap:anywhere] max-h-[88vh] w-[min(1180px,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain !rounded-[1.75rem] p-5 shadow-[0_0_40px_rgba(37,99,235,0.2)] [scrollbar-width:none] dark:shadow-[0_24px_80px_rgba(0,0,0,0.48)] sm:p-6 md:p-8 [&::-webkit-scrollbar]:hidden"
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className="border-b border-[var(--glass-border-subtle)] pb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-display font-semibold uppercase tracking-[0.18em] text-blue-glow">
              {t("sanctuary.deepComparison.modalEyebrow")}
            </p>
            <h3 className="-ml-px text-2xl font-display font-semibold leading-tight text-foreground md:text-3xl">
              {title}
            </h3>
          </div>
          <button
            type="button"
            aria-label={t("sanctuary.deepComparison.close")}
            onClick={() => onOpenChange(false)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border-subtle)] bg-background/70 text-muted-foreground transition-[border-color,color,box-shadow] duration-300 hover:border-blue-glow hover:text-foreground hover:shadow-[0_0_16px_rgba(37,99,235,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-glow focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-muted/60 dark:text-foreground/70 motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <a
          href={comparison.docsHref}
          target="_blank"
          rel="noreferrer"
          className="ring-glow cta-glow mt-4 inline-flex max-w-full items-center gap-1.5 rounded-full border border-blue-core/30 bg-blue-core/[0.08] px-4 py-2 text-sm font-display font-semibold text-foreground/90 hover:border-blue-glow hover:bg-blue-core/[0.14] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-glow focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-blue-core/45 dark:bg-blue-core/[0.18] dark:hover:border-blue-glow dark:hover:bg-blue-core/[0.24] motion-reduce:transition-none"
        >
          {t("sanctuary.deepComparison.docsLink")}
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
        </a>
      </div>

      <div className="mt-6 space-y-3 md:hidden">
        {comparison.rows.map((row) => {
          const detailId = `${comparison.id}-${row.id}-mobile-detail`;
          const expanded = expandedRows.has(row.id);

          return (
            <section
              key={row.id}
              className="overflow-hidden rounded-[1.25rem] border border-[var(--glass-border-subtle)] dark:bg-background/35"
            >
              <div className="bg-blue-core/10 px-4 py-3 dark:bg-muted/55">
                <h4 className="text-sm font-display font-semibold text-foreground">{row.label}</h4>
              </div>
              <div className="space-y-2 px-4 py-3">
                <ComparisonCell row={row} side="service" label={comparison.label} />
                <ComparisonCell
                  row={row}
                  side="bitsocial"
                  label={t("sanctuary.deepComparison.table.bitsocial")}
                />
                {expanded ? (
                  <div
                    id={detailId}
                    className="rounded-[1rem] border border-blue-core/20 bg-blue-core/[0.06] p-3 dark:border-[var(--glass-border-subtle)] dark:bg-muted/45"
                  >
                    <ComparisonDetails row={row} comparison={comparison} t={t} />
                  </div>
                ) : null}
              </div>
              <div className="px-4 pb-4">
                <DeepComparisonExpandButton
                  className=""
                  controls={detailId}
                  topic={row.label}
                  expanded={expanded}
                  onClick={() => toggleExpandedRow(row.id)}
                  t={t}
                />
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6 hidden overflow-x-auto rounded-[1.25rem] border border-[var(--glass-border-subtle)] dark:bg-background/35 md:block">
        <table className="w-full table-fixed border-collapse text-start [&_th]:text-start">
          <caption className="sr-only">
            {t("sanctuary.deepComparison.tableCaption", { service: comparison.label })}
          </caption>
          <thead>
            <tr className="bg-blue-core/10 dark:bg-muted/55">
              <th
                scope="col"
                className="w-[24%] px-4 py-3 text-xs font-display font-semibold uppercase tracking-[0.16em] text-muted-foreground"
              >
                {t("sanctuary.deepComparison.table.topic")}
              </th>
              <th
                scope="col"
                className="w-[38%] px-4 py-3 text-xs font-display font-semibold uppercase tracking-[0.16em] text-foreground"
              >
                {comparison.label}
              </th>
              <th
                scope="col"
                className="w-[38%] px-4 py-3 text-xs font-display font-semibold uppercase tracking-[0.16em] text-blue-glow"
              >
                {t("sanctuary.deepComparison.table.bitsocial")}
              </th>
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row) => {
              const detailId = `${comparison.id}-${row.id}-detail`;
              const expanded = expandedRows.has(row.id);

              return (
                <Fragment key={row.id}>
                  <tr className="border-t border-[var(--glass-border-subtle)] align-top">
                    <th scope="row" className="px-4 py-4 text-sm font-display text-foreground">
                      <div className="flex flex-col items-start gap-3">
                        <span className="font-semibold">{row.label}</span>
                        <div>
                          <DeepComparisonExpandButton
                            className=""
                            controls={detailId}
                            topic={row.label}
                            expanded={expanded}
                            onClick={() => toggleExpandedRow(row.id)}
                            t={t}
                          />
                        </div>
                      </div>
                    </th>
                    <td className="px-4 py-4 text-sm leading-relaxed">
                      <ComparisonCell row={row} side="service" />
                    </td>
                    <td className="px-4 py-4 text-sm leading-relaxed">
                      <ComparisonCell row={row} side="bitsocial" />
                    </td>
                  </tr>
                  {expanded ? (
                    <tr
                      id={detailId}
                      className="border-t border-blue-core/10 bg-blue-core/[0.035] dark:border-[var(--glass-border-subtle)] dark:bg-muted/45"
                    >
                      <td colSpan={3} className="px-4 py-4">
                        <ComparisonDetails row={row} comparison={comparison} t={t} />
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </EasterEggOverlay>
  );
}

function DeepComparisonServiceSelect({
  comparisons,
  onServiceChange,
  selectedService,
}: {
  comparisons: DeepComparison[];
  onServiceChange: (serviceId: DeepComparisonServiceId) => void;
  selectedService: DeepComparisonServiceId;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectedIndex = Math.max(
    0,
    comparisons.findIndex(({ id }) => id === selectedService),
  );
  const activeComparison = comparisons[Math.min(activeIndex, comparisons.length - 1)];
  const selectedComparison = comparisons[selectedIndex] ?? comparisons[0];
  const listboxId = "sanctuary-deep-comparison-service-listbox";

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;

      if (target instanceof Node && rootRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const openListbox = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const selectComparison = (serviceId: DeepComparisonServiceId) => {
    onServiceChange(serviceId);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: ReactKeyboardEvent) => {
    if (comparisons.length === 0) {
      return;
    }

    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openListbox();
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((currentIndex) => {
        const nextIndex = currentIndex + direction;

        if (nextIndex < 0) {
          return comparisons.length - 1;
        }

        if (nextIndex >= comparisons.length) {
          return 0;
        }

        return nextIndex;
      });
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActiveIndex(event.key === "Home" ? 0 : comparisons.length - 1);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (activeComparison) {
        selectComparison(activeComparison.id);
      }
    }
  };

  return (
    <div ref={rootRef} className="relative min-w-[10rem]">
      <button
        ref={triggerRef}
        id="sanctuary-deep-comparison-service"
        type="button"
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        data-expanded={open ? "true" : undefined}
        aria-activedescendant={
          open && activeComparison
            ? `sanctuary-deep-comparison-service-${activeComparison.id}`
            : undefined
        }
        onKeyDown={handleKeyDown}
        onClick={() => {
          if (open) {
            setOpen(false);
            return;
          }

          openListbox();
        }}
        className="ring-glow cta-glow flex h-11 w-full min-w-[10rem] items-center justify-between gap-3 rounded-full border border-blue-core/30 bg-blue-core/10 py-0 pl-4 pr-3 text-left text-sm font-display font-semibold text-foreground shadow-[inset_0_0_0_1px_rgba(37,99,235,0.08)] hover:border-blue-glow hover:bg-blue-core/15 active:border-blue-core/45 active:bg-blue-core/[0.12] data-[expanded=true]:border-blue-glow data-[expanded=true]:bg-blue-core/[0.12] data-[expanded=true]:hover:border-blue-glow data-[expanded=true]:hover:bg-blue-core/15 [&:focus:not(:focus-visible)]:border-blue-glow focus-visible:border-blue-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-glow focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-blue-core/45 dark:bg-blue-core/[0.18] dark:hover:border-blue-glow dark:hover:bg-blue-core/[0.24] dark:active:border-blue-core/45 dark:active:bg-blue-core/[0.12] dark:data-[expanded=true]:border-blue-glow dark:data-[expanded=true]:bg-blue-glow/[0.08] dark:data-[expanded=true]:hover:border-blue-glow dark:data-[expanded=true]:hover:bg-blue-core/[0.24] dark:[&:focus:not(:focus-visible)]:border-blue-glow motion-reduce:transition-none sm:w-auto"
      >
        <span className="truncate">{selectedComparison?.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-blue-glow transition-transform duration-300 motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby="sanctuary-deep-comparison-service"
          className="absolute left-0 top-full z-30 mt-2 flex w-max min-w-full max-w-[calc(100vw-2rem)] max-h-[min(80vh,28rem)] flex-col gap-1 overflow-y-auto rounded-[1.25rem] border border-blue-core/25 bg-background/95 p-1.5 text-left shadow-[0_16px_40px_rgba(0,0,0,0.24),0_0_24px_rgba(37,99,235,0.14)] [scrollbar-width:none] backdrop-blur-md dark:border-[var(--glass-border-subtle)] dark:bg-card dark:shadow-[0_20px_45px_rgba(0,0,0,0.42)] [&::-webkit-scrollbar]:hidden"
        >
          {comparisons.map((comparison, index) => {
            const selected = comparison.id === selectedService;
            const active = index === activeIndex;

            return (
              <button
                key={comparison.id}
                id={`sanctuary-deep-comparison-service-${comparison.id}`}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => selectComparison(comparison.id)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-display font-semibold transition-all duration-200 motion-reduce:transition-none ${
                  selected
                    ? "border-blue-glow bg-blue-glow/[0.08] text-foreground hover:border-blue-glow hover:bg-blue-glow/[0.12]"
                    : active
                      ? "border-foreground/[0.16] bg-foreground/[0.08] text-foreground"
                      : "border-foreground/[0.06] bg-foreground/[0.03] text-muted-foreground hover:border-foreground/[0.12] hover:bg-foreground/[0.07] hover:text-foreground"
                }`}
              >
                <span className="truncate whitespace-nowrap">{comparison.label}</span>
                {selected ? <Check className="h-4 w-4 shrink-0 text-blue-glow" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

const COMPARISON_QUERY = "compare";
const COMPARISON_RESULT = "deep-comparison-result";

function InlineDeepComparison({ comparison, t }: { comparison: DeepComparison; t: TFunction }) {
  return (
    <article
      id={COMPARISON_RESULT}
      className="glass-card mx-auto mt-6 max-w-5xl [overflow-wrap:anywhere] scroll-mt-28 p-5 sm:p-8"
      aria-labelledby="deep-comparison-title"
    >
      <h3 id="deep-comparison-title" className="text-2xl font-display font-semibold">
        {t("sanctuary.deepComparison.modalTitle", { service: comparison.label })}
      </h3>
      <div className="mt-5 space-y-4">
        {comparison.rows.map((row) => (
          <section key={row.id} className="rounded-2xl border border-border/60 p-4">
            <h4 className="mb-3 font-display font-semibold">{row.label}</h4>
            <dl className="grid gap-2 sm:grid-cols-2">
              <div className={`rounded-xl border p-3 ${CELL_CLASSES[row.results.service]}`}>
                <dt className="font-semibold">{comparison.label}</dt>
                <dd className="mt-1 flex items-start gap-2 text-sm">
                  <ResultIcon result={row.results.service} />
                  {row.service}
                </dd>
              </div>
              <div className={`rounded-xl border p-3 ${CELL_CLASSES[row.results.bitsocial]}`}>
                <dt className="font-semibold">{t("sanctuary.deepComparison.table.bitsocial")}</dt>
                <dd className="mt-1 flex items-start gap-2 text-sm">
                  <ResultIcon result={row.results.bitsocial} />
                  {row.bitsocial}
                </dd>
              </div>
            </dl>
            <details className="mt-3 text-sm">
              <summary className="w-fit cursor-pointer font-semibold">
                {t("sanctuary.deepComparison.expand")}
                <span className="sr-only"> {row.label}</span>
              </summary>
              <ComparisonDetails row={row} comparison={comparison} t={t} />
            </details>
          </section>
        ))}
      </div>
    </article>
  );
}

export default function SanctuaryCommunication() {
  const { t } = useTranslation();
  const { search } = useLocation();
  const hydrated = useIsHydrated();
  const query = new URLSearchParams(search);
  const comparisonContext = [LANGUAGE_QUERY_PARAM, THEME_QUERY_PARAM].flatMap((name) => {
    const value = query.get(name);
    return value ? [[name, value]] : [];
  });
  const compare = query.get(COMPARISON_QUERY);
  const { approaches, rows } = useSanctuaryComparisonData(t);
  const defaultApproachIndex = useDefaultApproachIndex(approaches);
  const deepComparisons = getSanctuaryDeepComparisons(t);
  const inlineComparison = deepComparisons.find(({ id }) => id === compare);
  const [deepComparisonState, setDeepComparisonState] = useState<{
    open: boolean;
    selectedService: DeepComparisonServiceId;
  }>(() => ({ open: false, selectedService: inlineComparison?.id ?? "nostr" }));
  const captureNativeComparison = useCallback((select: HTMLSelectElement | null) => {
    // During hydration the browser can already hold a choice made before JavaScript loaded.
    const service = DEEP_COMPARISON_SERVICE_IDS.find((id) => id === select?.value);
    if (!service) return;
    setDeepComparisonState((current) =>
      current.selectedService === service ? current : { ...current, selectedService: service },
    );
  }, []);
  const selectedDeepService = deepComparisonState.selectedService;
  const deepComparisonOpen = deepComparisonState.open;
  const selectedDeepComparison =
    deepComparisons.find(({ id }) => id === selectedDeepService) ?? deepComparisons[0];
  const openDeepComparison = useCallback((serviceId: DeepComparisonServiceId) => {
    setDeepComparisonState({ open: true, selectedService: serviceId });
    openDeepComparisonHash(getDeepComparisonHash(serviceId));
  }, []);
  const handleSelectedDeepServiceChange = useCallback(
    (serviceId: DeepComparisonServiceId) => {
      if (serviceId === selectedDeepService) {
        return;
      }
      openDeepComparison(serviceId);
    },
    [openDeepComparison, selectedDeepService],
  );
  const handleDeepComparisonOpenChange = useCallback((nextOpen: boolean) => {
    setDeepComparisonState((currentState) => ({ ...currentState, open: nextOpen }));

    if (
      !nextOpen &&
      typeof window !== "undefined" &&
      getDeepComparisonServiceFromHash(window.location.hash)
    ) {
      closeDeepComparisonHash("#decentralized");
    }
  }, []);
  const noJsMobileApproaches = useMemo(() => {
    const bitsocialApproach = approaches.find(({ id }) => id === "bitsocial");
    const otherApproaches = approaches.filter(({ id }) => id !== "bitsocial");

    return bitsocialApproach ? [bitsocialApproach, ...otherApproaches] : approaches;
  }, [approaches]);
  useEffect(() => {
    const syncDeepComparisonHash = () => {
      const serviceId = getDeepComparisonServiceFromHash(window.location.hash);

      if (!serviceId) {
        setDeepComparisonState((currentState) =>
          currentState.open ? { ...currentState, open: false } : currentState,
        );
        return;
      }

      setDeepComparisonState((currentState) =>
        currentState.open && currentState.selectedService === serviceId
          ? currentState
          : { open: true, selectedService: serviceId },
      );
    };

    syncDeepComparisonHash();
    window.addEventListener("hashchange", syncDeepComparisonHash);
    window.addEventListener("popstate", syncDeepComparisonHash);

    return () => {
      window.removeEventListener("hashchange", syncDeepComparisonHash);
      window.removeEventListener("popstate", syncDeepComparisonHash);
    };
  }, []);

  return (
    <section className="home-section">
      <div className="max-w-7xl mx-auto">
        {/* Section label — reads last (smallest, muted) per visual hierarchy principle */}
        <div
          id="decentralized"
          data-home-section-label
          className="scroll-mt-[99px] md:scroll-mt-[103px]"
        >
          <m.div
            initial={hydrated ? { opacity: 0, y: 20 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="home-section-eyebrow mb-6 block text-center font-display uppercase tracking-[0.2em] text-muted-foreground/75 dark:text-muted-foreground/70"
          >
            <a
              data-sanctuary-label
              href="#decentralized"
              className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
            >
              {t("sanctuary.sectionLabel")}
            </a>
          </m.div>
        </div>

        {/* Hero statement — reads first (biggest, boldest) */}
        <m.h2
          initial={hydrated ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="home-section-title mb-6 text-center font-display font-semibold text-balance text-muted-foreground"
        >
          {t("sanctuary.headline")}
        </m.h2>

        {/* Supporting text — reads second */}
        <m.p
          initial={hydrated ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="home-section-lede mx-auto mb-10 text-center text-balance text-muted-foreground"
        >
          {t("sanctuary.supporting")}
        </m.p>

        <m.div
          initial={hydrated ? { y: 20 } : false}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-10"
        >
          <NetworkComparison />
        </m.div>

        {hydrated ? (
          <div className="md:hidden">
            <MobileComparisonCarousel
              approaches={approaches}
              rows={rows}
              defaultApproachIndex={defaultApproachIndex}
            />
          </div>
        ) : (
          <NoJsMobileComparisonList approaches={noJsMobileApproaches} rows={rows} />
        )}

        {/* ---- Desktop: three-column grid ---- */}
        <div className="hidden md:grid md:grid-cols-3 gap-5">
          {approaches.map((a, i) => (
            <m.div
              key={a.id}
              initial={hydrated ? { y: 20 } : false}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
            >
              <ComparisonCard approach={a} rows={rows} isBitsocial={a.id === "bitsocial"} />
            </m.div>
          ))}
        </div>

        {selectedDeepComparison ? (
          <>
            {deepComparisons.map((comparison) => (
              <div
                key={comparison.id}
                id={DEEP_COMPARISON_HASH_BY_SERVICE[comparison.id]}
                className="block scroll-mt-[99px] text-center md:scroll-mt-[103px]"
              >
                {!hydrated ? (
                  <a
                    href={`/?${new URLSearchParams([
                      ...comparisonContext,
                      [COMPARISON_QUERY, comparison.id],
                    ])}#${COMPARISON_RESULT}`}
                    className="hidden font-semibold underline underline-offset-4 [:target>&]:inline-block"
                  >
                    {t("sanctuary.deepComparison.modalTitle", { service: comparison.label })}
                  </a>
                ) : null}
              </div>
            ))}
            <m.form
              action={`/#${COMPARISON_RESULT}`}
              method="get"
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.55 }}
              className="glass-card mx-auto mt-10 flex w-fit max-w-full flex-col items-stretch justify-center gap-3 !rounded-[1.75rem] p-3 text-center sm:flex-row sm:items-center sm:!rounded-full sm:pl-5"
              onSubmit={(event) => {
                if (!hydrated) return;
                event.preventDefault();
                openDeepComparison(selectedDeepService);
              }}
            >
              {!hydrated
                ? comparisonContext.map(([name, value]) => (
                    <input key={name} type="hidden" name={name} value={value} />
                  ))
                : null}
              <label
                htmlFor="sanctuary-deep-comparison-service"
                className="px-2 text-sm font-display font-semibold text-muted-foreground dark:text-foreground/80 sm:px-0"
              >
                {t("sanctuary.deepComparison.prompt")}
              </label>
              <div className="flex flex-row items-center gap-3 sm:contents">
                {hydrated ? (
                  <DeepComparisonServiceSelect
                    comparisons={deepComparisons}
                    selectedService={selectedDeepService}
                    onServiceChange={handleSelectedDeepServiceChange}
                  />
                ) : (
                  <select
                    ref={captureNativeComparison}
                    id="sanctuary-deep-comparison-service"
                    name={COMPARISON_QUERY}
                    defaultValue={selectedDeepService}
                    className="h-11 min-w-0 grow rounded-full border border-border/60 bg-background px-3 font-display text-sm text-foreground"
                  >
                    {deepComparisons.map((comparison) => (
                      <option key={comparison.id} value={comparison.id}>
                        {comparison.label}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="submit"
                  className="ring-glow cta-glow inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-blue-core/30 bg-blue-core/[0.08] px-5 text-sm font-display font-semibold text-foreground/90 transition-[box-shadow,border-color,background-color,color,opacity] duration-300 hover:border-blue-glow hover:bg-blue-core/[0.14] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-glow focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-blue-core/45 dark:bg-blue-core/[0.18] dark:hover:border-blue-glow dark:hover:bg-blue-core/[0.24] motion-reduce:transition-none"
                >
                  {t("sanctuary.deepComparison.go")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </m.form>
            {inlineComparison ? <InlineDeepComparison comparison={inlineComparison} t={t} /> : null}
            {/* The extended documentation is available directly from either comparison control. */}
            <m.p
              initial={hydrated ? { opacity: 0, y: 16 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="mx-auto mt-4 max-w-2xl text-balance text-center text-sm text-muted-foreground"
            >
              {t("sanctuary.deepComparison.docsLinksLabel")}{" "}
              {deepComparisons.map((comparison, index) => (
                <Fragment key={comparison.id}>
                  {index > 0 ? <span aria-hidden="true"> · </span> : null}
                  <a
                    href={comparison.docsHref}
                    target="_blank"
                    rel="noreferrer"
                    className="whitespace-nowrap font-semibold text-foreground/85 underline decoration-blue-core/35 underline-offset-4 transition-colors hover:text-blue-glow hover:decoration-blue-glow"
                  >
                    {comparison.label}
                  </a>
                </Fragment>
              ))}
            </m.p>
            <DeepComparisonOverlay
              key={selectedDeepService}
              comparison={selectedDeepComparison}
              open={deepComparisonOpen}
              onOpenChange={handleDeepComparisonOpenChange}
              t={t}
            />
          </>
        ) : null}
      </div>
    </section>
  );
}
