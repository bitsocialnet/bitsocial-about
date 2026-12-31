import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { BadgeCheck, LayoutGrid, Lightbulb, Shield, Wrench } from "lucide-react";
import type { AppCategorySlug, CategoryData } from "@/lib/apps-data";
import { cn } from "@/lib/utils";

interface CategoryFilterProps {
  categories: Array<CategoryData & { count: number }>;
  activeCategory: AppCategorySlug | null;
  allDescription: string;
  allLabel: string;
  directoryLabel: string;
  getCategoryHref?: (category: AppCategorySlug | null) => string;
  /** Skip the section header (used when the parent supplies its own label, e.g. a mobile disclosure). */
  hideHeader?: boolean;
  /** When true and no category is currently active, individual category buttons render as disabled (the cap would be exceeded). */
  isAtFilterCap?: boolean;
  onCategoryChange?: (category: AppCategorySlug | null) => void;
  totalCount: number;
}

const categoryIconMap = {
  "layout-grid": LayoutGrid,
  "badge-check": BadgeCheck,
  lightbulb: Lightbulb,
  shield: Shield,
  wrench: Wrench,
} as const;

export default function CategoryFilter({
  categories,
  activeCategory,
  onCategoryChange,
  allLabel,
  allDescription,
  directoryLabel,
  getCategoryHref,
  hideHeader = false,
  isAtFilterCap = false,
  totalCount,
}: CategoryFilterProps) {
  return (
    // Keep the sidebar scrollable under the topbar on short screens, including space for the active card's glow.
    <aside className="h-fit lg:sticky lg:top-[6.5rem] lg:-m-2 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto lg:p-2 lg:[scrollbar-width:thin]">
      {hideHeader ? null : (
        <div className="mb-3 px-1 pt-1">
          <h2 className="font-display text-base font-semibold text-foreground/95">
            {directoryLabel}
          </h2>
        </div>
      )}

      <div className="space-y-0.5">
        {/* "All Projects" only clears the category; never blocked by the cap. */}
        <CategoryButton
          active={activeCategory === null}
          count={totalCount}
          description={allDescription}
          href={getCategoryHref ? getCategoryHref(null) : undefined}
          icon={<LayoutGrid className="h-4 w-4" aria-hidden="true" />}
          label={allLabel}
          onClick={onCategoryChange ? () => onCategoryChange(null) : undefined}
        />

        {categories.map((category) => {
          const Icon = categoryIconMap[category.icon];
          const isActive = activeCategory === category.slug;

          return (
            <CategoryButton
              key={category.slug}
              active={isActive}
              count={category.count}
              description={category.description}
              disabled={!isActive && isAtFilterCap && !activeCategory}
              href={getCategoryHref ? getCategoryHref(category.slug) : undefined}
              icon={<Icon className="h-4 w-4" aria-hidden="true" />}
              label={category.label}
              onClick={onCategoryChange ? () => onCategoryChange(category.slug) : undefined}
            />
          );
        })}
      </div>
    </aside>
  );
}

function CategoryButton({
  active,
  count,
  description,
  disabled = false,
  href,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  count: number;
  description: string;
  disabled?: boolean;
  href?: string;
  icon: ReactNode;
  label: string;
  onClick?: () => void;
}) {
  const { t } = useTranslation();
  const className = cn(
    "category-filter-button group block w-full rounded-2xl border px-4 py-2.5 text-start transition-[background-color,border-color,color] duration-500 ease-in-out motion-reduce:transition-none",
    active
      ? "border-blue-core/30 bg-blue-core/[0.12] text-foreground dark:border-blue-core/55 dark:bg-blue-core/[0.18]"
      : "border-transparent text-foreground/90",
    // The tint appears at once under the pointer and fades out after it leaves, so sweeping the
    // list feels immediate. Same timing and tint as the Bitsocial Forum sidebar.
    !active &&
      !disabled &&
      "hover:border-blue-glow/30 hover:bg-blue-core/[0.08] hover:text-foreground hover:transition-none dark:hover:bg-blue-core/[0.16]",
    disabled && "cursor-not-allowed opacity-40",
  );
  // Only the selected row spells out its description, so the whole menu fits on one screen.
  const content = (
    <>
      <span className="flex items-center gap-2.5">
        <span className={cn("shrink-0", active ? "text-blue-glow" : "text-muted-foreground")}>
          {icon}
        </span>
        <span className="min-w-0 flex-1 font-display text-base font-medium leading-6">{label}</span>
        <span className="text-sm tabular-nums text-muted-foreground">{count}</span>
      </span>
      {active ? (
        <span className="mt-1 block ps-[1.625rem] text-xs leading-5 text-foreground/75">
          {description}
        </span>
      ) : null}
    </>
  );
  const tooltip = active ? undefined : description;

  if (disabled) {
    return (
      <div
        className={className}
        aria-disabled="true"
        title={t("apps.filterLimitReached", { defaultValue: "Filter limit reached" })}
      >
        {content}
      </div>
    );
  }

  if (href) {
    return (
      <Link
        to={href}
        data-active={active ? "true" : undefined}
        className={className}
        title={tooltip}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-active={active ? "true" : undefined}
      className={className}
      title={tooltip}
    >
      {content}
    </button>
  );
}
