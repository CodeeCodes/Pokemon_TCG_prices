import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchSets } from "../api";
import Results from "../components/results";
import useTitle from "../components/use_title";

const TYPING_DELAY_MS = 400;
const DEFAULT_SORT = "-cardmarket.prices.trendPrice";
const SORTS = [
  [DEFAULT_SORT, "Europe price, high to low"],
  ["cardmarket.prices.trendPrice", "Europe price, low to high"],
  ["-set.releaseDate", "Newest first"],
  ["set.releaseDate", "Oldest first"],
  ["name", "Name, A to Z"],
];
const TYPES = [
  "Colorless", "Darkness", "Dragon", "Fairy", "Fighting", "Fire",
  "Grass", "Lightning", "Metal", "Psychic", "Water",
];

export default function Browse() {
  // The filters live in the address, so searches can be shared and bookmarked
  const [params, setParams] = useSearchParams();
  const name = params.get("name") || "";
  const set = params.get("set") || "";
  const type = params.get("type") || "";
  const sort = params.get("sort") || DEFAULT_SORT;

  const [text, setText] = useState(name);
  const [sets, setSets] = useState([]);
  const setName = sets.find((s) => s.id === set)?.name;
  useTitle(name || setName);

  useEffect(() => {
    let cancelled = false;
    // Without the list the page still works, only the set menu stays short
    fetchSets()
      .then((result) => !cancelled && setSets(result))
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, []);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  // Follow the address when it changes by itself (back button, logo link)
  useEffect(() => setText(name), [name]);

  useEffect(() => {
    if (text.trim() === name) return;
    const timer = setTimeout(() => update("name", text.trim()), TYPING_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const filtered = name || set || type;

  return (
    <>
      <div className="hero">
        <div className="hero_text">
          <h1>What's your card worth?</h1>
          <label htmlFor="card-name">Card name</label>
          <input
            id="card-name"
            type="search"
            placeholder="Charizard, Pikachu, Mewtwo..."
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <div className="hero_photo" />
      </div>
      <main className="page">
        <div className="filters">
          <label>
            Set
            <select value={set} onChange={(e) => update("set", e.target.value)}>
              <option value="">All sets</option>
              {set && !setName && <option value={set}>{set}</option>}
              {sets.map((s) => (
                <option value={s.id} key={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Type
            <select value={type} onChange={(e) => update("type", e.target.value)}>
              <option value="">All types</option>
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Sort by
            <select value={sort} onChange={(e) => update("sort", e.target.value)}>
              {SORTS.map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {filtered && (
            <button
              className="button button-quiet"
              onClick={() => {
                setText("");
                setParams({}, { replace: true });
              }}
            >
              Clear
            </button>
          )}
        </div>
        <Results
          key={[name, set, type, sort].join("|")}
          name={name}
          set={set}
          type={type}
          sort={sort}
        />
      </main>
    </>
  );
}
