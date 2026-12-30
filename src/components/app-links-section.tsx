import { useTranslation } from "react-i18next";
import { ArrowUpRight, Download, Globe, Package, Smartphone } from "lucide-react";
import AppMirrorLinkCta from "@/components/app-mirror-link-cta";
import CardInlineCta, { cardInlineCtaClassName } from "@/components/card-inline-cta";
import {
  getAppLinkLabel,
  getMirrorLinks,
  getSecondaryLinks,
  linkHasVerifiableStatus,
  type AppData,
  type AppLink,
} from "@/lib/apps-data";
import {
  filterCryptoWalletGatedLinks,
  useHasCryptoWalletProvider,
} from "@/lib/crypto-wallet-provider";
import { trackAppLinkClick } from "@/lib/analytics";

interface AppLinksSectionProps {
  app: AppData;
  /** Links the page already shows as buttons. */
  shownLinks: AppLink[];
}

export default function AppLinksSection({ app, shownLinks }: AppLinksSectionProps) {
  const { t } = useTranslation();
  const hasCryptoWalletProvider = useHasCryptoWalletProvider();
  const links = app.links.filter((link) => !shownLinks.includes(link));
  const webLinks = links.filter(
    (link) => link.platform === "web" && link.kind === "launch" && link.primary !== false,
  );
  const mobileLinks = links.filter(
    (link) =>
      (link.platform === "android" || link.platform === "ios") &&
      link.kind === "download" &&
      link.primary !== false,
  );
  const desktopLinks = links.filter(
    (link) => link.platform === "desktop" && link.kind === "download" && link.primary !== false,
  );
  const packageLinks = links.filter((link) => link.kind === "package");
  const extraLinks = getSecondaryLinks(app).filter((link) => link.kind !== "package");
  const mirrorLinks = filterCryptoWalletGatedLinks(getMirrorLinks(app), hasCryptoWalletProvider);
  const groups = [
    { title: t("apps.webLinks"), links: webLinks },
    { title: t("apps.mobileDownloads"), links: mobileLinks },
    { title: t("apps.desktopDownloads"), links: desktopLinks },
    { title: t("apps.packages", { defaultValue: "Packages" }), links: packageLinks },
    { title: t("apps.extraDownloads"), links: extraLinks },
    { title: t("apps.mirrors"), links: mirrorLinks },
  ].filter((group) => group.links.length > 0);

  if (groups.length === 0) return null;

  return (
    <section className="glass-card surface-pad">
      <h2 className="mb-5 text-xl font-display font-semibold text-foreground">
        {t("apps.linksAndMirrors")}
      </h2>

      <div className="divide-y divide-border/60">
        {groups.map((group) => (
          <LinkGroup
            key={group.title}
            appSlug={app.slug}
            title={group.title}
            links={group.links}
            t={t}
          />
        ))}
      </div>
    </section>
  );
}

function LinkGroup({
  appSlug,
  title,
  links,
  t,
}: {
  appSlug: string;
  title: string;
  links: AppLink[];
  t: ReturnType<typeof useTranslation>["t"];
}) {
  return (
    <div className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5">
      <h3 className="font-display text-sm font-semibold leading-5 text-foreground sm:pt-2">
        {title}
      </h3>
      <div className="flex min-w-0 flex-wrap items-start gap-2">
        {links.map((link) =>
          linkHasVerifiableStatus(link) ? (
            <AppMirrorLinkCta
              key={link.url}
              link={link}
              onClick={() => trackAppLinkClick(appSlug, link)}
              icon={link.kind === "mirror" ? undefined : getLinkIcon(link)}
              className={`${cardInlineCtaClassName} max-w-full !rounded-full !px-4 !py-2`}
              showVerifiedLabel={link.kind === "mirror"}
            />
          ) : (
            <CardInlineCta
              key={link.url}
              href={link.url}
              onClick={() => trackAppLinkClick(appSlug, link)}
              className={`${cardInlineCtaClassName} max-w-full !rounded-full !px-4 !py-2`}
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                {getLinkIcon(link)}
                <span>{getAppLinkLabel(link, t)}</span>
              </span>
            </CardInlineCta>
          ),
        )}
      </div>
    </div>
  );
}

function getLinkIcon(link: AppLink) {
  if (link.kind === "package") {
    return <Package className="h-4 w-4" />;
  }

  if (link.kind === "download") {
    return <Download className="h-4 w-4" />;
  }

  if (link.platform === "web") {
    return link.kind === "mirror" ? (
      <ArrowUpRight className="h-4 w-4" />
    ) : (
      <Globe className="h-4 w-4" />
    );
  }

  if (link.platform === "android" || link.platform === "ios") {
    return <Smartphone className="h-4 w-4" />;
  }

  return <ArrowUpRight className="h-4 w-4" />;
}
