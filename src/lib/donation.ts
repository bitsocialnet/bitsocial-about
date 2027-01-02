/**
 * The Safe that receives donations from the About page. It is deployed on Ethereum mainnet only, so
 * ETH sent to the same address on another network does not reach it.
 */
export const DONATION_SAFE_ADDRESS = "0x442A54b2AFEe1db441Df5aA825059d663c96AA6E";

export const DONATION_SAFE_URL = `https://app.safe.global/home?safe=eth:${DONATION_SAFE_ADDRESS}`;
