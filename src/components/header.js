import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useCollection } from "../collection";

export default function Header() {
  const { items } = useCollection();
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <header className="header">
      <Link className="header_name" to="/">
        Pokemon TCG Prices
      </Link>
      <nav className="header_links">
        <NavLink to="/" end>
          Cards
        </NavLink>
        <NavLink to="/sets">Sets</NavLink>
        <NavLink to="/collection">
          My collection{total > 0 && <span className="badge">{total}</span>}
        </NavLink>
      </nav>
    </header>
  );
}
