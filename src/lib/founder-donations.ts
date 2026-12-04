import founderDonationsData from "@/data/founder-donations.json";

export const FOUNDER_WALLET_URL = `https://etherscan.io/address/${founderDonationsData.wallet}`;
export const FOUNDER_ACCOUNTING_URL = "https://github.com/plebbit/accounting";
// Esteban in the Telegram group on 2022-08-09: "all the funding so far has been a donation from me".
export const FOUNDER_DONATION_QUOTE_URL = "https://t.me/bitsocialnet/268443";

export type FounderDonationNetwork = "ethereum" | "avalanche";
/** `wallet`: sent from estebanabaroa.eth. `exchange`: withdrawn from an exchange to the recipient. */
export type FounderDonationSource = "wallet" | "exchange";

export interface FounderDonation {
  date: string;
  network: FounderDonationNetwork;
  asset: string;
  amount: number;
  usd: number;
  hash: string;
  from: FounderDonationSource;
}

type FounderDonationRow = [string, string, string, number, number, string, string];

const EXPLORER_TX_URL: Record<FounderDonationNetwork, string> = {
  ethereum: "https://etherscan.io/tx/",
  avalanche: "https://snowtrace.io/tx/",
};

export function getPaymentExplorerUrl(payment: FounderDonation) {
  return `${EXPLORER_TX_URL[payment.network]}${payment.hash}`;
}

function buildFounderDonations() {
  // Newest first, the order the payment list shows.
  const payments = (founderDonationsData.payments as FounderDonationRow[])
    .map(([date, network, asset, amount, usd, hash, from]) => ({
      date,
      network: network as FounderDonationNetwork,
      asset,
      amount,
      usd,
      hash,
      from: from as FounderDonationSource,
    }))
    .reverse();
  const totalUsd = payments.reduce((sum, payment) => sum + payment.usd, 0);

  return {
    payments,
    // The copy says "more than $650,000": round down so it stays true.
    roundedTotalUsd: Math.floor(totalUsd / 10_000) * 10_000,
  };
}

export const founderDonations = buildFounderDonations();
