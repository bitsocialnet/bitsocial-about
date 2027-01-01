import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { type AppStatus, getAppStatusLabel } from "@/lib/apps-data";
import { cn } from "@/lib/utils";

interface AppStatusBadgeProps {
  status: AppStatus;
  href?: string;
  /** In lists, most projects are ready to use, so only the ones that are not get a badge. */
  onlyExceptions?: boolean;
}

const statusClassNames: Record<AppStatus, string> = {
  ready: "border-emerald-500/30 text-emerald-700 dark:border-emerald-400/35 dark:text-emerald-200",
  experimental: "border-amber-500/25 text-amber-700 dark:border-amber-400/35 dark:text-amber-200",
  development: "border-blue-500/25 text-blue-700 dark:border-blue-400/35 dark:text-blue-200",
  idea: "border-violet-500/25 text-violet-700 dark:border-violet-400/35 dark:text-violet-200",
};

// The pseudo-element widens the tap area without growing the small pill beside the title.
const interactiveClassName =
  "relative transition-colors duration-300 hover:border-current after:absolute after:-inset-x-1 after:-inset-y-3 after:content-['']";

export default function AppStatusBadge({
  status,
  href,
  onlyExceptions = false,
}: AppStatusBadgeProps) {
  const { t } = useTranslation();
  if (onlyExceptions && status === "ready") return null;

  const label = getAppStatusLabel(status, t);
  const className = cn(
    "max-w-full rounded-full border px-2.5 py-0.5 text-xs font-medium leading-4 [overflow-wrap:anywhere]",
    statusClassNames[status],
  );

  return href ? (
    <Link to={href} className={cn(className, interactiveClassName)}>
      {label}
    </Link>
  ) : (
    <span className={className}>{label}</span>
  );
}
