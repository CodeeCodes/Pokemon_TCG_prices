import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchCard } from "../api";
import CardImage from "../components/card_image";
import Counter from "../components/counter";
import useTitle from "../components/use_title";
import { finishes, usd, eur } from "../prices";

const orDash = (format, amount) => (amount ? format(amount) : "-");

export default function CardDetail() {
  const { id } = useParams();
  const [card, setCard] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useTitle(card?.name);

  useEffect(() => {
    let cancelled = false;
    setCard(null);
    setError(null);
    fetchCard(id)
      .then((result) => !cancelled && setCard(result))
      .catch((e) => {
        if (cancelled) return;
        console.error(e);
        setError(e.response?.status === 404 ? "missing" : "down");
      });
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  if (error) {
    return (
      <main className="page">
        <div className="notice" role="alert">
          {error === "missing" ? (
            <>
              <p>There is no card with the ID "{id}".</p>
              <Link className="button" to="/">
                Search cards
              </Link>
            </>
          ) : (
            <>
              <p>The card database isn't responding right now.</p>
              <button className="button" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </button>
            </>
          )}
        </div>
      </main>
    );
  }
  if (!card) {
    return (
      <main className="page">
        <p role="status">Loading card...</p>
      </main>
    );
  }

  const us = finishes(card);
  const eu = card.cardmarket?.prices;
  const facts = [
    ["Set", <Link to={`/?set=${card.set.id}`}>{card.set.name}</Link>],
    ["Number", `${card.number} of ${card.set.printedTotal}`],
    ["Released", card.set.releaseDate.replace(/\//g, "-")],
    ["Rarity", card.rarity],
    ["Type", card.types?.join(", ")],
    ["HP", card.hp],
    ["Artist", card.artist],
  ].filter(([, value]) => value);

  return (
    <main className="page detail">
      <div className="detail_image">
        <CardImage card={card} large />
      </div>
      <div>
        <h1>{card.name}</h1>
        <Counter card={card} />

        <h2>US prices</h2>
        {us.length ? (
          <>
            <table>
              <thead>
                <tr>
                  <th>Finish</th>
                  <th>Market</th>
                  <th>Low</th>
                  <th>High</th>
                </tr>
              </thead>
              <tbody>
                {us.map((finish) => (
                  <tr key={finish.key}>
                    <td>{finish.label}</td>
                    <td className="strong">{orDash(usd, finish.market)}</td>
                    <td>{orDash(usd, finish.low)}</td>
                    <td>{orDash(usd, finish.high)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="source">
              From <a href={card.tcgplayer.url}>TCGplayer</a>, updated{" "}
              {card.tcgplayer.updatedAt.replace(/\//g, "-")}
            </p>
          </>
        ) : (
          <p>No US prices for this card yet.</p>
        )}

        <h2>Europe prices</h2>
        {eu ? (
          <>
            <table>
              <thead>
                <tr>
                  <th>Trend</th>
                  <th>Average sold</th>
                  <th>30-day average</th>
                  <th>Low</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="strong">{orDash(eur, eu.trendPrice)}</td>
                  <td>{orDash(eur, eu.averageSellPrice)}</td>
                  <td>{orDash(eur, eu.avg30)}</td>
                  <td>{orDash(eur, eu.lowPrice)}</td>
                </tr>
              </tbody>
            </table>
            <p className="source">
              From <a href={card.cardmarket.url}>Cardmarket</a>, updated{" "}
              {card.cardmarket.updatedAt.replace(/\//g, "-")}
            </p>
          </>
        ) : (
          <p>No European prices for this card yet.</p>
        )}

        <h2>About this card</h2>
        <dl className="facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  );
}
