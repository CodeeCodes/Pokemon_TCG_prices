import React, { useState, useEffect, useCallback } from "react";
import { fetchCards } from "../api";
import Card from "./card";
import useInfiniteScroll from "./infinite_scroll";

// Give this a new key for each new search, so it starts again from page 1
export default function Results({ name, set, type, sort }) {
  const [cards, setCards] = useState([]);
  const [total, setTotal] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    fetchCards({ page, name, set, type, sort })
      .then((result) => {
        if (cancelled) return;
        // Cards with equal sort values can show up on two pages
        setCards((current) => {
          const seen = new Set(current.map((card) => card.id));
          return [...current, ...result.cards.filter((c) => !seen.has(c.id))];
        });
        setTotal(result.totalCount);
        setHasMore(result.hasMore);
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        console.error(error);
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [page, attempt, name, set, type, sort]);

  const loadNextPage = useCallback(() => {
    setStatus("loading");
    setPage((current) => current + 1);
  }, []);
  const endRef = useInfiniteScroll(loadNextPage, status === "ready" && hasMore);

  return (
    <section aria-label="Cards" aria-busy={status === "loading"}>
      <p className="results_count" role="status">
        {total === null
          ? status === "loading" && "Finding cards..."
          : total === 0
          ? "No cards match. Try a shorter name or fewer filters."
          : `${total.toLocaleString("en-US")} ${total === 1 ? "card" : "cards"}`}
      </p>
      <div className="card_grid">
        {cards.map((card) => (
          <Card card={card} key={card.id} />
        ))}
        {status === "loading" &&
          Array.from({ length: cards.length ? 6 : 12 }, (_, i) => (
            <div className="card_skeleton" key={`skeleton-${i}`} />
          ))}
      </div>
      <div ref={endRef} />
      {status === "error" && (
        <div className="notice" role="alert">
          <p>The card database isn't responding right now.</p>
          <button className="button" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
