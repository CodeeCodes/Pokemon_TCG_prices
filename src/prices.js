const FINISHES = [
  ["normal", "Normal"],
  ["holofoil", "Holofoil"],
  ["unlimited", "Unlimited"],
  ["unlimitedHolofoil", "Unlimited holofoil"],
  ["reverseHolofoil", "Reverse holofoil"],
  ["1stEdition", "1st edition"],
  ["1stEditionHolofoil", "1st edition holofoil"],
];

const money = (currency) => (amount) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
export const usd = money("USD");
export const eur = money("EUR");

// Every finish the card is sold in, most ordinary first
export function finishes(card) {
  const prices = card.tcgplayer?.prices || {};
  const known = FINISHES.filter(([key]) => prices[key]);
  const other = Object.keys(prices)
    .filter((key) => prices[key] && !FINISHES.some(([k]) => k === key))
    .map((key) => [key, key]);
  return [...known, ...other].map(([key, label]) => ({
    key,
    label,
    ...prices[key],
  }));
}

// US market price of the most ordinary finish that has one
export function usPrice(card) {
  const finish = finishes(card).find((f) => f.market);
  return finish ? { amount: finish.market, label: finish.label } : null;
}

export function euPrice(card) {
  return card.cardmarket?.prices?.trendPrice || null;
}
