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
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-6 lg:grid-cols-5 lg:gap-4">
        {NETWORKS.map(({ id, name }, index) => (
          <li
            key={id}
            data-network={id}
            className={`glass-card p-4 lg:col-span-1 lg:p-5 ${index < 3 ? "sm:col-span-2" : "sm:col-span-3"} ${
              id === "bitsocial"
                ? "col-span-2 border !border-blue-glow shadow-[0_0_28px_rgba(37,99,235,0.28)]"
                : ""
            }`}
          >
            <h3 className="mb-3 text-center font-display text-base font-semibold text-foreground md:text-lg">
              {name}
            </h3>
            <ConceptFigure
              id={`network-${id}`}
              label={t(`sanctuary.networks.${id}.alt`)}
              variant="plain"
              svgClassName="max-w-[15rem]"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
