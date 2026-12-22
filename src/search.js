import { usPrice, euPrice } from "./prices";

const usAmount = (card) => usPrice(card)?.amount || null;
const released = (card) => card.set.releaseDate;

// Compares by one value, and always puts cards without that value last
const by = (value, direction) => (a, b) => {
  const x = value(a);
  const y = value(b);
  if (x === null || y === null) return (x === null) - (y === null);
  return x < y ? -direction : x > y ? direction : 0;
};

// The live API can't sort by US price, so there the European one stands in
export const SORTS = {
  "us-high": {
    label: "US price, high to low",
    compare: by(usAmount, -1),
    api: "-cardmarket.prices.trendPrice",
  },
  "us-low": {
    label: "US price, low to high",
    compare: by(usAmount, 1),
    api: "cardmarket.prices.trendPrice",
  },
  "eu-high": {
    label: "Europe price, high to low",
    compare: by(euPrice, -1),
    api: "-cardmarket.prices.trendPrice",
  },
  "eu-low": {
    label: "Europe price, low to high",
    compare: by(euPrice, 1),
    api: "cardmarket.prices.trendPrice",
  },
  newest: {
    label: "Newest first",
    compare: by(released, -1),
    api: "-set.releaseDate",
  },
  oldest: {
    label: "Oldest first",
    compare: by(released, 1),
    api: "set.releaseDate",
  },
  name: {
    label: "Name, A to Z",
    compare: (a, b) => a.name.localeCompare(b.name),
    api: "name",
  },
};
export const DEFAULT_SORT = "us-high";

// "Flabebe" should find "Flab\u00e9b\u00e9", and "farfetchd" should find "Farfetch'd"
const simplify = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'\u2019.]/g, "")
    .toLowerCase()
    .trim();

// The saved cards only hold their set's ID, to keep the file small
export function joinSets(sets, cards) {
  const byId = new Map(sets.map((set) => [set.id, set]));
  return {
    sets,
    cards: cards
      .filter((card) => byId.has(card.set))
      .map((card) => ({
        ...card,
        set: byId.get(card.set),
        searchName: simplify(card.name),
      })),
  };
}

let last = {};
export function searchCards(cards, { name, set, type, sort }) {
  // Scrolling asks for the same search again, one page further
  const key = JSON.stringify([name, set, type, sort]);
  if (last.cards === cards && last.key === key) return last.found;

  const words = simplify(name).split(/\s+/).filter(Boolean);
  const found = cards
    .filter(
      (card) =>
        words.every((word) => card.searchName.includes(word)) &&
        (!set || card.set.id === set) &&
        (!type || card.types?.includes(type))
    )
    .sort((SORTS[sort] || SORTS[DEFAULT_SORT]).compare);
  last = { cards, key, found };
  return found;
}
