import { useTranslation } from "react-i18next";
import ConceptFigure from "@/components/concept-figure";
import { Community, PowerSwitch } from "@/components/concept-figures/primitives";

const NETWORKS = [
  { id: "fediverse", name: "Fediverse" },
  { id: "bluesky", name: "Bluesky" },
  { id: "nostr", name: "Nostr" },
  { id: "farcaster", name: "Farcaster" },
  { id: "bitsocial", name: "Bitsocial" },
] as const;

function KeySymbol({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="concept-figure h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** Who can turn a community off on each network, drawn the same way for all five. */
export default function NetworkComparison() {
  const { t } = useTranslation();

  return (
    <div>
      <div className="mx-auto mb-5 flex w-fit flex-col gap-x-6 gap-y-2 text-sm text-muted-foreground sm:flex-row">
        <p className="flex items-center gap-2">
          <KeySymbol>
            <PowerSwitch x={12} y={12} r={11} />
          </KeySymbol>
          {t("sanctuary.networks.legend")}
        </p>
        <p className="flex items-center gap-2">
          <KeySymbol>
            <Community x={12} y={12} r={11} />
          </KeySymbol>
          {t("sanctuary.networks.community")}
        </p>
      </div>
      <ul className="glass-card grid overflow-hidden lg:grid-cols-5 lg:grid-rows-[repeat(4,auto)]">
        {NETWORKS.map(({ id, name }) => {
          const own = id === "bitsocial";
          return (
            <li
              key={id}
              data-network={id}
              className={`grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] grid-rows-[auto_1fr] items-start gap-x-4 gap-y-2 border-t border-[var(--glass-border-subtle)] p-4 first:border-t-0 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-x-8 sm:px-8 sm:py-6 lg:row-span-4 lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-y-4 lg:border-s lg:border-t-0 lg:p-5 lg:first:border-s-0 xl:p-6 ${
                own ? "bg-foreground/[0.04]" : ""
              }`}
            >
              <ConceptFigure
                id={`network-${id}`}
                label={t(`sanctuary.networks.${id}.alt`)}
                variant="plain"
                className="row-span-2 self-center lg:row-span-1"
              />
              <h3 className="font-display text-base font-semibold text-foreground md:text-lg">
                {name}
              </h3>
              <dl className="grid gap-3 text-sm [overflow-wrap:anywhere] sm:grid-cols-2 sm:gap-x-6 lg:row-span-2 lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-y-4">
                {(["holder", "cost"] as const).map((fact) => (
                  <div key={fact}>
                    <dt className="text-xs text-muted-foreground">
                      {t(`sanctuary.networks.${fact}`)}
                    </dt>
                    <dd
                      className={`mt-0.5 font-medium leading-snug ${own ? "text-foreground" : "text-foreground/80"}`}
                    >
                      {t(`sanctuary.networks.${id}.${fact}`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
