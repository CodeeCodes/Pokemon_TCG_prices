import React from "react";
import { useCollection } from "../collection";

export default function Counter({ card }) {
  const { count, setCount } = useCollection();
  const owned = count(card.id);

  if (!owned) {
    return (
      <button
        className="button"
        onClick={() => setCount(card, 1)}
        aria-label={`Add ${card.name} to my collection`}
      >
        Add to collection
      </button>
    );
  }
  return (
    <div className="counter" role="group" aria-label={`${card.name} owned`}>
      <button
        onClick={() => setCount(card, owned - 1)}
        aria-label={`Remove one ${card.name}`}
      >
        −
      </button>
      <span aria-live="polite">{owned} owned</span>
      <button
        onClick={() => setCount(card, owned + 1)}
        aria-label={`Add one ${card.name}`}
      >
        +
      </button>
    </div>
  );
}
