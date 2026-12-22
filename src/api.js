import axios from "axios";
import { joinSets, searchCards, SORTS } from "./search";

// Vite only exposes variables that start with VITE_.
// The key is optional: without one the API just has lower rate limits.
const apiKey = import.meta.env.VITE_POKEMON_API_KEY;

const api = axios.create({
  baseURL: "https://api.pokemontcg.io/v2",
  timeout: 15000,
  headers: apiKey ? { "X-Api-Key": apiKey } : {},
});

const RETRY_DELAYS_MS = [300, 600, 1000, 1500, 2000, 3000];
const cache = new Map();

// The API often fails at random with a 5xx and works on the next try.
// Browsers may report those as a network error, with no response at all.
async function getWithRetry(path, params) {
  for (let attempt = 0; ; attempt++) {
    try {
      return (await api.get(path, { params })).data;
    } catch (error) {
      const temporary = !error.response || error.response.status >= 500;
      if (!temporary || attempt >= RETRY_DELAYS_MS.length) throw error;
      const delay = RETRY_DELAYS_MS[attempt];
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

// Remembers answers until the page is reloaded, so going back is instant
function get(path, params = {}) {
  const key = path + JSON.stringify(params);
  if (!cache.has(key)) {
    const request = getWithRetry(path, params);
    request.catch(() => cache.delete(key));
    cache.set(key, request);
  }
  return cache.get(key);
}

// Quotes, backslashes and wildcards would break the API's query syntax
const clean = (text) => text.replace(/["\\*]/g, "").trim();

// The published site carries its own daily copy of all cards and prices (see
// scripts/build_data.js). Without that copy, everything comes from the live API.
let copy;
function loadCopy() {
  if (!copy) {
    const file = (name) =>
      axios
        .get(`${import.meta.env.BASE_URL}data/${name}.json`)
        .then(({ data }) => {
          if (!Array.isArray(data)) throw new Error(`No saved ${name}`);
          return data;
        });
    copy = Promise.all([file("sets"), file("cards")])
      .then(([sets, cards]) => joinSets(sets, cards))
      .catch(() => null);
  }
  return copy;
}

export async function fetchSets() {
  const saved = await loadCopy();
  if (saved) return saved.sets;
  return (await get("/sets", { orderBy: "-releaseDate" })).data;
}

export async function fetchCard(id) {
  const saved = await loadCopy();
  const card = saved?.cards.find((c) => c.id === id);
  // Not in the copy: it may be a brand new card
  return card || (await get(`/cards/${encodeURIComponent(id)}`)).data;
}

export async function fetchCards({
  page = 1,
  pageSize = 24,
  name = "",
  set = "",
  type = "",
  sort = "",
} = {}) {
  const saved = await loadCopy();
  if (saved) {
    const found = searchCards(saved.cards, { name, set, type, sort });
    return {
      cards: found.slice((page - 1) * pageSize, page * pageSize),
      totalCount: found.length,
      hasMore: page * pageSize < found.length,
    };
  }

  const filters = [];
  if (clean(name)) filters.push(`name:"*${clean(name)}*"`);
  if (clean(set)) filters.push(`set.id:"${clean(set)}"`);
  if (clean(type)) filters.push(`types:"${clean(type)}"`);

  const params = { page, pageSize, orderBy: SORTS[sort]?.api };
  if (filters.length) params.q = filters.join(" ");

  const { data, totalCount } = await get("/cards", params);
  return { cards: data, totalCount, hasMore: page * pageSize < totalCount };
}

export async function fetchCardsByIds(ids) {
  const saved = await loadCopy();
  if (saved) {
    const wanted = new Set(ids);
    return saved.cards.filter((card) => wanted.has(card.id));
  }
  const cards = [];
  for (let i = 0; i < ids.length; i += 50) {
    const q = ids
      .slice(i, i + 50)
      .map((id) => `id:"${clean(id)}"`)
      .join(" OR ");
    cards.push(...(await get("/cards", { q, pageSize: 50 })).data);
  }
  return cards;
}
