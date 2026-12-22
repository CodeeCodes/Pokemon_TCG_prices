import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchSets } from "../api";
import useTitle from "../components/use_title";

export default function Sets() {
  useTitle("Sets");
  const [sets, setSets] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [text, setText] = useState("");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    fetchSets()
      .then((result) => {
        if (cancelled) return;
        setSets(result);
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
  }, [attempt]);

  const wanted = text.trim().toLowerCase();
  const shown = sets.filter((set) =>
    `${set.name} ${set.series}`.toLowerCase().includes(wanted)
  );
  // Newest series first, because the sets already arrive in that order
  const series = [...new Set(shown.map((set) => set.series))];

  return (
    <main className="page">
      <div className="page_top">
        <h1>Sets</h1>
        <input
          type="search"
          aria-label="Find a set"
          placeholder="Find a set"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </div>
      {status === "loading" && <p role="status">Loading sets...</p>}
      {status === "error" && (
        <div className="notice" role="alert">
          <p>The card database isn't responding right now.</p>
          <button className="button" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      )}
      {status === "ready" && !shown.length && <p>No sets match "{text}".</p>}
      {series.map((name) => (
        <section key={name}>
          <h2>{name}</h2>
          <div className="set_grid">
            {shown
              .filter((set) => set.series === name)
              .map((set) => (
                <Link className="set" to={`/?set=${set.id}`} key={set.id}>
                  <span className="set_logo">
                    <img src={set.images?.logo} alt="" loading="lazy" />
                  </span>
                  <strong>{set.name}</strong>
                  <span>
                    {set.releaseDate.slice(0, 4)} · {set.total} cards
                  </span>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}
