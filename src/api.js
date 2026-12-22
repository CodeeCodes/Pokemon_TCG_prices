import axios from "axios";

// Create React App only exposes variables that start with REACT_APP_.
// The key is optional: without one the API just has lower rate limits.
const apiKey = process.env.REACT_APP_POKEMON_API_KEY;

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

export async function fetchSets() {
  return (await get("/sets", { orderBy: "-releaseDate" })).data;
}

export async function fetchCard(id) {
  return (await get(`/cards/${encodeURIComponent(id)}`)).data;
}

export async function fetchCards({
  page = 1,
  pageSize = 24,
  name = "",
  set = "",
  type = "",
  sort = "",
} = {}) {
  const filters = [];
  if (clean(name)) filters.push(`name:"*${clean(name)}*"`);
  if (clean(set)) filters.push(`set.id:"${clean(set)}"`);
  if (clean(type)) filters.push(`types:"${clean(type)}"`);

  const params = { page, pageSize };
  if (filters.length) params.q = filters.join(" ");
  if (sort) params.orderBy = sort;

  const { data, totalCount } = await get("/cards", params);
  return { cards: data, totalCount, hasMore: page * pageSize < totalCount };
}

export async function fetchCardsByIds(ids) {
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
