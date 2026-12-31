import { m } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import CardInlineCta from "@/components/card-inline-cta";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

const LIVE_APPS = [
  {
    id: "5chan",
    name: "5chan",
    screenshot: "/assets/projects/5chan/thread.webp",
    width: 1600,
    height: 1155,
    href: "https://5chan.app",
    descriptionKey: "liveApps.items.5chan.description",
    ctaKey: "masterPlan.cta.try5chan",
  },
  {
    id: "seedit",
    name: "Seedit",
    screenshot: "/assets/projects/seedit/modern.webp",
    width: 1600,
    height: 1000,
    href: "https://seedit.app",
    descriptionKey: "liveApps.items.seedit.description",
    ctaKey: "masterPlan.cta.trySeedit",
  },
] as const;

function LiveAppCard({ app }: { app: (typeof LIVE_APPS)[number] }) {
  const { t } = useTranslation();

  return (
    <article className="glass-card flex h-full flex-col overflow-hidden">
      {/* The name and description below say what this shows, so the picture stays decorative. */}
      <img
        src={app.screenshot}
        width={app.width}
        height={app.height}
        alt=""
        loading="lazy"
        decoding="async"
        className="aspect-[16/10] w-full border-b border-[var(--glass-border-subtle)] object-cover object-top"
      />

      <div className="surface-pad flex flex-1 flex-col">
        <h3 className="card-title-fluid font-display font-semibold leading-snug text-foreground/95">
          <Link
            to={`/projects/${app.id}`}
            className="focus-ring-app rounded-md underline-offset-4 hover:underline"
          >
            {app.name}
          </Link>
        </h3>

        <p className="mb-5 mt-3 text-sm leading-relaxed text-muted-foreground/95 md:text-base">
          {t(app.descriptionKey)}
        </p>

        <div className="mt-auto flex justify-end rtl:justify-start md:justify-start">
          <CardInlineCta href={app.href}>{t(app.ctaKey)}</CardInlineCta>
        </div>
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

        <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
          {LIVE_APPS.map((app, index) => (
            <m.div key={app.id} {...revealCard(20, 0.3 + index * 0.08)}>
              <LiveAppCard app={app} />
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
