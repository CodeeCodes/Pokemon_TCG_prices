import React from "react";
import { Link } from "react-router-dom";
import CardImage from "./card_image";
import Counter from "./counter";
import { usPrice, euPrice, usd, eur } from "../prices";

export default function Card({ card }) {
  const us = usPrice(card);
  const eu = euPrice(card);

  return (
    <article className="card">
      <Link className="card_link" to={`/cards/${card.id}`}>
        <CardImage card={card} />
        <h3 className="card_name">{card.name}</h3>
      </Link>
      <p className="card_detail">
        {card.set.name} · {card.number}
        <br />
        {card.rarity || "No rarity listed"}
      </p>
      <dl className="card_prices">
        <div>
          <dt>US</dt>
          <dd>{us ? usd(us.amount) : "No price"}</dd>
        </div>
        <div>
          <dt>Europe</dt>
          <dd>{eu ? eur(eu) : "No price"}</dd>
        </div>
      </dl>
      <Counter card={card} />
    </article>
  );
}
