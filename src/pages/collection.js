import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchCardsByIds } from "../api";
import { useCollection } from "../collection";
import Card from "../components/card";
import useTitle from "../components/use_title";
import { usPrice, usd } from "../prices";

export default function Collection() {
  useTitle("My collection");
  const { items, updateCards } = useCollection();
  const [stale, setStale] = useState(false);

  // Saved prices show straight away, then get replaced by current ones
  useEffect(() => {
    if (!items.length) return;
    let cancelled = false;
    fetchCardsByIds(items.map((item) => item.card.id))
      .then((cards) => !cancelled && updateCards(cards))
      .catch((error) => {
        console.error(error);
        if (!cancelled) setStale(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!items.length) {
    return (
      <main className="page">
        <h1>My collection</h1>
        <p>
          Add the cards you own and see what they're worth together. Your
          collection is saved in this browser.
        </p>
        <Link className="button" to="/">
          Find cards to add
        </Link>
      </main>
    );
  }

  const value = ({ card, count }) => (usPrice(card)?.amount || 0) * count;
  const sorted = [...items].sort((a, b) => value(b) - value(a));
  const total = items.reduce((sum, item) => sum + value(item), 0);
  const unpriced = items.filter((item) => !usPrice(item.card)).length;

  return (
    <main className="page">
      <h1>My collection</h1>
      <p className="total">{usd(total)}</p>
      <p className="source">
        US market price, counting each card as its most common finish.
        {unpriced > 0 &&
          ` ${unpriced} ${unpriced === 1 ? "card has" : "cards have"} no US price and ${
            unpriced === 1 ? "isn't" : "aren't"
          } included.`}{" "}
        Saved in this browser only.
      </p>
      {stale && (
        <p role="alert">Couldn't refresh prices. These are the last saved ones.</p>
      )}
      <div className="card_grid">
        {sorted.map(({ card }) => (
          <Card card={card} key={card.id} />
        ))}
      </div>
    </main>
  );
}
