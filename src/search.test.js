import { joinSets, searchCards } from "./search";

const sets = [
  { id: "old", name: "Old", releaseDate: "1999/01/09" },
  { id: "new", name: "New", releaseDate: "2026/01/01" },
];
const us = (market) => ({ prices: { normal: { market } } });
const { cards } = joinSets(sets, [
  { id: "1", name: "Farfetch'd", set: "old", types: ["Colorless"], tcgplayer: us(5) },
  { id: "2", name: "Flab\u00e9b\u00e9", set: "new", types: ["Fairy"], tcgplayer: us(20) },
  { id: "3", name: "Dark Charizard", set: "old", types: ["Fire"] },
  { id: "4", name: "Lost", set: "unknown" },
]);
const ids = (filters) =>
  searchCards(cards, { name: "", set: "", type: "", sort: "us-high", ...filters }).map(
    (card) => card.id
  );

test("names match without accents, punctuation or word order", () => {
  expect(ids({ name: "farfetchd" })).toEqual(["1"]);
  expect(ids({ name: "flabebe" })).toEqual(["2"]);
  expect(ids({ name: "charizard dark" })).toEqual(["3"]);
});

test("filters by set and type", () => {
  expect(ids({ set: "old", type: "Fire" })).toEqual(["3"]);
});

test("sorts both ways, with unpriced cards last", () => {
  expect(ids({ sort: "us-high" })).toEqual(["2", "1", "3"]);
  expect(ids({ sort: "us-low" })).toEqual(["1", "2", "3"]);
  expect(ids({ sort: "newest" })[0]).toBe("2");
});
