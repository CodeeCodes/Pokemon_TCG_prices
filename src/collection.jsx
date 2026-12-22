import React, { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "pokemon-collection";
const CollectionContext = createContext(null);

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Only what the app shows, so hundreds of cards fit in the browser's storage
const slim = ({ id, name, number, rarity, images, set, tcgplayer, cardmarket }) => ({
  id,
  name,
  number,
  rarity,
  images,
  set: { id: set.id, name: set.name },
  tcgplayer: tcgplayer && { prices: tcgplayer.prices },
  cardmarket: cardmarket && {
    prices: { trendPrice: cardmarket.prices?.trendPrice },
  },
});

export function CollectionProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Could not save the collection", error);
    }
  }, [items]);

  const count = (id) => items.find((item) => item.card.id === id)?.count || 0;

  const setCount = (card, next) =>
    setItems((current) => {
      if (next <= 0) return current.filter((item) => item.card.id !== card.id);
      if (current.some((item) => item.card.id === card.id)) {
        return current.map((item) =>
          item.card.id === card.id ? { ...item, count: next } : item
        );
      }
      return [...current, { card: slim(card), count: next }];
    });

  const updateCards = (cards) =>
    setItems((current) =>
      current.map((item) => {
        const fresh = cards.find((card) => card.id === item.card.id);
        return fresh ? { ...item, card: slim(fresh) } : item;
      })
    );

  return (
    <CollectionContext.Provider value={{ items, count, setCount, updateCards }}>
      {children}
    </CollectionContext.Provider>
  );
}

export const useCollection = () => useContext(CollectionContext);
