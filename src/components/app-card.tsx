import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowUpRight, Download, Globe, Monitor, Smartphone } from "lucide-react";
import AppMirrorLinkCta from "@/components/app-mirror-link-cta";
import AppLogo from "@/components/app-logo";
import AppStatusBadge from "@/components/app-status-badge";
import CardInlineCta, { cardInlineCtaClassName } from "@/components/card-inline-cta";
import {
  type AppData,
  type AppLink,
  type AppPlatformSlug,
  getAppLinkLabel,
  getAppTagline,
  getPrimaryLinks,
  linkHasVerifiableStatus,
} from "@/lib/apps-data";
import { trackAppLinkClick } from "@/lib/analytics";

interface AppCardProps {
  app: AppData;
  /** Leaves out the launch button, for the related projects on a project page. */
  compact?: boolean;
  preferredPlatform?: AppPlatformSlug | null;
}

/** One project in a list. The card opens the project page, which holds everything else about it. */
export default function AppCard({ app, compact = false, preferredPlatform = null }: AppCardProps) {
  const { t } = useTranslation();
  // Packages are installed from their project page; the card only launches what opens or downloads.
  const launchLink = compact
    ? undefined
    : getPrimaryLinks(app, preferredPlatform ?? undefined).find((link) => link.kind !== "package");
  // Sits above the card-wide link so the button keeps its own destination.
  const launchClassName = `apps-frosted-cta ${cardInlineCtaClassName} relative z-10 max-w-full !rounded-full !px-4 !py-2 max-[360px]:!px-2`;

  return (
    <article className="glass-card relative flex h-full min-w-0 items-start gap-4 p-5 transition-colors hover:border-blue-glow">
      <AppLogo
        name={app.name}
        icon={app.icon}
        logoSrc={app.logoSrc}
        logoDarkSrc={app.logoDarkSrc}
        pixelated={app.logoPixelated}
        size={compact ? "sm" : "md"}
      />

      <div className="flex min-w-0 flex-1 flex-col self-stretch">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="min-w-0 break-words font-display text-xl font-semibold leading-snug">
            <Link
              to={`/projects/${app.slug}`}
              className="touch-target inline-flex items-center text-foreground transition-colors after:absolute after:inset-0 after:rounded-3xl after:content-[''] hover:text-link-emphasis"
            >
              {app.name}
            </Link>
          </h3>
          <AppStatusBadge status={app.status} onlyExceptions />
        </div>

        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {getAppTagline(app, t)}
        </p>

        {launchLink ? (
          <div className="mt-auto flex pt-4">
            {linkHasVerifiableStatus(launchLink) ? (
              <AppMirrorLinkCta
                link={launchLink}
                onClick={() => trackAppLinkClick(app.slug, launchLink)}
                icon={getLinkIcon(launchLink)}
                className={launchClassName}
              />
            ) : (
              <CardInlineCta
                href={launchLink.url}
                onClick={() => trackAppLinkClick(app.slug, launchLink)}
                className={launchClassName}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  {getLinkIcon(launchLink)}
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {getAppLinkLabel(launchLink, t)}
                  </span>
                </span>
              </CardInlineCta>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function getLinkIcon(link: AppLink) {
  if (link.kind === "download") {
    return <Download className="h-4 w-4" />;
  }

  if (link.platform === "web") {
    return <Globe className="h-4 w-4" />;
  }

  if (link.platform === "android" || link.platform === "ios") {
    return <Smartphone className="h-4 w-4" />;
  }

  if (link.platform === "desktop") {
    return <Monitor className="h-4 w-4" />;
  }

  return <ArrowUpRight className="h-4 w-4" />;
}
