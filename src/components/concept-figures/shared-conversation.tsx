import { ChevronDown, ChevronUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar, Peer, signal } from "@/components/concept-figures/primitives";

function Author({ accent = false }: { accent?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className="size-7 shrink-0">
      <Avatar x={14} y={14} r={13} accent={accent} />
    </svg>
  );
}

function Thread({ forum = false }: { forum?: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border-[1.5px] border-[var(--frame)] bg-[var(--face)]">
      <div className="relative flex items-center justify-center border-b border-[var(--edge)] py-1.5 font-display text-sm font-semibold">
        <svg
          aria-hidden="true"
          className="absolute start-3 w-6"
          viewBox="0 0 24 6"
          fill="var(--line)"
        >
          <circle cx="3" cy="3" r="2" />
          <circle cx="12" cy="3" r="2" />
          <circle cx="21" cy="3" r="2" />
        </svg>
        {forum ? "Bitsocial Forum" : "Seedit"}
      </div>
      <div className="flex flex-1 items-stretch">
        {forum ? (
          <div
            aria-hidden="true"
            className="w-12 shrink-0 border-e border-[var(--edge)] bg-[var(--tint)] px-2 pt-5"
          >
            <svg viewBox="0 0 32 68" stroke="var(--line)" strokeLinecap="round" strokeWidth="2.5">
              <path d="M4 3h23M4 35h15M4 51h20M4 65h12" />
              <path d="M4 19h23" stroke={signal} strokeWidth="4" />
            </svg>
          </div>
        ) : (
          <div aria-hidden="true" className="flex flex-col items-center gap-1 ps-4 pt-5">
            <ChevronUp className="size-5 text-[var(--signal)]" />
            <span className="size-1.5 rounded-full bg-[var(--signal)]" />
            <ChevronDown className="size-5 text-muted-foreground" />
          </div>
        )}
        <div className="flex flex-1 flex-col justify-center gap-3 p-3 pe-4 text-start sm:py-4">
          <div className="flex items-center gap-2.5">
            <Author accent />
            <div>
              <div className="text-xs text-muted-foreground">
                <bdi>askseedit.bso</bdi>
              </div>
              <p className="font-display text-base font-semibold leading-snug">
                {t("features.conversation.post")}
              </p>
            </div>
          </div>
          <div className={forum ? "border-t border-[var(--edge)] pt-3" : "relative ps-7"}>
            {!forum && (
              <span
                aria-hidden="true"
                className="absolute -top-3 start-3.5 h-[calc(50%+0.75rem)] w-3.5 rounded-es-lg border-b border-s border-[var(--frame)]"
              />
            )}
            <div className="flex items-center gap-2.5">
              <Author />
              <p className="text-sm">{t("features.conversation.reply")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A shortened exchange from the same AskSeedit thread in both clients. */
export default function SharedConversation() {
  const { t } = useTranslation();
  return (
    <figure className="concept-figure mx-auto mt-8 max-w-sm sm:max-w-3xl">
      <div className="grid [overflow-wrap:anywhere] sm:grid-cols-[1fr_auto_1fr]">
        <Thread />
        <svg
          aria-hidden="true"
          className="size-9 place-self-center rotate-90 sm:size-14 sm:rotate-0 md:size-20"
          viewBox="0 0 64 64"
        >
          <path d="M0 32H64" stroke={signal} strokeWidth="1.5" />
          <Peer x={32} y={32} />
        </svg>
        <Thread forum />
      </div>
      <figcaption className="mt-4 text-center font-display text-base font-semibold text-balance md:text-lg">
        {t("features.conversation.caption")}
      </figcaption>
    </figure>
  );
}
