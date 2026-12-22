import { render, screen, act, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import App from "./App";
import { fetchCard, fetchCards, fetchCardsByIds, fetchSets } from "./api";

vi.mock("./api");

const makeCard = (id, name, market) => ({
  id,
  name,
  number: "4",
  images: { small: `${id}.png`, large: `${id}_big.png` },
  set: { id: "base1", name: "Base", printedTotal: 102, releaseDate: "1999/01/09" },
  ...(market && {
    tcgplayer: {
      url: "https://example.com",
      updatedAt: "2026/01/01",
      prices: { holofoil: { market, low: 1, high: 99 } },
    },
  }),
});
const pageOf = (cards, hasMore = false) => ({ cards, hasMore, totalCount: cards.length });

let reachEnd;
beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  vi.spyOn(console, "error").mockImplementation(() => {});
  window.scrollTo = vi.fn();
  fetchSets.mockResolvedValue([
    { id: "base1", name: "Base", series: "Original", releaseDate: "1999/01/09", total: 102 },
    { id: "sv1", name: "Scarlet", series: "Modern", releaseDate: "2023/03/31", total: 258 },
  ]);
  reachEnd = null;
  window.IntersectionObserver = class {
    constructor(callback) {
      reachEnd = () => callback([{ isIntersecting: true }]);
    }
    observe() {}
    disconnect() {
      reachEnd = null;
    }
  };
});

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );

test("typing a name searches once, after a pause", async () => {
  fetchCards.mockImplementation(async ({ name }) =>
    pageOf(name ? [makeCard("a", "Charizard", 12.5)] : [])
  );
  renderAt("/");
  await userEvent.type(screen.getByLabelText("Card name"), "char");
  expect(await screen.findByText("Charizard")).toBeInTheDocument();
  expect(screen.getByText("$12.50")).toBeInTheDocument();
  expect(fetchCards.mock.calls.map(([args]) => args.name)).toEqual(["", "char"]);
});

test("filters come from the address and can be cleared", async () => {
  fetchCards.mockResolvedValue(pageOf([]));
  renderAt("/?set=base1&type=Fire");
  expect(await screen.findByText(/No cards match/)).toBeInTheDocument();
  expect(fetchCards.mock.calls[0][0]).toMatchObject({ set: "base1", type: "Fire" });
  await userEvent.click(screen.getByText("Clear"));
  await waitFor(() =>
    expect(fetchCards).toHaveBeenLastCalledWith(expect.objectContaining({ set: "", type: "" }))
  );
});

test("scrolling adds the next page and skips repeats", async () => {
  fetchCards
    .mockResolvedValueOnce(pageOf([makeCard("a", "Pikachu", 2)], true))
    .mockResolvedValueOnce(pageOf([makeCard("a", "Pikachu", 2), makeCard("b", "Potion")]));
  renderAt("/cards");
  await screen.findByText("Pikachu");
  act(() => reachEnd());
  expect(await screen.findByText("Potion")).toBeInTheDocument();
  expect(screen.getAllByText("Pikachu")).toHaveLength(1);
  expect(reachEnd).toBeNull();
});

test("a failed load can be retried", async () => {
  fetchCards
    .mockRejectedValueOnce(new Error("down"))
    .mockResolvedValueOnce(pageOf([makeCard("a", "Pikachu")]));
  renderAt("/");
  fireEvent.click(await screen.findByText("Try again"));
  expect(await screen.findByText("Pikachu")).toBeInTheDocument();
});

test("sets can be filtered and link to their cards", async () => {
  renderAt("/sets");
  await screen.findByText("Scarlet");
  await userEvent.type(screen.getByLabelText("Find a set"), "orig");
  expect(screen.queryByText("Scarlet")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Base/ })).toHaveAttribute("href", "/?set=base1");
});

test("card page shows prices, and says when a card does not exist", async () => {
  fetchCard.mockResolvedValueOnce(makeCard("a", "Pikachu", 7));
  const { unmount } = renderAt("/cards/a");
  expect(await screen.findByText("$7.00")).toBeInTheDocument();
  expect(screen.getByText(/No European prices/)).toBeInTheDocument();
  unmount();
  fetchCard.mockRejectedValueOnce({ response: { status: 404 } });
  renderAt("/cards/nope");
  expect(await screen.findByText(/no card with the ID "nope"/)).toBeInTheDocument();
});

test("collection counts cards, is saved, and refreshes prices", async () => {
  fetchCards.mockResolvedValue(pageOf([makeCard("a", "Pikachu", 10), makeCard("b", "Potion")]));
  const { unmount } = renderAt("/");
  await userEvent.click(await screen.findByLabelText("Add Pikachu to my collection"));
  await userEvent.click(screen.getByLabelText("Add one Pikachu"));
  await userEvent.click(screen.getByLabelText("Add Potion to my collection"));
  unmount();

  fetchCardsByIds.mockResolvedValue([makeCard("a", "Pikachu", 15)]);
  renderAt("/collection");
  expect(screen.getByText("$20.00")).toBeInTheDocument();
  expect(await screen.findByText("$30.00")).toBeInTheDocument();
  expect(screen.getByText(/1 card has no US price/)).toBeInTheDocument();
});
