// Saves a compact copy of every set, card and price to public/data, so the
// site doesn't depend on the card API, which often fails at random.
import { mkdir, writeFile } from "node:fs/promises";

const API = "https://api.pokemontcg.io/v2";
const OUT = new URL("../public/data/", import.meta.url);
const PAGE_SIZE = 250;
const PARALLEL = 5;
const MAX_ATTEMPTS = 40;
const key = process.env.POKEMON_API_KEY;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function get(path) {
  let problem;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let pause = Math.min(500 * attempt, 5000);
    try {
      const response = await fetch(API + path, {
        headers: key ? { "X-Api-Key": key } : {},
        signal: AbortSignal.timeout(45000),
      });
      if (response.ok) return await response.json();
      problem = `status ${response.status}`;
      if (response.status === 429) pause = 20000;
    } catch (error) {
      problem = error.cause?.message || error.message;
    }
    await wait(pause);
  }
  throw new Error(`${path} failed ${MAX_ATTEMPTS} times, last: ${problem}`);
}

const pick = (object, keys) =>
  object &&
  Object.fromEntries(keys.filter((k) => object[k]).map((k) => [k, object[k]]));

function compact(card) {
  const { tcgplayer, cardmarket } = card;
  return {
    ...pick(card, ["id", "name", "number", "rarity", "types", "hp", "artist"]),
    images: card.images,
    set: card.set.id,
    tcgplayer: tcgplayer?.prices && {
      ...pick(tcgplayer, ["url", "updatedAt"]),
      prices: Object.fromEntries(
        Object.entries(tcgplayer.prices).map(([finish, prices]) => [
          finish,
          pick(prices, ["market", "low", "high"]),
        ])
      ),
    },
    cardmarket: cardmarket?.prices && {
      ...pick(cardmarket, ["url", "updatedAt"]),
      prices: pick(cardmarket.prices, [
        "trendPrice",
        "averageSellPrice",
        "avg30",
        "lowPrice",
      ]),
    },
  };
}

const sets = (await get("/sets?orderBy=-releaseDate")).data.map((set) =>
  pick(set, ["id", "name", "series", "printedTotal", "total", "releaseDate", "images"])
);

const cards = new Map();
const loadPage = async (page) => {
  const result = await get(`/cards?orderBy=id&pageSize=${PAGE_SIZE}&page=${page}`);
  for (const card of result.data) cards.set(card.id, compact(card));
  console.log(`Page ${page}: ${cards.size} of ${result.totalCount} cards`);
  return result.totalCount;
};

const total = await loadPage(1);
const pages = Math.ceil(total / PAGE_SIZE);
let next = 2;
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    while (next <= pages) await loadPage(next++);
  })
);

// Better to keep yesterday's copy than to publish one with holes in it
if (cards.size < total * 0.99) {
  throw new Error(`Only got ${cards.size} of ${total} cards`);
}

await mkdir(OUT, { recursive: true });
await writeFile(new URL("sets.json", OUT), JSON.stringify(sets));
await writeFile(new URL("cards.json", OUT), JSON.stringify([...cards.values()]));
console.log(`Saved ${sets.length} sets and ${cards.size} of ${total} cards`);
