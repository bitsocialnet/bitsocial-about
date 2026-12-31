export const DOCS_SITE_URL = "https://docs.bitsocial.net" as const;

export const DOCS_LINKS = {
  home: `${DOCS_SITE_URL}/`,
  search: `${DOCS_SITE_URL}/search/`,
  peerToPeerProtocol: `${DOCS_SITE_URL}/peer-to-peer-protocol/`,
  browserP2P: `${DOCS_SITE_URL}/browser-p2p/`,
  contentDiscovery: `${DOCS_SITE_URL}/content-discovery/`,
  contentPersistence: `${DOCS_SITE_URL}/content-persistence/`,
  tokenHistory: `${DOCS_SITE_URL}/token-history/`,
  customChallenges: `${DOCS_SITE_URL}/custom-challenges/`,
  localModeration: `${DOCS_SITE_URL}/local-moderation/`,
  identityAndOwnership: `${DOCS_SITE_URL}/identity-and-ownership/`,
  flagshipBitsocialApp: `${DOCS_SITE_URL}/flagship-bitsocial-app/`,
  scaleBitsocialEconomies: `${DOCS_SITE_URL}/scale-bitsocial-economies/`,
  decentralizeAllSocialMedia: `${DOCS_SITE_URL}/decentralize-all-social-media/`,
  bsoResolver: `${DOCS_SITE_URL}/infrastructure/bso-resolver/`,
  nostrComparison: `${DOCS_SITE_URL}/comparisons/nostr/`,
  blueskyComparison: `${DOCS_SITE_URL}/comparisons/bluesky/`,
  activityPubComparison: `${DOCS_SITE_URL}/comparisons/activitypub/`,
  farcasterComparison: `${DOCS_SITE_URL}/comparisons/farcaster/`,
  blockchainSocialComparison: `${DOCS_SITE_URL}/comparisons/blockchain-social/`,
} as const;

/**
 * Comparisons linked from the Decentralized section. Each anchor used to open a comparison table on
 * the home page, so shared links to it keep landing on the page that replaced the table.
 */
export const COMPARISON_DOCS = [
  { anchor: "nostr-comparison", name: "Nostr", href: DOCS_LINKS.nostrComparison },
  { anchor: "bluesky-comparison", name: "Bluesky", href: DOCS_LINKS.blueskyComparison },
  {
    anchor: "mastodon-comparison",
    name: "Mastodon",
    href: `${DOCS_LINKS.activityPubComparison}#identity-belongs-to-a-domain`,
  },
  {
    anchor: "lemmy-comparison",
    name: "Lemmy",
    href: `${DOCS_LINKS.activityPubComparison}#where-a-community-lives`,
  },
  { anchor: "farcaster-comparison", name: "Farcaster", href: DOCS_LINKS.farcasterComparison },
  {
    anchor: "lens-comparison",
    name: "Lens",
    href: `${DOCS_LINKS.blockchainSocialComparison}#lens`,
  },
  {
    anchor: "deso-comparison",
    name: "DeSo",
    href: `${DOCS_LINKS.blockchainSocialComparison}#deso`,
  },
  {
    anchor: "steemit-comparison",
    name: "Steemit",
    href: `${DOCS_LINKS.blockchainSocialComparison}#steem`,
  },
] as const;

export const CHAIN_SITE_URL = "https://chain.bitsocial.net" as const;

export const CHAIN_NAMES_URL = `${CHAIN_SITE_URL}/names/` as const;

export const STATS_SITE_URL = "https://stats.bitsocial.net" as const;

export const HOOKS_SITE_URL = "https://hooks.bitsocial.net" as const;

export const STATS_LINKS = {
  home: `${STATS_SITE_URL}/`,
  client5chan: `${STATS_SITE_URL}/5chan`,
} as const;

export function isDocsPath(pathOrHref: string) {
  if (pathOrHref.startsWith(DOCS_SITE_URL)) {
    return true;
  }

  return pathOrHref === "/docs" || pathOrHref === "/docs/" || pathOrHref.startsWith("/docs/");
}

export function isStatsPath(pathOrHref: string) {
  if (pathOrHref.startsWith(STATS_SITE_URL)) {
    return true;
  }

  return pathOrHref === "/stats" || pathOrHref === "/stats/" || pathOrHref.startsWith("/stats/");
}
