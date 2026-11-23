// Site-wide settings. Edit here — the website and app read from this file.

/** Put your real Play Store link here once the Android app is published. */
export const PLAY_STORE_URL = "#download";

/** Coin packs shown in the Pricing section (prices in BDT). Example values — change freely. */
export const COIN_PACKS = [
  { id: "starter", coins: 100, price: 99, bonus: 0 },
  { id: "popular", coins: 550, price: 499, bonus: 50, popular: true },
  { id: "value", coins: 1200, price: 999, bonus: 200 },
  { id: "mega", coins: 3000, price: 2399, bonus: 600 },
] as const;

/** Monthly VIP plan (BDT). */
export const VIP_PRICE = 299;
