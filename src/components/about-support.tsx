import { useRef, useState } from "react";
import { Check, Copy, ExternalLink, Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cardInlineCtaClassName, highlightedCtaClassName } from "@/components/card-inline-cta";
import { aboutSectionTitleClassName } from "@/components/about-section-header";
import { DONATION_SAFE_ADDRESS, DONATION_SAFE_URL } from "@/lib/donation";
import { cn } from "@/lib/utils";

function DonationDetails() {
  const { t } = useTranslation();
  const addressRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const CopyIcon = copied ? Check : Copy;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(DONATION_SAFE_ADDRESS);
      setCopied(true);
    } catch {
      setCopied(false);
      // Clipboard access can be blocked; select the address so it can be copied by hand.
      if (addressRef.current) window.getSelection()?.selectAllChildren(addressRef.current);
    }
  }

  return (
    <>
      <p className="text-pretty font-semibold text-foreground">
        {t("about.support.donateNetwork")}
      </p>
      <code
        ref={addressRef}
        dir="ltr"
        className="max-w-full select-all rounded-2xl border border-border/60 bg-background/70 px-4 py-3 font-mono text-[0.9375rem] leading-normal text-foreground [overflow-wrap:anywhere]"
      >
        {DONATION_SAFE_ADDRESS}
      </code>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={copyAddress}
          className={cn(cardInlineCtaClassName, "gap-2 [html:not([data-js])_&]:hidden")}
        >
          <CopyIcon aria-hidden="true" className="h-4 w-4" />
          <span aria-live="polite">
            {t(copied ? "about.support.addressCopied" : "about.support.copyAddress")}
          </span>
        </button>
        <a
          href={DONATION_SAFE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(cardInlineCtaClassName, "gap-2")}
        >
          <ExternalLink aria-hidden="true" className="h-4 w-4" />
          {t("about.support.viewSafe")}
        </a>
      </div>
      <p className="text-pretty text-sm leading-normal text-muted-foreground">
        {t("about.support.donateSafe")}
      </p>
    </>
  );
}

export default function AboutSupport() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <section
      id="support"
      aria-labelledby="about-support-heading"
      className="scroll-mt-[99px] md:scroll-mt-[103px]"
    >
      <div className="glass-card flex flex-wrap items-center justify-between gap-x-12 gap-y-7 p-[clamp(1.5rem,1rem+2vw,3rem)]">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col items-start gap-3">
          <h2 id="about-support-heading" className={aboutSectionTitleClassName}>
            {t("about.support.title")}
          </h2>
          <p className="route-lede text-pretty text-muted-foreground">{t("about.support.body")}</p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="about-donation-details"
          onClick={() => setOpen((current) => !current)}
          className={cn(highlightedCtaClassName, "gap-2.5 px-7 [html:not([data-js])_&]:hidden")}
        >
          <Heart aria-hidden="true" className="h-4 w-4" />
          {t("about.support.donate")}
        </button>
        <div
          id="about-donation-details"
          // Without JavaScript the button cannot open this, so the address stays visible.
          className={cn(
            "flex basis-full flex-col items-start gap-4 border-t border-border/60 pt-7",
            !open && "[html[data-js]_&]:hidden",
          )}
        >
          <DonationDetails />
        </div>
      </div>
    </section>
  );
}
