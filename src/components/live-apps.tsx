import { m } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import AppStatusBadge from "@/components/app-status-badge";
import CardInlineCta from "@/components/card-inline-cta";
import SwipeRow from "@/components/swipe-row";
import { getAppScreenshots } from "@/lib/app-screenshots";
import { getAppBySlug, getAppLinkLabel, getAppTagline, getLaunchLinks } from "@/lib/apps-data";
import { DOCS_LINKS } from "@/lib/docs-links";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

/** Apps anyone can open in a browser now, with the screenshot that reads best when small. */
const LIVE_APPS = [
  { slug: "5chan", screenshot: "thread" },
  { slug: "seedit", screenshot: "modern" },
  { slug: "wetube", screenshot: "feed" },
  { slug: "infinipedia", screenshot: "points-of-view" },
  { slug: "gitcommons", screenshot: "project" },
  { slug: "bitbones", screenshot: "feed" },
].flatMap(({ slug, screenshot }) => {
  const app = getAppBySlug(slug);
  const image = getAppScreenshots(slug).find(({ src }) => src.endsWith(`/${screenshot}.webp`));
  return app && image ? [{ app, image }] : [];
});

function LiveAppCard({ app, image }: (typeof LIVE_APPS)[number]) {
  const { t } = useTranslation();
  const launch = getLaunchLinks(app)[0];

  return (
    <article className="glass-card flex h-full flex-col overflow-hidden">
      {/* The name and tagline below say what this shows, so the picture stays decorative. */}
      <img
        src={image.src}
        width={image.width}
        height={image.height}
        alt=""
        loading="lazy"
        decoding="async"
        className="aspect-[16/9] w-full border-b border-[var(--glass-border-subtle)] object-cover object-top"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-display text-lg font-semibold leading-snug text-foreground/95">
            <Link
              to={`/projects/${app.slug}`}
              className="focus-ring-app rounded-md underline-offset-4 hover:underline"
            >
              {app.name}
            </Link>
          </h3>
          <AppStatusBadge status={app.status} onlyExceptions />
        </div>

        <p className="mb-4 mt-2 text-sm leading-relaxed text-muted-foreground/95">
          {getAppTagline(app, t)}
        </p>

        {launch ? (
          <div className="mt-auto">
            <CardInlineCta
              href={launch.url}
              aria-label={`${getAppLinkLabel(launch, t)}: ${app.name}`}
            >
              {getAppLinkLabel(launch, t)}
            </CardInlineCta>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default function LiveApps() {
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
  // Cards reveal with translateY only. A backdrop-filter is suppressed while an
  // ancestor animates opacity, which would blank the glass surface mid-reveal.
  const revealCard = (y: number, delay = 0, duration = 0.6) =>
    prefersReducedMotion
      ? { animate: { y: 0 }, transition: { duration: 0 } }
      : {
          initial: { y },
          whileInView: { y: 0 },
          viewport: { once: true },
          transition: { duration, delay },
        };

  return (
    <section className="home-section" aria-labelledby="live-apps-title">
      <div className="mx-auto max-w-6xl">
        <div
          id="live-apps"
          data-home-section-label
          className="scroll-mt-[99px] md:scroll-mt-[103px]"
        >
          <m.div
            {...reveal(14, 0, 0.5)}
            className="home-section-question mb-5 block text-center font-display text-balance text-muted-foreground"
          >
            <a
              href="#live-apps"
              className="rounded-md transition-[color,box-shadow] duration-300 dark:hover:text-muted-foreground/82"
            >
              {t("faq.items.live-apps.question")}
            </a>
          </m.div>
        </div>

        <m.h2
          id="live-apps-title"
          {...reveal(20, 0.1)}
          className="home-section-title mb-6 text-center font-display font-semibold text-balance text-headline"
        >
          {t("liveApps.title")}
        </m.h2>

        <m.p
          {...reveal(20, 0.2)}
          className="home-section-lede mx-auto mb-12 text-center text-balance text-muted-foreground"
        >
          {t("liveApps.supporting")}
        </m.p>

        <SwipeRow
          wide
          itemLabels={LIVE_APPS.map(({ app }) => app.name)}
          label={t("liveApps.sectionLabel")}
        >
          {LIVE_APPS.map(({ app, image }, index) => (
            <m.li key={app.slug} {...revealCard(20, 0.3 + Math.min(index, 2) * 0.08)}>
              <LiveAppCard app={app} image={image} />
            </m.li>
          ))}
        </SwipeRow>

        {/* People ask where to download "Bitsocial", so say that app exists and when to expect it. */}
        <m.div
          {...revealCard(20, 0.2)}
          className="glass-card mx-auto mt-10 max-w-3xl px-6 py-7 text-center"
        >
          <h3 className="font-display text-xl font-semibold leading-snug text-balance text-foreground/95">
            <Link
              to="/projects/bitsocial-app"
              className="focus-ring-app rounded-md underline-offset-4 hover:underline"
            >
              {t("liveApps.flagship.title")}
            </Link>
          </h3>
          <p className="mx-auto mb-5 mt-2 max-w-xl text-base leading-relaxed text-balance text-muted-foreground">
            {t("liveApps.flagship.description")}
          </p>
          <CardInlineCta href={DOCS_LINKS.flagshipBitsocialApp}>
            {t("masterPlan.cta.learnMore")}
          </CardInlineCta>
        </m.div>
      </div>
    </section>
  );
}
