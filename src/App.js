import React, { useEffect } from "react";
import {
  Routes,
  Route,
  Link,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { CollectionProvider } from "./collection";
import Header from "./components/header";
import Browse from "./pages/browse";
import CardDetail from "./pages/card_detail";
import Collection from "./pages/collection";
import Sets from "./pages/sets";
import "@fontsource-variable/jost";
import "./styles/App.scss";

// Open new pages at the top, but leave the back button's position alone
function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);
  return null;
}

function NotFound() {
  return (
    <main className="page">
      <h1>Page not found</h1>
      <Link className="button" to="/">
        Search cards
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <CollectionProvider>
      <ScrollToTop />
      <Header />
      <Routes>
        <Route path="/" element={<Browse />} />
        <Route path="/search" element={<Browse />} />
        <Route path="/cards" element={<Browse />} />
        <Route path="/cards/:id" element={<CardDetail />} />
        <Route path="/sets" element={<Sets />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="footer">
        <p>
          Card data from the{" "}
          <a href="https://pokemontcg.io">Pokemon TCG API</a>. A fan project, not
          affiliated with Nintendo or The Pokemon Company.
        </p>
      </footer>
    </CollectionProvider>
  );
}
