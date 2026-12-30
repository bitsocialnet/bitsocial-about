import { useTranslation } from "react-i18next";
import { getAppScreenshots } from "@/lib/app-screenshots";
import { cn } from "@/lib/utils";

interface AppScreenshotsProps {
  slug: string;
}

/** A row of screenshots of one height that scrolls sideways. Each opens at full size. */
export default function AppScreenshots({ slug }: AppScreenshotsProps) {
  const { t } = useTranslation();
  const screenshots = getAppScreenshots(slug);

  if (screenshots.length === 0) return null;

  return (
    <section aria-labelledby="project-screenshots">
      <h2 id="project-screenshots" className="sr-only">
        {t("apps.screenshots")}
      </h2>
      <ul className="app-screenshots -mx-4 flex snap-x snap-proximity gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pt-1.5 pb-5 [scrollbar-width:thin]">
        {screenshots.map((screenshot, index) => (
          <li key={screenshot.src} className="max-w-full flex-none snap-start">
            <a
              className="focus-ring-app block rounded-2xl"
              href={screenshot.src}
              target="_blank"
              rel="noreferrer"
            >
              <img
                className={cn(
                  "w-auto max-w-full rounded-2xl border border-[var(--glass-border-subtle)] object-cover object-top shadow-md",
                  screenshots.length === 1
                    ? "h-auto max-h-[34rem]"
                    : "h-[clamp(12.5rem,44vw,19.5rem)]",
                )}
                src={screenshot.src}
                width={screenshot.width}
                height={screenshot.height}
                alt={screenshot.alt}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
