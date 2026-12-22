import React, { useState } from "react";

export default function CardImage({ card, large = false }) {
  const [failed, setFailed] = useState(false);
  const src = large ? card.images?.large : card.images?.small;

  if (failed || !src) {
    return <div className="card_image card_image-missing">{card.name}</div>;
  }
  return (
    <img
      className="card_image"
      src={src}
      alt={card.name}
      loading={large ? "eager" : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}
