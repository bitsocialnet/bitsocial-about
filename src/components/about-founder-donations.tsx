import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { intlTextProps, useAboutFormatters } from "@/lib/about-format";
import {
  FOUNDER_ACCOUNTING_URL,
  FOUNDER_DONATION_QUOTE_URL,
  FOUNDER_WALLET_URL,
  founderDonations,
  getPaymentExplorerUrl,
} from "@/lib/founder-donations";
import { cn } from "@/lib/utils";

const textLinkClassName =
  "text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-muted-foreground";

function shortHash(hash: string) {
  return `${hash.slice(0, 6)}…${hash.slice(-4)}`;
}

function ExternalTextLink({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={textLinkClassName}>
      {children}
    </a>
  );
}

/** The founder card's donation total. */
export function FounderDonationLine() {
  const format = useAboutFormatters();

  return (
    <p className="text-pretty leading-relaxed text-muted-foreground" {...intlTextProps}>
      <Trans
        i18nKey="about.founder.donations.line"
        values={{ amount: format.usd(founderDonations.roundedTotalUsd) }}
        components={{ amount: <strong className="font-semibold text-foreground" /> }}
      />
    </p>
  );
}

/** Every counted payment, collapsed by default. */
export function FounderDonationPayments({ className }: { className?: string }) {
  const { t } = useTranslation();
  const format = useAboutFormatters();
  const { payments } = founderDonations;

  return (
    <details className={cn("group", className)}>
      <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded text-sm text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
        />
        <span {...intlTextProps}>
          {t("about.founder.donations.showAll", { paymentCount: format.number(payments.length) })}
        </span>
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          <Trans
            i18nKey="about.founder.donations.method"
            components={{
              walletLink: <ExternalTextLink href={FOUNDER_WALLET_URL} />,
              accountingLink: <ExternalTextLink href={FOUNDER_ACCOUNTING_URL} />,
              quoteLink: <ExternalTextLink href={FOUNDER_DONATION_QUOTE_URL} />,
            }}
          />
        </p>
        <div className="max-h-[24rem] overflow-auto rounded-xl border border-border">
          <table className="w-full min-w-[30rem] border-collapse text-start text-sm">
            <caption className="sr-only">{t("about.founder.donations.tableCaption")}</caption>
            <thead className="sticky top-0 bg-background/95 backdrop-blur-[10px]">
              <tr className="whitespace-nowrap font-display text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                <th scope="col" className="px-3 py-2.5 text-start font-medium">
                  {t("about.founder.donations.columns.date")}
                </th>
                <th scope="col" className="px-3 py-2.5 text-start font-medium">
                  {t("about.founder.donations.columns.sent")}
                </th>
                <th scope="col" className="px-3 py-2.5 text-end font-medium">
                  {t("about.founder.donations.columns.value")}
                </th>
                <th scope="col" className="px-3 py-2.5 text-start font-medium">
                  {t("about.founder.donations.columns.from")}
                </th>
                <th scope="col" className="px-3 py-2.5 text-start font-medium">
                  {t("about.founder.donations.columns.transaction")}
                </th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {payments.map((payment) => (
                <tr key={payment.hash} className="border-t border-border">
                  <td
                    className="whitespace-nowrap px-3 py-2 text-muted-foreground"
                    {...intlTextProps}
                  >
                    {format.day(payment.date)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-foreground" {...intlTextProps}>
                    {format.decimal(payment.amount)} {payment.asset}
                  </td>
                  <td
                    className="whitespace-nowrap px-3 py-2 text-end text-foreground"
                    {...intlTextProps}
                  >
                    {format.usd(payment.usd)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {t(`about.founder.donations.sources.${payment.from}`)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <a
                      href={getPaymentExplorerUrl(payment)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${textLinkClassName} font-mono text-[0.8125rem]`}
                    >
                      {shortHash(payment.hash)}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}
