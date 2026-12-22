# Pokemon TCG Prices

Look up any Pokemon trading card and see what it sells for in the US and Europe.

- Search every card by name, and filter by set and type
- Sort by price, release date or name
- See US prices for each finish, and European trend and average prices
- Browse all sets
- Track the cards you own and what they're worth together (saved in your browser)

Built with Vite, React, React Router, Axios and Sass, using the
[Pokemon TCG API](https://pokemontcg.io).

**Live site:** https://codeecodes.github.io/Pokemon_TCG_prices/

## Run it

You need Node 24, or 22.22.2 and up.

```
npm install
npm start
```

Then open http://localhost:3000.

`npm test` runs the tests, `npm run lint` checks the code and `npm run build`
makes a production build in `dist`. Every push to `main` is checked and published to GitHub Pages.

## Card data

The card API often fails at random, so the published site carries its own copy
of all cards and prices. GitHub Actions refreshes it every day. `npm run data`
makes the same copy locally; without one, the app asks the live API.

## API key (optional)

The app works without a key, with lower rate limits. To use one, copy
`.env.example` to `.env` and fill it in. The key ends up in the public site
code, so don't use one that needs to stay secret.
