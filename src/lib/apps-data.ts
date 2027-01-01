import type { TFunction } from "i18next";

export type AppCategorySlug = "apps" | "identity" | "anti-spam" | "tools" | "concepts";

export type AppPlatformSlug = "web" | "android" | "ios" | "desktop";

export type AppLinkKind = "launch" | "download" | "package" | "mirror";

export interface AppMirrorVerification {
  appName: string;
  checkedAt: string;
  indexHtmlSha256: string;
  releaseAssetName: string;
  releaseAssetSha256: string;
  releaseAssetUrl: string;
  releaseTag: string;
}

export interface AppReleaseIntegrityProbe {
  appName: string;
  keyId: string;
  manifestUrl: string;
  publicKeyJwk: JsonWebKey;
  signatureUrl: string;
  targetMeasurementsUrl: string;
}

export type AppIconKey =
  | "archive"
  | "at-sign"
  | "bell"
  | "book-open"
  | "bot"
  | "filter"
  | "globe"
  | "image"
  | "message-square"
  | "search"
  | "send"
  | "shield"
  | "ticket"
  | "blocks"
  | "git-branch"
  | "terminal"
  | "clipboard"
  | "flag"
  | "link-2"
  | "share-2"
  | "sparkles"
  | "tag"
  | "coins"
  | "compass"
  | "image-off"
  | "layers"
  | "list-ordered"
  | "messages-square"
  | "network"
  | "radio"
  | "sliders-horizontal"
  | "trending-up"
  | "vote";

export type DesktopVariant =
  | "windows"
  | "windows-portable"
  | "macos"
  | "macos-arm"
  | "linux"
  | "linux-arm";

export interface CategoryData {
  slug: AppCategorySlug;
  label: string;
  description: string;
  icon: "layout-grid" | "badge-check" | "shield" | "wrench" | "lightbulb";
}

interface BaseAppLink {
  label: string;
  url: string;
  platform?: AppPlatformSlug;
  variant?: DesktopVariant;
  primary?: boolean;
}

export type AppLink =
  | (BaseAppLink & {
      kind: "launch" | "mirror";
      releaseIntegrity?: AppReleaseIntegrityProbe;
      verification?: AppMirrorVerification;
    })
  | (BaseAppLink & {
      kind: Exclude<AppLinkKind, "launch" | "mirror">;
      releaseIntegrity?: never;
      verification?: never;
    });

export interface AppData {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Non-empty; the first entry is the primary category used for SEO and breadcrumbs. */
  categories: AppCategorySlug[];
  tags: string[];
  icon: AppIconKey;
  logoSrc?: string;
  logoDarkSrc?: string;
  logoPixelated?: boolean;
  githubRepo: string;
  /** Set only for independent projects, so structured data credits this author instead of Bitsocial. */
  author?: { name: string; url: string; type?: "Person" | "Organization" };
  links: AppLink[];
  relatedSlugs: string[];
  /** Order in the home diagram and at the top of the directory, starting at 1. */
  featuredOrder?: number;
  status: AppStatus;
  searchTerms?: string[];
}

export const APP_STATUSES = ["ready", "experimental", "development", "idea"] as const;

export type AppStatus = (typeof APP_STATUSES)[number];

export function isAppStatus(value: string | null): value is AppStatus {
  return value !== null && (APP_STATUSES as readonly string[]).includes(value);
}

export function linkHasVerifiableStatus(link: AppLink) {
  return Boolean(link.verification || link.releaseIntegrity);
}

export const CATEGORIES: CategoryData[] = [
  {
    slug: "apps",
    label: "Apps",
    description: "Bitsocial apps, including early previews.",
    icon: "layout-grid",
  },
  {
    slug: "identity",
    label: "Identity",
    description:
      "Credential and verification modules that gate who can post in Bitsocial communities.",
    icon: "badge-check",
  },
  {
    slug: "anti-spam",
    label: "Anti-Spam",
    description: "Filtering and moderation modules for Bitsocial communities.",
    icon: "shield",
  },
  {
    slug: "tools",
    label: "Tools",
    description: "CLI and admin utilities for running or extending Bitsocial apps.",
    icon: "wrench",
  },
  {
    slug: "concepts",
    label: "Concepts",
    description: "Projects in research or development, including early prototypes.",
    icon: "lightbulb",
  },
];

export const PLATFORM_META: Record<
  AppPlatformSlug,
  { label: string; shortLabel: string; description: string }
> = {
  web: {
    label: "Web",
    shortLabel: "Web",
    description: "Browser-based apps and live web mirrors.",
  },
  android: {
    label: "Android",
    shortLabel: "Android",
    description: "Direct APK downloads for Android devices.",
  },
  ios: {
    label: "iOS",
    shortLabel: "iOS",
    description: "Native or installable apps for iPhone and iPad.",
  },
  desktop: {
    label: "Desktop",
    shortLabel: "Desktop",
    description: "Windows, macOS, and Linux downloads.",
  },
};

export const PLATFORM_ORDER: AppPlatformSlug[] = ["web", "android", "ios", "desktop"];

const DESKTOP_VARIANT_ORDER: DesktopVariant[] = [
  "windows",
  "windows-portable",
  "macos",
  "macos-arm",
  "linux",
  "linux-arm",
];

const APP_LINK_KIND_ORDER: Record<AppLinkKind, number> = {
  launch: 0,
  package: 1,
  download: 2,
  mirror: 3,
};

const CATEGORY_TRANSLATION_KEYS: Record<AppCategorySlug, { label: string; description: string }> = {
  apps: {
    label: "apps.catalog.categories.apps.label",
    description: "apps.catalog.categories.apps.description",
  },
  identity: {
    label: "apps.catalog.categories.identity.label",
    description: "apps.catalog.categories.identity.description",
  },
  "anti-spam": {
    label: "apps.catalog.categories.anti-spam.label",
    description: "apps.catalog.categories.anti-spam.description",
  },
  tools: {
    label: "apps.catalog.categories.tools.label",
    description: "apps.catalog.categories.tools.description",
  },
  concepts: {
    label: "apps.catalog.categories.concepts.label",
    description: "apps.catalog.categories.concepts.description",
  },
};

const PLATFORM_TRANSLATION_KEYS: Record<
  AppPlatformSlug,
  { label: string; shortLabel: string; description: string }
> = {
  web: {
    label: "apps.catalog.platforms.web.label",
    shortLabel: "apps.catalog.platforms.web.shortLabel",
    description: "apps.catalog.platforms.web.description",
  },
  android: {
    label: "apps.catalog.platforms.android.label",
    shortLabel: "apps.catalog.platforms.android.shortLabel",
    description: "apps.catalog.platforms.android.description",
  },
  ios: {
    label: "apps.catalog.platforms.ios.label",
    shortLabel: "apps.catalog.platforms.ios.shortLabel",
    description: "apps.catalog.platforms.ios.description",
  },
  desktop: {
    label: "apps.catalog.platforms.desktop.label",
    shortLabel: "apps.catalog.platforms.desktop.shortLabel",
    description: "apps.catalog.platforms.desktop.description",
  },
};

const APP_TAG_TRANSLATION_KEYS: Record<string, string> = {
  "Access control": "apps.catalog.tags.accessControl",
  AI: "apps.catalog.tags.ai",
  "Anti-repost": "apps.catalog.tags.antiRepost",
  Archives: "apps.catalog.tags.archives",
  Automation: "apps.catalog.tags.automation",
  "Board admin": "apps.catalog.tags.boardAdmin",
  Bots: "apps.catalog.tags.bots",
  CLI: "apps.catalog.tags.cli",
  Captcha: "apps.catalog.tags.captcha",
  Chat: "apps.catalog.tags.chat",
  "Code hosting": "apps.catalog.tags.codeHosting",
  Contracts: "apps.catalog.tags.contracts",
  Downloadable: "apps.catalog.tags.downloadable",
  Encyclopedia: "apps.catalog.tags.encyclopedia",
  Feeds: "apps.catalog.tags.feeds",
  Forums: "apps.catalog.tags.forums",
  Hosting: "apps.catalog.tags.hosting",
  "Human checks": "apps.catalog.tags.humanChecks",
  Imageboard: "apps.catalog.tags.imageboard",
  Images: "apps.catalog.tags.images",
  Invites: "apps.catalog.tags.invites",
  Mirrors: "apps.catalog.tags.mirrors",
  Moderation: "apps.catalog.tags.moderation",
  Names: "apps.catalog.tags.names",
  Offline: "apps.catalog.tags.offline",
  "On-chain": "apps.catalog.tags.onChain",
  Operator: "apps.catalog.tags.operator",
  "Prediction markets": "apps.catalog.tags.predictionMarkets",
  "Pubsub relay": "apps.catalog.tags.pubsubRelay",
  "Reference client": "apps.catalog.tags.referenceClient",
  "Risk scores": "apps.catalog.tags.riskScores",
  Search: "apps.catalog.tags.search",
  "Social graph": "apps.catalog.tags.socialGraph",
  Telegram: "apps.catalog.tags.telegram",
  Tips: "apps.catalog.tags.tips",
  Verification: "apps.catalog.tags.verification",
  Video: "apps.catalog.tags.video",
  Voting: "apps.catalog.tags.voting",
};

const APP_LINK_LABEL_TRANSLATION_KEYS: Record<string, string> = {
  "Android APK": "apps.catalog.linkLabels.androidApk",
  Linux: "apps.catalog.linkLabels.linux",
  "Linux ARM": "apps.catalog.linkLabels.linuxArm",
  "Linux x64": "apps.catalog.linkLabels.linuxX64",
  "Open Telegram bot": "apps.catalog.linkLabels.openTelegramBot",
  "Open live demo": "apps.catalog.linkLabels.openLiveDemo",
  "Open web app": "apps.catalog.linkLabels.openWebApp",
  "Open website": "apps.catalog.linkLabels.openWebsite",
  Windows: "apps.catalog.linkLabels.windows",
  "Windows Portable": "apps.catalog.linkLabels.windowsPortable",
  "macOS Apple Silicon": "apps.catalog.linkLabels.macosApple",
  "macOS Intel": "apps.catalog.linkLabels.macosIntel",
};

const APP_COPY_TRANSLATION_KEYS: Record<string, { tagline: string; description: string }> = {
  "5chan": {
    tagline: "apps.catalog.items.5chan.tagline",
    description: "apps.catalog.items.5chan.description",
  },
  seedit: {
    tagline: "apps.catalog.items.seedit.tagline",
    description: "apps.catalog.items.seedit.description",
  },
  spamblocker: {
    tagline: "apps.catalog.items.spamblocker.tagline",
    description: "apps.catalog.items.spamblocker.description",
  },
  "r9k-challenge": {
    tagline: "apps.catalog.items.r9k-challenge.tagline",
    description: "apps.catalog.items.r9k-challenge.description",
  },
  "captcha-canvas-challenge": {
    tagline: "apps.catalog.items.captcha-canvas-challenge.tagline",
    description: "apps.catalog.items.captcha-canvas-challenge.description",
  },
  "account-client": {
    tagline: "apps.catalog.items.account-client.tagline",
    description: "apps.catalog.items.account-client.description",
  },
  "voucher-challenge": {
    tagline: "apps.catalog.items.voucher-challenge.tagline",
    description: "apps.catalog.items.voucher-challenge.description",
  },
  "evm-contract-call": {
    tagline: "apps.catalog.items.evm-contract-call.tagline",
    description: "apps.catalog.items.evm-contract-call.description",
  },
  mintpass: {
    tagline: "apps.catalog.items.mintpass.tagline",
    description: "apps.catalog.items.mintpass.description",
  },
  "flags-challenge": {
    tagline: "apps.catalog.items.flags-challenge.tagline",
    description: "apps.catalog.items.flags-challenge.description",
  },
  "bitsocial-react-hooks": {
    tagline: "apps.catalog.items.bitsocial-react-hooks.tagline",
    description: "apps.catalog.items.bitsocial-react-hooks.description",
  },
  "bitsocial-stats": {
    tagline: "apps.catalog.items.bitsocial-stats.tagline",
    description: "apps.catalog.items.bitsocial-stats.description",
  },
  "bso-resolver": {
    tagline: "apps.catalog.items.bso-resolver.tagline",
    description: "apps.catalog.items.bso-resolver.description",
  },
  "bitsocial-feed-provider": {
    tagline: "apps.catalog.items.bitsocial-feed-provider.tagline",
    description: "apps.catalog.items.bitsocial-feed-provider.description",
  },
  lists: {
    tagline: "apps.catalog.items.lists.tagline",
    description: "apps.catalog.items.lists.description",
  },
  "bitsocial-cli": {
    tagline: "apps.catalog.items.bitsocial-cli.tagline",
    description: "apps.catalog.items.bitsocial-cli.description",
  },
  "bitsocial-seeder": {
    tagline: "apps.catalog.items.bitsocial-seeder.tagline",
    description: "apps.catalog.items.bitsocial-seeder.description",
  },
  "pubsub-provider": {
    tagline: "apps.catalog.items.pubsub-provider.tagline",
    description: "apps.catalog.items.pubsub-provider.description",
  },
  "telegram-bots": {
    tagline: "apps.catalog.items.telegram-bots.tagline",
    description: "apps.catalog.items.telegram-bots.description",
  },
  "5chan-board-manager": {
    tagline: "apps.catalog.items.5chan-board-manager.tagline",
    description: "apps.catalog.items.5chan-board-manager.description",
  },
  "ai-moderation-challenge": {
    tagline: "apps.catalog.items.ai-moderation-challenge.tagline",
    description: "apps.catalog.items.ai-moderation-challenge.description",
  },
  "wordfilter-challenge": {
    tagline: "apps.catalog.items.wordfilter-challenge.tagline",
    description: "apps.catalog.items.wordfilter-challenge.description",
  },
  bitbones: {
    tagline: "apps.catalog.items.bitbones.tagline",
    description: "apps.catalog.items.bitbones.description",
  },
  "challenge-composer": {
    tagline: "apps.catalog.items.challenge-composer.tagline",
    description: "apps.catalog.items.challenge-composer.description",
  },
  "bitsocial-indexer": {
    tagline: "apps.catalog.items.bitsocial-indexer.tagline",
    description: "apps.catalog.items.bitsocial-indexer.description",
  },
  "bitsocial-previewer": {
    tagline: "apps.catalog.items.bitsocial-previewer.tagline",
    description: "apps.catalog.items.bitsocial-previewer.description",
  },
  "bitsocial-github-alerts": {
    tagline: "apps.catalog.items.bitsocial-github-alerts.tagline",
    description: "apps.catalog.items.bitsocial-github-alerts.description",
  },
  "image-classifier-bot": {
    tagline: "apps.catalog.items.image-classifier-bot.tagline",
    description: "apps.catalog.items.image-classifier-bot.description",
  },
  askwise: {
    tagline: "apps.catalog.items.askwise.tagline",
    description: "apps.catalog.items.askwise.description",
  },
  "subreddit-mirror": {
    tagline: "apps.catalog.items.subreddit-mirror.tagline",
    description: "apps.catalog.items.subreddit-mirror.description",
  },
  "flair-page-sort": {
    tagline: "apps.catalog.items.flair-page-sort.tagline",
    description: "apps.catalog.items.flair-page-sort.description",
  },
  wetube: {
    tagline: "apps.catalog.items.wetube.tagline",
    description: "apps.catalog.items.wetube.description",
  },
  infinipedia: {
    tagline: "apps.catalog.items.infinipedia.tagline",
    description: "apps.catalog.items.infinipedia.description",
  },
  "peoples-archive": {
    tagline: "apps.catalog.items.peoples-archive.tagline",
    description: "apps.catalog.items.peoples-archive.description",
  },
  gitcommons: {
    tagline: "apps.catalog.items.gitcommons.tagline",
    description: "apps.catalog.items.gitcommons.description",
  },
  modelswarm: {
    tagline: "apps.catalog.items.modelswarm.tagline",
    description: "apps.catalog.items.modelswarm.description",
  },
  "base64-challenge": {
    tagline: "apps.catalog.items.base64-challenge.tagline",
    description: "apps.catalog.items.base64-challenge.description",
  },
  "tipping-challenge": {
    tagline: "apps.catalog.items.tipping-challenge.tagline",
    description: "apps.catalog.items.tipping-challenge.description",
  },
  "active-page-sort": {
    tagline: "apps.catalog.items.active-page-sort.tagline",
    description: "apps.catalog.items.active-page-sort.description",
  },
  "bitsocial-discovery": {
    tagline: "apps.catalog.items.bitsocial-discovery.tagline",
    description: "apps.catalog.items.bitsocial-discovery.description",
  },
  "bitsocial-forum": {
    tagline: "apps.catalog.items.bitsocial-forum.tagline",
    description: "apps.catalog.items.bitsocial-forum.description",
  },
  "bitsocial-app": {
    tagline: "apps.catalog.items.bitsocial-app.tagline",
    description: "apps.catalog.items.bitsocial-app.description",
  },
  "bitsocial-chat": {
    tagline: "apps.catalog.items.bitsocial-chat.tagline",
    description: "apps.catalog.items.bitsocial-chat.description",
  },
  "bitsocial-graph": {
    tagline: "apps.catalog.items.bitsocial-graph.tagline",
    description: "apps.catalog.items.bitsocial-graph.description",
  },
  "bitsocial-algorithms": {
    tagline: "apps.catalog.items.bitsocial-algorithms.tagline",
    description: "apps.catalog.items.bitsocial-algorithms.description",
  },
  "bitsocial-mesh": {
    tagline: "apps.catalog.items.bitsocial-mesh.tagline",
    description: "apps.catalog.items.bitsocial-mesh.description",
  },
  "prediction-markets": {
    tagline: "apps.catalog.items.prediction-markets.tagline",
    description: "apps.catalog.items.prediction-markets.description",
  },
  "bitsocial-chain": {
    tagline: "apps.catalog.items.bitsocial-chain.tagline",
    description: "apps.catalog.items.bitsocial-chain.description",
  },
  "bso-names": {
    tagline: "apps.catalog.items.bso-names.tagline",
    description: "apps.catalog.items.bso-names.description",
  },
  "bso-website-gateway": {
    tagline: "apps.catalog.items.bso-website-gateway.tagline",
    description: "apps.catalog.items.bso-website-gateway.description",
  },
  "pubsub-voting": {
    tagline: "apps.catalog.items.pubsub-voting.tagline",
    description: "apps.catalog.items.pubsub-voting.description",
  },
  "forge-images": {
    tagline: "apps.catalog.items.forge-images.tagline",
    description: "apps.catalog.items.forge-images.description",
  },
  "5archive": {
    tagline: "apps.catalog.items.5archive.tagline",
    description: "apps.catalog.items.5archive.description",
  },
  seeditarchive: {
    tagline: "apps.catalog.items.seeditarchive.tagline",
    description: "apps.catalog.items.seeditarchive.description",
  },
};

function translateCatalogValue(t: TFunction, key: string, fallback: string): string {
  const translatedValue = t(key, { defaultValue: fallback });
  return typeof translatedValue === "string" ? translatedValue : fallback;
}

const FIVECHAN_RELEASE_PUBLIC_KEY_JWK: JsonWebKey = {
  crv: "P-256",
  ext: true,
  key_ops: ["verify"],
  kty: "EC",
  x: "IR6Kz6DlypO9x1cQzjcFUYq3suWWsPuacSI5tdottcQ",
  y: "38GJRFhC6IKVDX_N8csqlRX4ERqIVgbLm9wmqspNDkI",
};

const SEEDIT_RELEASE_PUBLIC_KEY_JWK: JsonWebKey = {
  crv: "P-256",
  ext: true,
  key_ops: ["verify"],
  kty: "EC",
  x: "JO91ctROSL7ft410tY9KuY9aYkmbyikbjGDawhhL6vA",
  y: "LPp2XNKyfM2GDHj11gaOHhD3YV0sRzhCODLKPGNt5oA",
};

const FIVECHAN_SIGNED_RELEASE_INTEGRITY: AppReleaseIntegrityProbe = {
  appName: "5chan",
  keyId: "5chan-release-p256-2026-05",
  manifestUrl: "/api/release-integrity?app=5chan&asset=manifest",
  publicKeyJwk: FIVECHAN_RELEASE_PUBLIC_KEY_JWK,
  signatureUrl: "/api/release-integrity?app=5chan&asset=signature",
  targetMeasurementsUrl: "/api/release-integrity?app=5chan&asset=target-measurements",
};

const SEEDIT_SIGNED_RELEASE_INTEGRITY: AppReleaseIntegrityProbe = {
  appName: "Seedit",
  keyId: "seedit-release-p256-2026-05",
  manifestUrl: "/api/release-integrity?app=seedit&asset=manifest",
  publicKeyJwk: SEEDIT_RELEASE_PUBLIC_KEY_JWK,
  signatureUrl: "/api/release-integrity?app=seedit&asset=signature",
  targetMeasurementsUrl: "/api/release-integrity?app=seedit&asset=target-measurements",
};

const BITBONES_SIGNED_RELEASE_INTEGRITY: AppReleaseIntegrityProbe = {
  appName: "bitbones",
  keyId: "bitbones-release-p256-2026-11",
  manifestUrl: "/api/release-integrity?app=bitbones&asset=manifest",
  publicKeyJwk: {
    crv: "P-256",
    ext: true,
    key_ops: ["verify"],
    kty: "EC",
    x: "TXmydJUFCMvpuraEPkurnJmT0xvRkIEH1zqVpJeLlZY",
    y: "5BV386CT22Zticp_89luUlv3stDE-phOaHvGIwGHS8I",
  },
  signatureUrl: "/api/release-integrity?app=bitbones&asset=signature",
  targetMeasurementsUrl: "/api/release-integrity?app=bitbones&asset=target-measurements",
};

export function getCategoryLabel(
  categoryOrSlug: CategoryData | AppCategorySlug,
  t: TFunction,
): string {
  const slug: AppCategorySlug =
    typeof categoryOrSlug === "string" ? categoryOrSlug : categoryOrSlug.slug;
  const fallback =
    typeof categoryOrSlug === "string"
      ? (getCategoryBySlug(categoryOrSlug)?.label ?? categoryOrSlug)
      : categoryOrSlug.label;

  return translateCatalogValue(t, CATEGORY_TRANSLATION_KEYS[slug].label, fallback);
}

export function getCategoryDescription(
  categoryOrSlug: CategoryData | AppCategorySlug,
  t: TFunction,
): string {
  const slug: AppCategorySlug =
    typeof categoryOrSlug === "string" ? categoryOrSlug : categoryOrSlug.slug;
  const fallback =
    typeof categoryOrSlug === "string"
      ? (getCategoryBySlug(categoryOrSlug)?.description ?? categoryOrSlug)
      : categoryOrSlug.description;

  return translateCatalogValue(t, CATEGORY_TRANSLATION_KEYS[slug].description, fallback);
}

export function getPlatformLabel(platform: AppPlatformSlug, t: TFunction) {
  return translateCatalogValue(
    t,
    PLATFORM_TRANSLATION_KEYS[platform].label,
    PLATFORM_META[platform].label,
  );
}

export function getPlatformShortLabel(platform: AppPlatformSlug, t: TFunction) {
  return translateCatalogValue(
    t,
    PLATFORM_TRANSLATION_KEYS[platform].shortLabel,
    PLATFORM_META[platform].shortLabel,
  );
}

export function getAppStatusLabel(status: AppStatus, t: TFunction) {
  if (status === "ready") return translateCatalogValue(t, "apps.readyToUse", "Ready to use");
  if (status === "experimental")
    return translateCatalogValue(t, "apps.experimental", "Experimental");
  if (status === "development")
    return translateCatalogValue(t, "apps.inDevelopment", "In development");
  return translateCatalogValue(t, "apps.idea", "Idea");
}

export function getPlatformDescription(platform: AppPlatformSlug, t: TFunction) {
  return translateCatalogValue(
    t,
    PLATFORM_TRANSLATION_KEYS[platform].description,
    PLATFORM_META[platform].description,
  );
}

export function getAppTagLabel(tag: string, t: TFunction) {
  const key = APP_TAG_TRANSLATION_KEYS[tag];
  return key ? translateCatalogValue(t, key, tag) : tag;
}

export function getAppLinkLabel(link: AppLink, t: TFunction) {
  const key = APP_LINK_LABEL_TRANSLATION_KEYS[link.label];
  return key ? translateCatalogValue(t, key, link.label) : link.label;
}

export function getAppTagline(app: AppData, t: TFunction) {
  const key = APP_COPY_TRANSLATION_KEYS[app.slug]?.tagline;
  return key ? translateCatalogValue(t, key, app.tagline) : app.tagline;
}

export function getAppDescription(app: AppData, t: TFunction) {
  const key = APP_COPY_TRANSLATION_KEYS[app.slug]?.description;
  return key ? translateCatalogValue(t, key, app.description) : app.description;
}

export function getAppDescriptionKey(app: AppData): string | undefined {
  return APP_COPY_TRANSLATION_KEYS[app.slug]?.description;
}

// Native release downloads go through the same-origin release API so they can track latest assets.
export const APPS: AppData[] = [
  {
    slug: "5chan",
    name: "5chan",
    tagline: "Anonymous imageboards on Bitsocial, for web, Android, and desktop.",
    description:
      "5chan is the first public Bitsocial client. It recreates the anonymous imageboard flow on a peer-to-peer network: boards, threads, image posting, community moderation, and multiple public mirrors without relying on a central server.",
    categories: ["apps"],
    tags: ["Imageboard", "Mirrors", "Downloadable"],
    icon: "image",
    logoSrc: "/assets/apps/5chan.webp",
    logoPixelated: true,
    githubRepo: "bitsocialnet/5chan",
    links: [
      {
        label: "Open web app",
        url: "https://5chan.app",
        kind: "launch",
        platform: "web",
        releaseIntegrity: FIVECHAN_SIGNED_RELEASE_INTEGRITY,
      },
      {
        label: "Android APK",
        url: "/api/release-integrity?app=5chan&asset=download&variant=android",
        kind: "download",
        platform: "android",
      },
      {
        label: "Windows",
        url: "/api/release-integrity?app=5chan&asset=download&variant=windows",
        kind: "download",
        platform: "desktop",
        variant: "windows",
      },
      {
        label: "macOS Intel",
        url: "/api/release-integrity?app=5chan&asset=download&variant=macos-x64",
        kind: "download",
        platform: "desktop",
        variant: "macos",
      },
      {
        label: "Linux x64",
        url: "/api/release-integrity?app=5chan&asset=download&variant=linux-x64",
        kind: "download",
        platform: "desktop",
        variant: "linux",
      },
      {
        label: "macOS Apple Silicon",
        url: "/api/release-integrity?app=5chan&asset=download&variant=macos-arm64",
        kind: "download",
        platform: "desktop",
        variant: "macos-arm",
      },
      {
        label: "Linux ARM",
        url: "/api/release-integrity?app=5chan&asset=download&variant=linux-arm64",
        kind: "download",
        platform: "desktop",
        variant: "linux-arm",
        primary: false,
      },
      {
        label: "5chan.eth.limo",
        url: "https://5chan.eth.limo",
        kind: "mirror",
        platform: "web",
        releaseIntegrity: FIVECHAN_SIGNED_RELEASE_INTEGRITY,
      },
      {
        label: "5chan.cc",
        url: "https://5chan.cc",
        kind: "mirror",
        platform: "web",
        releaseIntegrity: FIVECHAN_SIGNED_RELEASE_INTEGRITY,
      },
      {
        label: "5channel.org",
        url: "https://5channel.org",
        kind: "mirror",
        platform: "web",
        releaseIntegrity: FIVECHAN_SIGNED_RELEASE_INTEGRITY,
      },
    ],
    relatedSlugs: ["5chan-board-manager", "seedit", "bitbones"],
    featuredOrder: 1,
    status: "ready",
    searchTerms: ["apk", "android", "desktop", "windows", "mac", "linux", "mirror"],
  },
  {
    slug: "seedit",
    name: "Seedit",
    tagline: "Reddit-style communities on Bitsocial, for web, Android, and desktop.",
    description:
      "Seedit brings Reddit-style discussion to Bitsocial: communities anyone can create and own, voting, threaded comments, and moderation set by each community's owner. It is the fastest way to try the forum side of the network from a browser, Android phone, or desktop app.",
    categories: ["apps"],
    tags: ["Forums", "Downloadable"],
    icon: "message-square",
    logoSrc: "/assets/apps/seedit.webp",
    githubRepo: "bitsocialnet/seedit",
    links: [
      {
        label: "Open web app",
        url: "https://seedit.app",
        kind: "launch",
        platform: "web",
        releaseIntegrity: SEEDIT_SIGNED_RELEASE_INTEGRITY,
      },
      {
        label: "Android APK",
        url: "/api/release-integrity?app=seedit&asset=download&variant=android",
        kind: "download",
        platform: "android",
      },
      {
        label: "Windows",
        url: "/api/release-integrity?app=seedit&asset=download&variant=windows",
        kind: "download",
        platform: "desktop",
        variant: "windows",
      },
      {
        label: "macOS Intel",
        url: "/api/release-integrity?app=seedit&asset=download&variant=macos-x64",
        kind: "download",
        platform: "desktop",
        variant: "macos",
      },
      {
        label: "Linux",
        url: "/api/release-integrity?app=seedit&asset=download&variant=linux-x64",
        kind: "download",
        platform: "desktop",
        variant: "linux",
      },
      {
        label: "macOS Apple Silicon",
        url: "/api/release-integrity?app=seedit&asset=download&variant=macos-arm64",
        kind: "download",
        platform: "desktop",
        variant: "macos-arm",
      },
      {
        label: "Linux ARM",
        url: "/api/release-integrity?app=seedit&asset=download&variant=linux-arm64",
        kind: "download",
        platform: "desktop",
        variant: "linux-arm",
        primary: false,
      },
      {
        label: "Windows Portable",
        url: "/api/release-integrity?app=seedit&asset=download&variant=windows-portable",
        kind: "download",
        platform: "desktop",
        variant: "windows-portable",
        primary: false,
      },
      {
        label: "seedit.eth.limo",
        url: "https://seedit.eth.limo",
        kind: "mirror",
        platform: "web",
        releaseIntegrity: SEEDIT_SIGNED_RELEASE_INTEGRITY,
      },
      {
        label: "seedit.online",
        url: "https://seedit.online",
        kind: "mirror",
        platform: "web",
        releaseIntegrity: SEEDIT_SIGNED_RELEASE_INTEGRITY,
      },
      {
        label: "seedit.today",
        url: "https://seedit.today",
        kind: "mirror",
        platform: "web",
        releaseIntegrity: SEEDIT_SIGNED_RELEASE_INTEGRITY,
      },
    ],
    relatedSlugs: ["5chan", "bitbones"],
    featuredOrder: 2,
    status: "experimental",
    searchTerms: ["apk", "android", "desktop", "windows", "mac", "linux", "reddit"],
  },
  {
    slug: "bitbones",
    name: "bitbones",
    tagline: "A developer client for inspecting Bitsocial protocol data.",
    description:
      "Inspect the protocol data behind Bitsocial feeds, communities, posts, and replies. See React hook calls, raw JSON, client states, and debug logs as you test changes against real communities.",
    categories: ["apps"],
    tags: ["Reference client", "Forums"],
    icon: "message-square",
    logoSrc: "https://bitbones.app/favicon.ico",
    logoPixelated: true,
    githubRepo: "bitsocialnet/bitbones",
    links: [
      {
        label: "Open web app",
        url: "https://bitbones.app",
        kind: "launch",
        platform: "web",
        releaseIntegrity: BITBONES_SIGNED_RELEASE_INTEGRITY,
      },
    ],
    relatedSlugs: ["seedit", "5chan", "bitsocial-cli"],
    status: "ready",
    searchTerms: [
      "bare bones",
      "reference",
      "hooks",
      "minimal",
      "debug",
      "developers",
      "devtools",
      "inspector",
      "JSON",
      "logs",
    ],
  },
  {
    slug: "modelswarm",
    name: "ModelSwarm",
    tagline: "Hugging Face alternative where open-weight AI models are shared by a swarm of peers.",
    description:
      "ModelSwarm is a hub of open-weight AI models that nobody owns. Publishers sign releases from their own Bitsocial profile, the weights travel over BitTorrent and HTTP mirrors, and every piece of every file is checked against the signed release as it downloads. Hubs are Bitsocial communities that curate releases and host discussion, and files in formats that can run code are flagged before download. A live web catalogue and an experimental CLI with piece-by-piece verification are available to try.",
    categories: ["apps"],
    tags: ["AI"],
    icon: "share-2",
    logoSrc: "/assets/apps/modelswarm.svg",
    githubRepo: "bitsocialnet/modelswarm",
    links: [
      { label: "Open website", url: "https://modelswarm.org", kind: "launch", platform: "web" },
    ],
    relatedSlugs: ["gitcommons", "wetube", "infinipedia"],
    status: "experimental",
    searchTerms: [
      "hugging face",
      "huggingsocial",
      "ai models",
      "open-weight",
      "model hub",
      "torrent",
      "bittorrent",
      "weights",
      "safetensors",
      "gguf",
      "llm",
    ],
  },
  {
    slug: "peoples-archive",
    name: "People's Archive",
    tagline:
      "An archive of books, research, music, film, images and software, kept by the people who use it.",
    description:
      "Search 1.39 million public-domain books, download them over BitTorrent and discuss editions in Bitsocial communities. The alpha runs locally on Mac or in a browser. There’s no hosted web app or signed installer yet.",
    categories: ["apps"],
    tags: ["Archives"],
    icon: "archive",
    logoSrc: "/assets/apps/peoples-archive.svg",
    githubRepo: "bitsocialnet/peoples-archive",
    links: [],
    relatedSlugs: ["infinipedia", "wetube", "seedit"],
    featuredOrder: 5,
    status: "experimental",
    searchTerms: ["books", "library", "papers", "music", "film", "public domain", "bittorrent"],
  },
  {
    slug: "ai-moderation-challenge",
    name: "AI Moderation Challenge",
    tagline: "Checks each post against the community's rules with an AI model the owner chooses.",
    description:
      "AI Moderation Challenge evaluates Bitsocial comment content against <code>community.rules</code> with an OpenAI-compatible model endpoint. Communities can route risky posts to review while keeping provider keys and prompts in private node settings.",
    categories: ["anti-spam"],
    tags: ["AI", "Moderation", "Risk scores"],
    icon: "sparkles",
    githubRepo: "bitsocialnet/ai-moderation-challenge",
    links: [
      {
        label: "@bitsocial/ai-moderation-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/ai-moderation-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: ["spamblocker", "r9k-challenge", "captcha-canvas-challenge", "voucher-challenge"],
    status: "ready",
    searchTerms: ["ai", "openai", "llm", "rules", "review", "moderation"],
  },
  {
    slug: "image-classifier-bot",
    name: "Image Classifier Bot",
    tagline:
      "Mod-queue bot that only approves posts whose image matches what the community allows.",
    description:
      "Image Classifier Bot moderates communities that only want one kind of picture, such as only cats, only dogs, or only food. It runs next to bitsocial-cli, watches the community's mod queue, and approves or rejects each new post by classifying its linked image with a CLIP/SigLIP vision model the owner hosts themselves on a CPU. Labels are plain English and need no training, so switching from cats to dogs is a config change. Posters don't wait for the check, no image goes to a third-party AI service, and rejected posts show the reason.",
    categories: ["anti-spam"],
    tags: ["AI", "Moderation", "Bots", "Images"],
    icon: "bot",
    githubRepo: "bitsocialnet/image-classifier-bitsocial-moderator-bot",
    links: [],
    relatedSlugs: ["ai-moderation-challenge", "spamblocker", "bitsocial-cli", "seedit"],
    status: "experimental",
    searchTerms: ["image", "vision", "clip", "siglip", "classifier", "mod queue", "bot", "cats"],
  },
  {
    slug: "spamblocker",
    name: "SpamBlocker",
    tagline: "Hosted risk-scoring service that helps communities filter spam and ban evasion.",
    description:
      "SpamBlocker evaluates publications and returns a risk score that communities can combine with their own moderation logic. Its hosted service also links signer keys first seen from the same IP, so a user who keeps generating new accounts to dodge a community ban or manufacture a conversation sees their risk score rise, while a few signers stay allowed for legitimate multi-device use.",
    categories: ["anti-spam", "identity"],
    tags: ["Risk scores", "Moderation"],
    icon: "shield",
    logoSrc: "/assets/apps/spamblocker.svg",
    githubRepo: "bitsocialnet/spamblocker",
    links: [
      {
        label: "@bitsocial/spam-blocker-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/spam-blocker-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: ["ai-moderation-challenge", "r9k-challenge", "captcha-canvas-challenge"],
    status: "ready",
    searchTerms: [
      "spam blocker",
      "filtering",
      "risk",
      "moderation",
      "sybil",
      "ban evasion",
      "signers",
      "accounts",
    ],
  },
  {
    slug: "r9k-challenge",
    name: "R9K Challenge",
    tagline:
      "Robot9000-style rule that rejects any post repeating text already posted in the community.",
    description:
      "R9K Challenge runs on a Bitsocial community node and compares normalized post text against the owner node's local comments database. It gives communities a <robot9000>Robot9000</robot9000>-style posting experience without using AI: exact reposts fail before acceptance, backlinks are ignored, repeated failures trigger escalating temporary bans, and accepted-text hashes stay in private local state instead of storing raw post text.",
    categories: ["anti-spam"],
    tags: ["Anti-repost", "Moderation"],
    icon: "bot",
    githubRepo: "bitsocialnet/r9k-challenge",
    links: [
      {
        label: "@bitsocial/r9k-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/r9k-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: [
      "spamblocker",
      "ai-moderation-challenge",
      "wordfilter-challenge",
      "captcha-canvas-challenge",
      "flags-challenge",
    ],
    status: "ready",
    searchTerms: [
      "r9k",
      "robot9000",
      "robot9002",
      "anti-repost",
      "duplicates",
      "originality",
      "5chan",
    ],
  },
  {
    slug: "wordfilter-challenge",
    name: "Wordfilter Challenge",
    tagline: "Community wordfilters enforced as a posting rule instead of a display filter.",
    description:
      "Wordfilter Challenge makes a community's word replacements binding. Publishing clients apply the replacements before signing, so the signed comment and its CID already contain the replacement text, and the community node rejects any publication that still contains a filtered word. It implements the <code>wordfilter/v1</code> contract, so a client written against that contract keeps working with other implementations.",
    categories: ["anti-spam"],
    tags: ["Moderation", "Imageboard"],
    icon: "filter",
    githubRepo: "bitsocialnet/wordfilter-challenge",
    links: [
      {
        label: "@bitsocial/wordfilter-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/wordfilter-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: ["r9k-challenge", "ai-moderation-challenge", "spamblocker", "5chan"],
    status: "ready",
    searchTerms: ["wordfilter", "word filter", "replacements", "imageboard", "5chan", "censor"],
  },
  {
    slug: "base64-challenge",
    name: "Base64 Challenge",
    tagline: "Rejects publications that hide images or other files in their text as base64 data.",
    description:
      "Base64 Challenge runs on a Bitsocial community node and rejects any publication that embeds a <code>data:</code> URI or a long run of base64 in any text field, from post bodies and titles to display names and edit reasons. Without it, a community can end up signing, storing and serving a small image hidden in a post's text, which an AI moderator sees only as a wall of characters. The check is deterministic and runs no model, hex strings such as hashes and transaction data pass, and moderators can be exempted.",
    categories: ["anti-spam"],
    tags: ["Moderation", "Images"],
    icon: "image-off",
    githubRepo: "bitsocialnet/base64-challenge",
    links: [
      {
        label: "@bitsocial/base64-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/base64-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: [
      "wordfilter-challenge",
      "ai-moderation-challenge",
      "r9k-challenge",
      "spamblocker",
    ],
    status: "ready",
    searchTerms: ["base64", "data uri", "embedded images", "inline images", "binary", "files"],
  },
  {
    slug: "captcha-canvas-challenge",
    name: "Captcha Canvas Challenge",
    tagline: "Custom image captchas for communities that want human verification.",
    description:
      "Captcha Canvas Challenge generates an image captcha on the community's own node and requires posters to solve it before a post, reply, or vote is accepted. Nothing is sent to a third-party captcha service. It is a basic deterrent that determined bots can brute-force, so pair it with another challenge on communities that attract spam.",
    categories: ["anti-spam"],
    tags: ["Captcha", "Human checks"],
    icon: "image",
    githubRepo: "bitsocialnet/captcha-canvas-challenge",
    links: [
      {
        label: "@bitsocial/captcha-canvas-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/captcha-canvas-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: [
      "ai-moderation-challenge",
      "r9k-challenge",
      "voucher-challenge",
      "evm-contract-call",
    ],
    status: "ready",
    searchTerms: ["captcha", "verification", "images"],
  },
  {
    slug: "account-client",
    name: "Account Client",
    tagline: "Use one Bitsocial account across apps.",
    description:
      "This browser library lets apps sign you in with the same email and password. Your browser decrypts your key locally.",
    categories: ["identity"],
    tags: ["Access control"],
    icon: "at-sign",
    githubRepo: "bitsocialnet/account-client",
    links: [
      {
        label: "@bitsocial/account-client",
        url: "https://www.npmjs.com/package/@bitsocial/account-client",
        kind: "package",
      },
    ],
    relatedSlugs: ["seedit", "bitsocial-forum", "bitsocial-react-hooks"],
    status: "ready",
    searchTerms: ["login", "sign in", "email", "password", "account", "BSIP-26"],
  },
  {
    slug: "voucher-challenge",
    name: "Voucher Challenge",
    tagline: "Invite-style voucher codes for communities that prefer controlled growth.",
    description:
      "Voucher Challenge lets moderators distribute trusted voucher codes that unlock publishing without a global identity provider. A code is bound to the first author who redeems it, so that author keeps posting with it and nobody else can reuse it.",
    categories: ["identity"],
    tags: ["Invites", "Access control"],
    icon: "ticket",
    githubRepo: "bitsocialnet/voucher-challenge",
    links: [
      {
        label: "@bitsocial/voucher-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/voucher-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: ["ai-moderation-challenge", "captcha-canvas-challenge", "evm-contract-call"],
    status: "ready",
    searchTerms: ["voucher", "invite", "codes"],
  },
  {
    slug: "evm-contract-call",
    name: "EVM Contract Call",
    tagline: "Requires posters to pass an on-chain check, such as holding a token.",
    description:
      "EVM Contract Call verifies publications by calling an EVM contract before a post is accepted. It lets communities build token gates, staking rules, or other on-chain checks into their posting rules.",
    categories: ["identity"],
    tags: ["On-chain", "Contracts"],
    icon: "link-2",
    githubRepo: "bitsocialnet/evm-contract-challenge",
    links: [
      {
        label: "@bitsocial/evm-contract-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/evm-contract-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: ["mintpass", "voucher-challenge"],
    status: "ready",
    searchTerms: ["ethereum", "token gating", "smart contract"],
  },
  {
    slug: "mintpass",
    name: "MintPass",
    tagline:
      "Paid, non-transferable Ethereum passes for directory voting and captcha-free posting.",
    description:
      "MintPass is a paid, non-transferable, expiring pass on Ethereum mainnet that each Bitsocial app deploys under its own name: 5chan Pass for 5chan and Seedit Gold for Seedit. A valid pass lets its holder vote in directory contests and post without solving a captcha on communities that check it with EVM Contract Call. The price is fixed in USD and paid in ETH, and buying again renews the same pass instead of minting a second one. The contracts are not deployed yet.",
    categories: ["identity"],
    tags: ["On-chain", "Verification"],
    icon: "ticket",
    logoSrc: "/assets/apps/mintpass.svg",
    githubRepo: "bitsocialnet/mintpass",
    links: [{ label: "Open website", url: "https://mintpass.org", kind: "launch" }],
    relatedSlugs: ["evm-contract-call", "5chan", "seedit"],
    status: "experimental",
    searchTerms: [
      "5chan pass",
      "seedit gold",
      "pass",
      "soulbound",
      "erc-5192",
      "ethereum",
      "directory voting",
      "captcha",
    ],
  },
  {
    slug: "flags-challenge",
    name: "Flags Challenge",
    tagline: "Verified country and board flags on posts, signed by an issuer the community trusts.",
    description:
      "Flags Challenge runs on a Bitsocial community node and verifies signed flag assertions from a configurable issuer service. The first bundled profile targets 5chan, covering country flags, /pol/ memeflags, and /mlp/ pony flags, while keeping the same pattern reusable for any client that runs its own issuer and namespace.",
    categories: ["identity"],
    tags: ["Verification", "Imageboard"],
    icon: "flag",
    githubRepo: "bitsocialnet/flags-challenge",
    links: [
      {
        label: "@bitsocial/flags-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/flags-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: ["5chan", "voucher-challenge", "ai-moderation-challenge"],
    status: "ready",
    searchTerms: ["flags", "country", "memeflags", "pony", "flair", "5chan", "issuer"],
  },
  {
    slug: "bso-names",
    name: "Bitsocial Names",
    tagline:
      "On-chain .bso name registry on Ethereum mainnet for Bitsocial communities and profiles.",
    description:
      "Bitsocial Names is the immutable Ethereum mainnet registry for <code>.bso</code> names specified in BSIP-13. Names are NFTs with no owner, admin, pause or upgrade path, and store the text records and IPFS content hashes that resolve communities, profiles and websites. Registration uses commit-reveal with fees tiered by character length, and top-level names must be at least three characters long.",
    categories: ["identity"],
    tags: ["Names", "On-chain"],
    icon: "at-sign",
    githubRepo: "bitsocialnet/bso-names",
    links: [],
    relatedSlugs: ["bso-website-gateway", "bitsocial-chain", "evm-contract-call", "mintpass"],
    status: "ready",
    searchTerms: [
      ".bso",
      "bso",
      "names",
      "registry",
      "domains",
      "bsip-13",
      "ethereum",
      "nft",
      "naming",
    ],
  },
  {
    slug: "bitsocial-react-hooks",
    name: "Bitsocial React Hooks",
    tagline: "Build a Bitsocial app with React.",
    description:
      "Use React hooks to load feeds, read threads, manage accounts and publish posts. Try the hooks in the browser playground.",
    categories: ["tools"],
    tags: ["Feeds", "Forums"],
    icon: "blocks",
    githubRepo: "bitsocialnet/bitsocial-react-hooks",
    links: [
      {
        label: "Open website",
        url: "https://hooks.bitsocial.net/",
        kind: "launch",
        platform: "web",
      },
      {
        label: "@bitsocial/bitsocial-react-hooks",
        url: "https://www.npmjs.com/package/@bitsocial/bitsocial-react-hooks",
        kind: "package",
      },
    ],
    relatedSlugs: ["bitbones", "account-client", "bitsocial-feed-provider"],
    status: "ready",
    searchTerms: ["developer", "sdk", "react", "javascript", "typescript", "hooks"],
  },
  {
    slug: "bitsocial-stats",
    name: "Bitsocial Stats",
    tagline: "See which Bitsocial communities are online.",
    description:
      "Compare activity across 5chan and Seedit. Pick a board or community to see uptime, connected peers and posting trends.",
    categories: ["tools"],
    tags: ["Operator"],
    icon: "trending-up",
    githubRepo: "bitsocialnet/bitsocial-stats",
    links: [
      {
        label: "Open website",
        url: "https://stats.bitsocial.net/",
        kind: "launch",
        platform: "web",
      },
    ],
    relatedSlugs: ["5chan", "seedit", "bitsocial-indexer"],
    status: "ready",
    searchTerms: ["activity", "monitor", "analytics", "network", "uptime", "peers", "status"],
  },
  {
    slug: "bso-resolver",
    name: ".bso Resolver",
    tagline: "Look up the public key behind a .bso name.",
    description:
      "This library reads a name’s Bitsocial record from the Ethereum registry so apps can find the right profile or community.",
    categories: ["tools"],
    tags: ["Names", "On-chain"],
    icon: "search",
    githubRepo: "bitsocialnet/bso-resolver",
    links: [
      {
        label: "@bitsocial/bso-resolver",
        url: "https://www.npmjs.com/package/@bitsocial/bso-resolver",
        kind: "package",
      },
    ],
    relatedSlugs: ["bso-names", "bso-website-gateway", "bitsocial-react-hooks"],
    status: "ready",
    searchTerms: ["ethereum", "resolution", "registry", "BSIP-13", "public key"],
  },
  {
    slug: "bitsocial-feed-provider",
    name: "Bitsocial Feed Provider",
    tagline: "Try a different way to rank posts in Seedit.",
    description:
      "This experimental service returns a ranked list of post references. Seedit fetches and checks the posts itself and applies your blocks.",
    categories: ["tools"],
    tags: ["Feeds"],
    icon: "sliders-horizontal",
    githubRepo: "bitsocialnet/bitsocial-feed-provider",
    links: [],
    relatedSlugs: ["bitsocial-algorithms", "seedit", "bitsocial-indexer"],
    status: "experimental",
    searchTerms: ["recommendations", "sorting", "best", "ranking", "feeds"],
  },
  {
    slug: "lists",
    name: "Bitsocial Lists",
    tagline: "Help curate the community lists in 5chan and Seedit.",
    description:
      "These shared lists define candidate boards for 5chan and default subscriptions for Seedit. Suggest a community by opening a pull request.",
    categories: ["tools"],
    tags: ["Forums", "Imageboard"],
    icon: "list-ordered",
    githubRepo: "bitsocialnet/lists",
    links: [],
    relatedSlugs: ["5chan", "seedit", "bitsocial-discovery"],
    status: "ready",
    searchTerms: ["defaults", "subscriptions", "directories", "boards", "curation"],
  },
  {
    slug: "bitsocial-cli",
    name: "Bitsocial CLI",
    tagline: "Run a Bitsocial node and manage communities from the terminal.",
    description:
      "Bitsocial CLI is the official terminal interface for the protocol. Use it to run a node, create and manage communities, publish content, and start a WebSocket JSON-RPC server that other programs can drive.",
    categories: ["tools"],
    tags: ["CLI", "Automation"],
    icon: "terminal",
    githubRepo: "bitsocialnet/bitsocial-cli",
    links: [
      {
        label: "@bitsocial/bitsocial-cli",
        url: "https://www.npmjs.com/package/@bitsocial/bitsocial-cli",
        kind: "package",
      },
      {
        label: "ghcr.io/bitsocialnet/bitsocial-cli",
        url: "https://github.com/bitsocialnet/bitsocial-cli/pkgs/container/bitsocial-cli",
        kind: "package",
      },
    ],
    relatedSlugs: ["bitsocial-seeder", "5chan-board-manager", "bitsocial-indexer"],
    status: "ready",
    searchTerms: ["terminal", "command line", "automation"],
  },
  {
    slug: "bitsocial-seeder",
    name: "Bitsocial Seeder",
    tagline:
      "Keeps Bitsocial communities fast and reachable by re-hosting their content, via Docker or npm.",
    description:
      "Bitsocial Seeder helps communities load quickly by keeping extra copies of their content online. It pins community first pages, post-update CIDs, and pubsub topic routing through a Bitsocial daemon. It reuses an already-running local daemon when one is reachable or starts the bundled bitsocial-cli daemon automatically, and ships as both a Docker image for unattended VPS deployments and an npm package for Node-first operators.",
    categories: ["tools"],
    tags: ["Automation"],
    icon: "share-2",
    githubRepo: "bitsocialnet/bitsocial-seeder",
    links: [
      {
        label: "@bitsocial/bitsocial-seeder",
        url: "https://www.npmjs.com/package/@bitsocial/bitsocial-seeder",
        kind: "package",
      },
      {
        label: "ghcr.io/bitsocialnet/bitsocial-seeder",
        url: "https://github.com/bitsocialnet/bitsocial-seeder/pkgs/container/bitsocial-seeder",
        kind: "package",
      },
    ],
    relatedSlugs: ["bitsocial-cli", "5chan", "seedit", "5chan-board-manager"],
    status: "ready",
    searchTerms: ["seeder", "docker", "ipfs", "vps", "pubsub", "daemon", "pinning"],
  },
  {
    slug: "pubsub-provider",
    name: "Pubsub Provider",
    tagline: "Fallback pubsub relay and routing provider for Bitsocial operators.",
    description:
      "Pubsub Provider runs a bundled Kubo node with Bitsocial-compatible pubsub, gateway, name-provider, and delegated HTTP routing endpoints. It is useful as a fallback path for clients that disable pure browser P2P, and it defaults to swarm port 4002 so it can run beside bitsocial-seeder on the same host.",
    categories: ["tools"],
    tags: ["Pubsub relay", "Operator"],
    icon: "share-2",
    githubRepo: "bitsocialnet/pubsub-provider",
    links: [
      {
        label: "ghcr.io/bitsocialnet/pubsub-provider",
        url: "https://github.com/bitsocialnet/pubsub-provider/pkgs/container/pubsub-provider",
        kind: "package",
      },
    ],
    relatedSlugs: ["bitsocial-seeder", "bitsocial-cli", "5chan", "seedit"],
    status: "ready",
    searchTerms: ["provider", "pubsub", "relay", "docker", "kubo", "ipfs", "vps", "routing"],
  },
  {
    slug: "bitsocial-indexer",
    name: "Bitsocial Indexer",
    tagline: "Self-hostable crawler, search index, and web UI for Bitsocial communities.",
    description:
      "Bitsocial Indexer connects to a Bitsocial CLI daemon over RPC, indexes the communities an operator configures into a local SQLite database, and serves them through a REST and full-text search API with an optional server-rendered web UI. It ships empty: the operator decides what gets indexed.",
    categories: ["tools"],
    tags: ["Search", "Operator", "Archives"],
    icon: "search",
    githubRepo: "bitsocialnet/bitsocial-indexer",
    links: [],
    relatedSlugs: [
      "5archive",
      "seeditarchive",
      "bitsocial-cli",
      "bitsocial-discovery",
      "bitsocial-seeder",
    ],
    status: "ready",
    searchTerms: [
      "indexer",
      "search",
      "crawler",
      "archive",
      "sqlite",
      "5archive",
      "seeditarchive",
      "self-hosted",
    ],
  },
  {
    slug: "5archive",
    name: "5archive",
    tagline: "Permanent public archive and full-text search engine for 5chan boards.",
    description:
      "5archive continuously crawls 5chan boards using Bitsocial Indexer so threads stay readable and searchable even after boards archive and purge them. It provides server-rendered pages for public links and powers 5chan's in-app search board. 5archive is an open-source centralized service operated by Bitsocial Forge, not Bitsocial.",
    categories: ["tools"],
    tags: ["Search", "Imageboard", "Archives"],
    icon: "archive",
    logoSrc: "https://5archive.org/favicon.ico",
    githubRepo: "bitsocialforge/5archive",
    author: { name: "Bitsocial Forge", url: "https://bitsocialforge.com", type: "Organization" },
    links: [
      {
        label: "Open web app",
        url: "https://5archive.org",
        kind: "launch",
        platform: "web",
      },
    ],
    relatedSlugs: ["5chan", "bitsocial-indexer", "seeditarchive", "forge-images"],
    status: "ready",
    searchTerms: [
      "5chan",
      "archive",
      "search",
      "indexer",
      "threads",
      "boards",
      "forge",
      "bitsocial forge",
    ],
  },
  {
    slug: "seeditarchive",
    name: "Seedit Archive",
    tagline: "Permanent public archive and full-text search engine for Seedit communities.",
    description:
      "Seedit Archive continuously crawls the maintained Seedit directory communities using Bitsocial Indexer, keeping posts and replies searchable after they leave active community pages. It serves server-rendered pages for durable links and powers Seedit's in-app search bar. Seedit Archive is an open-source centralized service operated by Bitsocial Forge, not Bitsocial.",
    categories: ["tools"],
    tags: ["Search", "Forums", "Archives"],
    icon: "archive",
    logoSrc: "https://seeditarchive.org/favicon.ico",
    githubRepo: "bitsocialforge/seeditarchive",
    author: { name: "Bitsocial Forge", url: "https://bitsocialforge.com", type: "Organization" },
    links: [
      {
        label: "Open web app",
        url: "https://seeditarchive.org",
        kind: "launch",
        platform: "web",
      },
    ],
    relatedSlugs: ["seedit", "bitsocial-indexer", "5archive", "forge-images"],
    status: "ready",
    searchTerms: [
      "seedit",
      "archive",
      "search",
      "indexer",
      "communities",
      "reddit",
      "forge",
      "bitsocial forge",
    ],
  },
  {
    slug: "bitsocial-discovery",
    name: "Bitsocial Discovery",
    tagline:
      "Finds Bitsocial communities that no list carries yet and checks which ones are alive.",
    description:
      "Bitsocial Discovery starts from community lists, submissions, indexers and the .bso registry, then follows the pointers communities leave to each other: addresses mentioned in posts and descriptions, crossposts, and the chain of an author's previous comments. It keeps rechecking every community it finds to track which are still alive, and serves the results as a JSON API for clients, indexers and review tools. It stores community metadata, never posts, and ships idle: the operator chooses the sources and what the API shows.",
    categories: ["tools"],
    tags: ["Search", "Operator"],
    icon: "compass",
    githubRepo: "bitsocialnet/bitsocial-discovery",
    links: [
      {
        label: "ghcr.io/bitsocialnet/bitsocial-discovery",
        url: "https://github.com/bitsocialnet/bitsocial-discovery/pkgs/container/bitsocial-discovery",
        kind: "package",
      },
    ],
    relatedSlugs: ["bitsocial-indexer", "bitsocial-cli", "bitsocial-graph"],
    status: "experimental",
    searchTerms: [
      "discovery",
      "crawler",
      "communities",
      "directory",
      ".bso",
      "bso",
      "crossposts",
      "docker",
      "self-hosted",
    ],
  },
  {
    slug: "bitsocial-previewer",
    name: "Bitsocial Previewer",
    tagline: "Link-preview and redirect server that renders share cards for Bitsocial posts.",
    description:
      "Bitsocial Previewer renders OpenGraph and Twitter cards when a post link is shared on other platforms, then redirects real browsers into the app. One instance is multi-tenant by hostname, so a single deployment and TLS setup covers every client and mirror domain.",
    categories: ["tools"],
    tags: ["Operator", "Mirrors"],
    icon: "link-2",
    githubRepo: "bitsocialnet/bitsocial-previewer",
    links: [
      {
        label: "ghcr.io/bitsocialnet/bitsocial-previewer",
        url: "https://github.com/bitsocialnet/bitsocial-previewer/pkgs/container/bitsocial-previewer",
        kind: "package",
      },
    ],
    relatedSlugs: ["5chan", "seedit", "bitsocial-seeder"],
    status: "ready",
    searchTerms: ["preview", "opengraph", "share", "redirect", "docker", "embed", "twitter"],
  },
  {
    slug: "bso-website-gateway",
    name: ".bso Website Gateway",
    tagline: "HTTPS gateway that serves IPFS websites pointed to by .bso names.",
    description:
      "The .bso Website Gateway implements BSIP-21, resolving a <code>.bso</code> name's contenthash record on Ethereum mainnet and serving its IPFS site over HTTPS, such as <code>5chan.bso.limo</code>. It reads the registry without controlling names or content, runs a live public instance at <code>bso.limo</code>, and can be self-hosted alongside Kubo by any operator.",
    categories: ["tools"],
    tags: ["Names", "Operator", "Mirrors"],
    icon: "globe",
    githubRepo: "bitsocialnet/bso-website-gateway",
    links: [
      {
        label: "Open website",
        url: "https://bso.limo",
        kind: "launch",
        platform: "web",
      },
    ],
    relatedSlugs: ["bso-names", "bitsocial-previewer", "5chan", "seedit"],
    status: "ready",
    searchTerms: [
      ".bso",
      "bso.limo",
      "gateway",
      "bsip-21",
      "ipfs",
      "contenthash",
      "websites",
      "kubo",
      "self-hosted",
    ],
  },
  {
    slug: "forge-images",
    name: "Forge Images",
    tagline: "Free, permanent media hosting and upload client for Bitsocial apps.",
    description:
      "Forge Images provides anonymous, permanent media hosting with no paid tiers or expiry, and is the upload provider behind 5chan. Its public repository includes the web uploader, API documentation, and a dependency-free JavaScript upload client for integrators. Forge Images is a centralized hosted service run by Bitsocial Forge, not Bitsocial; the hosted server and moderation pipeline are private.",
    categories: ["tools"],
    tags: ["Images", "Hosting"],
    icon: "image",
    logoSrc: "/assets/apps/forge-images.svg",
    githubRepo: "bitsocialforge/forge-images",
    author: { name: "Bitsocial Forge", url: "https://bitsocialforge.com", type: "Organization" },
    links: [
      {
        label: "Open website",
        url: "https://images.bitsocialforge.com",
        kind: "launch",
        platform: "web",
      },
    ],
    relatedSlugs: ["5chan", "seedit", "5archive", "seeditarchive"],
    status: "ready",
    searchTerms: [
      "forge",
      "bitsocial forge",
      "images",
      "media",
      "hosting",
      "uploads",
      "cdn",
      "5chan",
    ],
  },
  {
    slug: "pubsub-voting",
    name: "Pubsub Voting",
    tagline: "Trustless, leaderless voting over libp2p pubsub for Bitsocial directory contests.",
    description:
      "Pubsub Voting lets Bitsocial clients run holder-gated directory elections without a central tally server. Signed EIP-712 ballots travel over libp2p gossipsub on a topic derived from the contest rules, every peer validates signatures and on-chain eligibility before forwarding, and votes merge into a conflict-free tally. A live developer demo built by Rinse12 lets you try directory voting with testnet passes.",
    categories: ["tools"],
    tags: ["Voting", "On-chain"],
    icon: "vote",
    githubRepo: "bitsocialnet/pubsub-voting",
    links: [
      {
        label: "Open live demo",
        url: "https://bso-board-vote.netlify.app",
        kind: "launch",
        platform: "web",
      },
      {
        label: "@bitsocial/pubsub-voting",
        url: "https://www.npmjs.com/package/@bitsocial/pubsub-voting",
        kind: "package",
      },
    ],
    relatedSlugs: ["mintpass", "5chan", "seedit", "bso-names"],
    status: "experimental",
    searchTerms: [
      "voting",
      "elections",
      "directories",
      "pubsub",
      "gossipsub",
      "libp2p",
      "crdt",
      "demo",
      "5chan pass",
      "governance",
    ],
  },
  {
    slug: "challenge-composer",
    name: "Challenge Composer",
    tagline: "Offline-first editor for a community's anti-spam challenge settings.",
    description:
      "Challenge Composer visualizes and edits the <code>challenges</code> array of a Bitsocial community's settings, then exports a ready-to-run CLI script. It ships as a single self-contained HTML file that makes no outward requests at runtime, so it can be opened straight from disk or a USB stick.",
    categories: ["tools"],
    tags: ["Operator", "Moderation"],
    icon: "blocks",
    githubRepo: "bitsocialnet/challenge-composer",
    links: [
      {
        label: "Open web app",
        url: "https://bitsocialnet.github.io/challenge-composer/",
        kind: "launch",
        platform: "web",
      },
    ],
    relatedSlugs: ["bitsocial-cli", "captcha-canvas-challenge", "voucher-challenge"],
    status: "ready",
    searchTerms: ["challenges", "settings", "editor", "composer", "offline", "anti-spam"],
  },
  {
    slug: "telegram-bots",
    name: "Bitsocial Telegram Bots",
    tagline: "Feed bots that relay new Bitsocial posts into Telegram channels or groups.",
    description:
      "Bitsocial Telegram Bots monitor client community lists and forward new posts into Telegram destinations with inline links back to Bitsocial clients. The active bot covers 5chan feeds today, with the repo structured to add more client-specific bots over time.",
    categories: ["tools"],
    tags: ["Telegram", "Bots", "Feeds"],
    icon: "send",
    githubRepo: "bitsocialnet/bitsocial-telegram-bots",
    links: [],
    relatedSlugs: ["5chan", "seedit", "bitsocial-github-alerts", "bitsocial-cli"],
    status: "ready",
    searchTerms: ["telegram", "bots", "feeds", "5chan", "automation"],
  },
  {
    slug: "bitsocial-github-alerts",
    name: "Bitsocial GitHub Alerts",
    tagline: "Telegram bot that posts compact GitHub activity for Bitsocial repositories.",
    description:
      "Bitsocial GitHub Alerts forwards pushes, releases, issues, and pull requests from GitHub into any Telegram chat, group, or forum topic. The Bitsocial team runs it for its own repositories, and the container image is public so anyone can self-host it for theirs.",
    categories: ["tools"],
    tags: ["Telegram", "Bots", "Automation"],
    icon: "bell",
    githubRepo: "bitsocialnet/bitsocial-github-alerts",
    links: [
      {
        label: "Open Telegram bot",
        url: "https://t.me/bitsocial_github_alerts_bot",
        kind: "launch",
        platform: "web",
      },
      {
        label: "ghcr.io/bitsocialnet/bitsocial-github-alerts",
        url: "https://github.com/bitsocialnet/bitsocial-github-alerts/pkgs/container/bitsocial-github-alerts",
        kind: "package",
      },
    ],
    relatedSlugs: ["telegram-bots", "bitsocial-cli"],
    status: "ready",
    searchTerms: ["github", "alerts", "telegram", "notifications", "releases", "webhook"],
  },
  {
    slug: "askwise",
    name: "AskWise",
    tagline: "AI reply bot that communities opt into and summon with @askwise.",
    description:
      "AskWise is an AI reply bot that Bitsocial communities opt into. In a community that installed it, anyone can mention <code>@askwise</code> or <code>askwise.bso</code> in a post or reply, and the bot reads the thread, including its images, and answers there while following the community's rules. Communities that haven't installed it are ignored, and only threads that mention it are sent to the operator's AI provider. AskWise is an independent project that runs on bitsocial-cli; it is not made or run by Bitsocial.",
    categories: ["tools"],
    tags: ["AI", "Bots"],
    icon: "bot",
    logoSrc: "/assets/apps/askwise.svg",
    githubRepo: "Rinse12/askwise-bot",
    author: { name: "Rinse12", url: "https://github.com/Rinse12" },
    links: [],
    relatedSlugs: ["bitsocial-cli", "5chan", "seedit"],
    status: "experimental",
    searchTerms: ["ai", "bot", "mention", "reply", "askwise", "llm"],
  },
  {
    slug: "subreddit-mirror",
    name: "Subreddit Mirror",
    tagline: "Mirrors a subreddit into a Bitsocial community and keeps what Reddit removes.",
    description:
      "Subreddit Mirror is a daemon that copies a subreddit's posts and replies into a Bitsocial community and keeps checking each thread for a week. When Reddit removes a post or comment, the mirrored copy stays and gets a flair saying whether moderators, Reddit, or the author removed it, with the text recovered from public archives when the live page lost it. A community can open on a removed-only view that lists just the threads where something was removed. It runs next to bitsocial-cli, and can also backfill a subreddit's history or mirror a banned subreddit from the archives alone. Subreddit Mirror is an independent project; it is not made or run by Bitsocial.",
    categories: ["tools"],
    tags: ["Reddit", "Bots", "Moderation"],
    icon: "share-2",
    githubRepo: "Rinse12/mirror-subreddit-on-pkc",
    author: { name: "Rinse12", url: "https://github.com/Rinse12" },
    links: [],
    relatedSlugs: ["bitsocial-cli", "flair-page-sort", "bitsocial-indexer", "seedit"],
    status: "experimental",
    searchTerms: [
      "reddit",
      "subreddit",
      "mirror",
      "removed",
      "deleted",
      "censorship",
      "archive",
      "arctic shift",
      "redlib",
      "bot",
    ],
  },
  {
    slug: "flair-page-sort",
    name: "Flair Page Sort",
    tagline: "Community pages that hold only the posts and replies carrying a chosen flair.",
    description:
      "Flair Page Sort is a custom page sort for community owners. Listed in a community's page settings with a set of flairs, it makes the node publish an extra page holding only the posts or replies that carry one of those flairs, ordered by most recently flaired, new, hot, or best. A community can publish it as its default page so clients open on it, and clients need nothing installed to read it. It requires pkc-js 0.0.143 or later.",
    categories: ["tools"],
    tags: ["Feeds", "Moderation"],
    icon: "tag",
    githubRepo: "pkcprotocol/flair-page-sort",
    links: [
      {
        label: "@pkcprotocol/flair-page-sort",
        url: "https://www.npmjs.com/package/@pkcprotocol/flair-page-sort",
        kind: "package",
      },
    ],
    relatedSlugs: ["bitsocial-cli", "subreddit-mirror", "active-page-sort"],
    status: "experimental",
    searchTerms: ["flair", "flairs", "page sort", "pageSorts", "filter", "sort", "removed", "feed"],
  },
  {
    slug: "active-page-sort",
    name: "Active Page Sort",
    tagline:
      "Imageboard bump order where sage replies and threads past the bump limit stop bumping.",
    description:
      "Active Page Sort is a custom page sort for community owners that replaces the built-in bump order. A reply with a line matching one of the board's keywords, such as <code>sage</code>, does not bump its thread, and with a bump limit set only a thread's first replies can bump it. Those threads sink but are never hidden. It publishes under the same <code>active</code> key as the built-in sort, so clients show the new order without any change. It requires pkc-js 0.0.114 or later.",
    categories: ["tools"],
    tags: ["Feeds", "Imageboard"],
    icon: "list-ordered",
    githubRepo: "pkcprotocol/active-page-sort",
    links: [
      {
        label: "@pkcprotocol/active-page-sort",
        url: "https://www.npmjs.com/package/@pkcprotocol/active-page-sort",
        kind: "package",
      },
    ],
    relatedSlugs: ["5chan", "5chan-board-manager", "flair-page-sort"],
    status: "ready",
    searchTerms: [
      "sage",
      "bump",
      "bump order",
      "bump limit",
      "page sort",
      "pageSorts",
      "catalog",
      "imageboard",
      "5chan",
    ],
  },
  {
    slug: "tipping-challenge",
    name: "Tipping Challenge",
    tagline:
      "Verified tips on replies, sent wallet to wallet and checked on chain by the community.",
    description:
      "Tipping Challenge lets a community show verified tips. An author sends a token straight to another author's wallet, then replies to the comment being tipped with the transaction hash, and the community node looks the transaction up on chain and writes the verified amount into the reply. Tips can be ERC-20 tokens, NFTs or a chain's native coin. The community cannot intercept a tip or fake one, and replies without a tip are not affected. It implements the <code>tipping/v1</code> contract, so a client written against that contract keeps working with other implementations.",
    categories: ["tools"],
    tags: ["Tips", "On-chain"],
    icon: "coins",
    githubRepo: "bitsocialnet/tipping-challenge",
    links: [
      {
        label: "@bitsocial/tipping-challenge",
        url: "https://www.npmjs.com/package/@bitsocial/tipping-challenge",
        kind: "package",
      },
    ],
    relatedSlugs: ["evm-contract-call", "mintpass", "bitsocial-chain"],
    status: "experimental",
    searchTerms: [
      "tips",
      "tipping",
      "erc-20",
      "erc-721",
      "nft",
      "payments",
      "ethereum",
      "base",
      "crypto",
    ],
  },
  {
    slug: "5chan-board-manager",
    name: "5chan Board Manager",
    tagline: "4chan-style thread archiving, bump limits, and purging for 5chan boards.",
    description:
      "5chan Board Manager runs next to Bitsocial CLI and gives a board 4chan's thread lifecycle: threads that fall off the last page are archived, archived threads are purged after a set time, threads past the bump limit stop bumping, and posts deleted by their author are purged.",
    categories: ["tools"],
    tags: ["Board admin", "CLI"],
    icon: "clipboard",
    githubRepo: "bitsocialnet/5chan-board-manager",
    links: [
      {
        label: "ghcr.io/bitsocialnet/5chan-board-manager",
        url: "https://github.com/bitsocialnet/5chan-board-manager/pkgs/container/5chan-board-manager",
        kind: "package",
      },
    ],
    relatedSlugs: ["5chan", "bitsocial-cli", "challenge-composer"],
    status: "ready",
    searchTerms: ["boards", "moderation", "admin"],
  },
  {
    slug: "wetube",
    name: "WeTube",
    tagline: "A YouTube alternative where each channel is a Bitsocial community its creator owns.",
    description:
      "On WeTube, every channel is a Bitsocial community controlled by its creator's key. A video lists several sources, so when one host removes it the player moves to the next one and the comments stay. In this early preview you can browse channels and watch, and creators who run a Bitsocial node can publish videos or import a channel. Uploads, view counts and monetization are not built yet.",
    categories: ["apps"],
    tags: ["Video"],
    icon: "image",
    logoSrc: "/assets/apps/wetube.svg",
    githubRepo: "bitsocialnet/wetube",
    links: [{ label: "Open web app", url: "https://wetube.me", kind: "launch", platform: "web" }],
    relatedSlugs: ["seedit", "infinipedia", "modelswarm"],
    featuredOrder: 3,
    status: "experimental",
    searchTerms: ["youtube", "video", "channels", "creators", "streaming"],
  },
  {
    slug: "infinipedia",
    name: "Infinipedia",
    tagline: "The free encyclopedia with infinite points of view.",
    description:
      "Infinipedia opens any English Wikipedia article. Where people disagree, a menu beside the title switches to another point of view and highlights only the text that differs, with its sources. Anyone can add their own without an account, and a community can publish the edits its editors approve. Nothing is ever posted to Wikipedia. It is an early preview, so expect gaps and changes.",
    categories: ["apps"],
    tags: ["Encyclopedia"],
    icon: "book-open",
    logoSrc: "/assets/apps/infinipedia.svg",
    logoDarkSrc: "/assets/apps/infinipedia-dark.svg",
    githubRepo: "bitsocialnet/infinipedia",
    links: [
      { label: "Open web app", url: "https://infinipedia.net", kind: "launch", platform: "web" },
    ],
    relatedSlugs: ["seedit", "wetube", "gitcommons"],
    featuredOrder: 4,
    status: "experimental",
    searchTerms: ["wikipedia", "grokipedia", "encyclopedia", "wiki", "articles"],
  },
  {
    slug: "gitcommons",
    name: "GitCommons",
    tagline:
      "Open a Git project from a link, fix something and send a signed patch, all in your browser.",
    description:
      "GitCommons is a GitHub alternative with no company in charge. You can read public projects, star them, send and review signed patches, and join a project's discussion, which is a Bitsocial community. It is a working prototype: a repository is only online while someone seeds or hosts it, and ordinary git push needs a repository host you run yourself. GitCommons is a working name; the project is not affiliated with GitHub, Inc. or the Git project.",
    categories: ["apps"],
    tags: ["Code hosting"],
    icon: "git-branch",
    logoSrc: "/assets/apps/gitcommons.svg",
    logoDarkSrc: "/assets/apps/gitcommons-dark.svg",
    githubRepo: "bitsocialnet/gitcommons",
    links: [
      { label: "Open web app", url: "https://gitcommons.org", kind: "launch", platform: "web" },
    ],
    relatedSlugs: ["bitsocial-cli", "modelswarm", "infinipedia"],
    status: "experimental",
    searchTerms: [
      "github",
      "decentralized github",
      "git",
      "radicle",
      "code",
      "pull requests",
      "issues",
      "ci",
    ],
  },
  {
    slug: "bitsocial-forum",
    name: "Bitsocial Forum",
    tagline: "Follow discussions about Bitsocial projects in a traditional forum.",
    description:
      "Read the same threads as in Seedit and 5chan, organized by topic. The local preview lets you browse communities and create a profile hosted by Forge. Posting is still in development. The public site has yet to launch.",
    categories: ["apps"],
    tags: ["Forums"],
    icon: "message-square",
    githubRepo: "bitsocialnet/bitsocial-forum",
    links: [],
    relatedSlugs: ["seedit", "5chan", "bitsocial-discovery"],
    featuredOrder: 6,
    status: "experimental",
    searchTerms: ["forum", "discourse", "sections", "directories", "discussion", "threads"],
  },
  {
    slug: "bitsocial-app",
    name: "Bitsocial",
    tagline: "A decentralized alternative to Twitter/X for short posts and public conversations.",
    description:
      "Follow people, choose how to rank your feed and keep your followers when you switch hosts. Bitsocial is in development for web, iOS and Android. The local demo uses a simulated feed.",
    categories: ["concepts"],
    tags: ["Feeds", "Forums"],
    icon: "message-square",
    logoSrc: "/logo-small.png",
    githubRepo: "bitsocialnet/bitsocial-app",
    links: [],
    relatedSlugs: ["seedit", "bitsocial-chat", "bitsocial-algorithms"],
    status: "development",
    searchTerms: [
      "bitsocial app",
      "twitter",
      "x",
      "social network",
      "microblogging",
      "mobile",
      "flagship",
    ],
  },
  {
    slug: "bitsocial-chat",
    name: "Bitsocial Chat",
    tagline: "Private messages across Bitsocial apps, starting with Seedit.",
    description:
      "A local prototype exchanged end-to-end encrypted messages between two users on separate hosts. The Seedit interface is still in development.",
    categories: ["concepts"],
    tags: ["Chat"],
    icon: "messages-square",
    githubRepo: "bitsocialnet/bitsocial-chat",
    links: [],
    relatedSlugs: ["seedit", "bitsocial-app", "bitsocial-forum"],
    status: "development",
    searchTerms: [
      "chat",
      "dm",
      "dms",
      "direct messages",
      "private messages",
      "messenger",
      "encryption",
    ],
  },
  {
    slug: "bitsocial-graph",
    name: "Bitsocial Graph",
    tagline:
      "Idea-stage open crawler that maps which authors and communities are active on Bitsocial.",
    description:
      "Bitsocial Graph is research into an open crawler that builds the Bitsocial social graph from public protocol data: authors, communities and how they interact. Bitsocial content stays reachable only while someone keeps publishing or seeding it, so the graph also tracks liveness and shows the network as it is now rather than everyone who ever joined. The results would be published as open data and APIs for clients, search and feed providers, with this crawler as one provider among many. Communities that hide author identities stay unlinkable. Nothing is built yet; the repository collects the research and the accepted architecture.",
    categories: ["concepts"],
    tags: ["Social graph", "Search"],
    icon: "network",
    githubRepo: "bitsocialnet/bitsocial-graph",
    links: [],
    relatedSlugs: ["bitsocial-algorithms", "bitsocial-discovery", "bitsocial-indexer"],
    status: "idea",
    searchTerms: [
      "social graph",
      "graph",
      "crawler",
      "follows",
      "followers",
      "liveness",
      "open data",
      "discovery",
    ],
  },
  {
    slug: "bitsocial-algorithms",
    name: "Bitsocial Algorithms",
    tagline: "Choose who ranks the posts in your feed.",
    description:
      "Bitsocial Algorithms explores how to switch ranking services without moving your profile. A first experiment pairs a feed provider with a test version of Seedit.",
    categories: ["concepts"],
    tags: ["Feeds"],
    icon: "sliders-horizontal",
    githubRepo: "bitsocialnet/bitsocial-algorithms",
    links: [],
    relatedSlugs: ["bitsocial-feed-provider", "seedit", "bitsocial-graph"],
    status: "development",
    searchTerms: [
      "algorithm",
      "algorithms",
      "feeds",
      "for you",
      "recommendations",
      "ranking",
      "timeline",
    ],
  },
  {
    slug: "bitsocial-mesh",
    name: "Bitsocial Mesh",
    tagline: "Idea-stage plan to keep Bitsocial communities running when the internet is cut off.",
    description:
      "Bitsocial Mesh is a plan to keep communities working through an internet shutdown or a disaster. First, a laptop or small computer hosts a community and opens a Wi-Fi hotspot, so people nearby can read, post and moderate from a browser. Later stages would link these boxes across a city over LoRa radio and carry posts out once any connection returns, with phone-to-phone Bluetooth last, if at all. Unlike mesh chat apps such as bitchat, it keeps communities with their own rules, moderators and spam defences. Nothing is built or tested yet; the repository collects the design.",
    categories: ["concepts"],
    tags: ["Offline"],
    icon: "radio",
    githubRepo: "bitsocialnet/bitsocial-mesh",
    links: [],
    relatedSlugs: ["5chan", "seedit", "bitsocial-cli"],
    status: "idea",
    searchTerms: [
      "mesh",
      "offline",
      "bluetooth",
      "lora",
      "hotspot",
      "blackout",
      "internet shutdown",
      "disaster",
      "bitchat",
    ],
  },
  {
    slug: "prediction-markets",
    name: "Prediction Markets",
    tagline:
      "Idea-stage research into prediction markets with a Bitsocial community around each question.",
    description:
      "Prediction Markets is open research into apps that put a prediction market and its discussion in one place, so people can find a question, debate the evidence, take a position and come back for the result. Bitsocial would carry the communities and threads, while an existing market protocol handles trading and settlement; Trueo is the first candidate being studied. A community vote never settles a market. The idea is open for any developer or project to build. Nothing is built yet and no partnership is agreed.",
    categories: ["concepts"],
    tags: ["Prediction markets", "On-chain"],
    icon: "trending-up",
    githubRepo: "bitsocialnet/prediction-markets",
    links: [],
    relatedSlugs: ["5chan", "seedit", "tipping-challenge"],
    status: "idea",
    searchTerms: [
      "prediction markets",
      "polymarket",
      "kalshi",
      "trueo",
      "forecasting",
      "betting",
      "markets",
    ],
  },
  {
    slug: "bitsocial-chain",
    name: "Bitsocial Chain",
    tagline: "Idea-stage Ethereum L2 for .bso names, tips, payments and community tokens.",
    description:
      "Bitsocial Chain is the proposed economic layer for Bitsocial apps in Phase 3 of the master plan: an Ethereum L2 to host .bso names, tipping and payments, community tokens and AgoraSwap. It is meant to add no trust beyond Ethereum itself, with no upgrade keys, no security council and no privileged operator. Posts and communities stay peer-to-peer; nothing social goes on chain. A proof of concept derives a .bso name registry from plain Ethereum transactions that anyone can recompute. It is not audited or deployed.",
    categories: ["concepts"],
    tags: ["On-chain", "Names"],
    icon: "layers",
    githubRepo: "bitsocialnet/bitsocial-chain",
    links: [{ label: "Open website", url: "https://chain.bitsocial.net", kind: "launch" }],
    relatedSlugs: ["tipping-challenge", "mintpass", "evm-contract-call"],
    status: "idea",
    searchTerms: [
      "chain",
      "l2",
      "rollup",
      "ethereum",
      "bso",
      ".bso",
      "names",
      "tokens",
      "agoraswap",
      "stage 2",
    ],
  },
];

export function compareFeaturedApps(left: AppData, right: AppData) {
  return (
    (left.featuredOrder ?? Number.MAX_SAFE_INTEGER) -
    (right.featuredOrder ?? Number.MAX_SAFE_INTEGER)
  );
}

export const FEATURED_APPS = APPS.filter((app) => app.featuredOrder !== undefined).sort(
  compareFeaturedApps,
);

export function getAppBySlug(slug: string): AppData | undefined {
  return APPS.find((app) => app.slug === slug);
}

export function getPrimaryCategorySlug(app: AppData): AppCategorySlug {
  return app.categories[0];
}

export function appHasCategory(app: AppData, category: AppCategorySlug): boolean {
  return app.categories.includes(category);
}

export function getAppsByCategory(category: AppCategorySlug): AppData[] {
  return APPS.filter((app) => appHasCategory(app, category));
}

export function getCategoryBySlug(slug: AppCategorySlug): CategoryData | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function getRelatedApps(app: AppData): AppData[] {
  return app.relatedSlugs
    .map((slug) => getAppBySlug(slug))
    .filter((relatedApp): relatedApp is AppData => relatedApp !== undefined);
}

export function getGithubUrl(app: AppData): string {
  return `https://github.com/${app.githubRepo}`;
}

export function getMirrorLinks(app: AppData): AppLink[] {
  return app.links.filter((link) => link.kind === "mirror");
}

export function getLaunchLinks(app: AppData): AppLink[] {
  return sortAppLinks(app.links.filter((link) => link.kind === "launch"));
}

export function getDownloadLinks(app: AppData): AppLink[] {
  return sortAppLinks(app.links.filter((link) => link.kind === "download"));
}

export function getPrimaryLinks(app: AppData, preferredPlatform?: AppPlatformSlug): AppLink[] {
  return sortAppLinks(
    app.links.filter((link) => isActionLink(link) && link.primary !== false),
    preferredPlatform,
  );
}

export function getSecondaryLinks(app: AppData, preferredPlatform?: AppPlatformSlug): AppLink[] {
  return sortAppLinks(
    app.links.filter((link) => isActionLink(link) && link.primary === false),
    preferredPlatform,
  );
}

export function getAppPlatforms(app: AppData): AppPlatformSlug[] {
  return PLATFORM_ORDER.filter((platform) => app.links.some((link) => link.platform === platform));
}

export function appMatchesPlatform(app: AppData, platform: AppPlatformSlug): boolean {
  return app.links.some((link) => link.platform === platform);
}

export function appMatchesSearch(app: AppData, query: string, t?: TFunction): boolean {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) return true;

  const categories = app.categories.flatMap((slug) => getCategoryBySlug(slug) ?? []);
  const localizedTagline = t ? getAppTagline(app, t) : app.tagline;
  const localizedDescription = t ? getAppDescription(app, t) : app.description;
  const localizedCategoryTerms = categories.flatMap((category) =>
    t
      ? [getCategoryLabel(category, t), getCategoryDescription(category, t)]
      : [category.label, category.description],
  );
  const localizedTags = t ? app.tags.map((tag) => getAppTagLabel(tag, t)) : app.tags;
  const localizedLinkLabels = t ? app.links.map((link) => getAppLinkLabel(link, t)) : [];
  const localizedPlatformTerms = t
    ? getAppPlatforms(app).flatMap((platform) => [
        getPlatformLabel(platform, t),
        getPlatformShortLabel(platform, t),
        getPlatformDescription(platform, t),
      ])
    : [];

  const haystack = [
    app.name,
    app.tagline,
    localizedTagline,
    app.description,
    localizedDescription,
    ...app.categories,
    ...localizedCategoryTerms,
    ...app.tags,
    ...localizedTags,
    ...app.links.map((link) => link.label),
    ...localizedLinkLabels,
    ...localizedPlatformTerms,
    ...(app.searchTerms ?? []),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}

function normalizeTagForFilter(s: string): string {
  return s.trim().toLowerCase();
}

function isActionLink(link: AppLink): boolean {
  return link.kind === "launch" || link.kind === "download" || link.kind === "package";
}

/** Parses a comma-separated tag URL param into a deduped list, preserving original casing. */
export function parseTagFilter(value: string | null | undefined): string[] {
  if (!value) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of value.split(",")) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const normalized = normalizeTagForFilter(trimmed);
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(trimmed);
  }
  return result;
}

/** Serializes a tag list into the comma-separated URL param value, or null when empty. */
export function serializeTagFilter(activeTags: string[]): string | null {
  return activeTags.length > 0 ? activeTags.join(",") : null;
}

/** Adds `tag` to `activeTags` if absent, or removes it if present (case-insensitive). */
export function toggleTagInList(activeTags: string[], tag: string): string[] {
  const normalized = normalizeTagForFilter(tag);
  const existingIndex = activeTags.findIndex((t) => normalizeTagForFilter(t) === normalized);
  if (existingIndex >= 0) {
    return [...activeTags.slice(0, existingIndex), ...activeTags.slice(existingIndex + 1)];
  }
  return [...activeTags, tag];
}

/** True when `candidate` is in the active tag list (trim + case-insensitive). */
export function tagsMatchFilter(activeTags: string[], candidate: string): boolean {
  if (activeTags.length === 0) return false;
  const normalizedCandidate = normalizeTagForFilter(candidate);
  return activeTags.some((tag) => normalizeTagForFilter(tag) === normalizedCandidate);
}

/** True when the app has ALL active tags (AND filter; empty list always matches). */
export function appMatchesTag(app: AppData, activeTags: string[]): boolean {
  if (activeTags.length === 0) return true;

  const appTagsNormalized = app.tags.map(normalizeTagForFilter);
  return activeTags.every((tag) => appTagsNormalized.includes(normalizeTagForFilter(tag)));
}

function sortAppLinks(links: AppLink[], preferredPlatform?: AppPlatformSlug): AppLink[] {
  const platformPriority = preferredPlatform
    ? [preferredPlatform, ...PLATFORM_ORDER.filter((platform) => platform !== preferredPlatform)]
    : PLATFORM_ORDER;

  return [...links].sort((left, right) => {
    const leftPrimaryRank = left.primary === false ? 1 : 0;
    const rightPrimaryRank = right.primary === false ? 1 : 0;
    if (leftPrimaryRank !== rightPrimaryRank) return leftPrimaryRank - rightPrimaryRank;

    const leftKindRank = APP_LINK_KIND_ORDER[left.kind];
    const rightKindRank = APP_LINK_KIND_ORDER[right.kind];
    if (leftKindRank !== rightKindRank) return leftKindRank - rightKindRank;

    const leftPlatformRank =
      left.platform === undefined
        ? Number.MAX_SAFE_INTEGER
        : platformPriority.indexOf(left.platform);
    const rightPlatformRank =
      right.platform === undefined
        ? Number.MAX_SAFE_INTEGER
        : platformPriority.indexOf(right.platform);
    if (leftPlatformRank !== rightPlatformRank) return leftPlatformRank - rightPlatformRank;

    const leftVariantRank =
      left.variant === undefined
        ? Number.MAX_SAFE_INTEGER
        : DESKTOP_VARIANT_ORDER.indexOf(left.variant);
    const rightVariantRank =
      right.variant === undefined
        ? Number.MAX_SAFE_INTEGER
        : DESKTOP_VARIANT_ORDER.indexOf(right.variant);
    if (leftVariantRank !== rightVariantRank) return leftVariantRank - rightVariantRank;

    return left.label.localeCompare(right.label);
  });
}
