
# SplashAction — Sportsbook UI (Full Build)

**Stack:** Next.js 14 + Tailwind.  
**Features:** Live modes, odds polling, blue/white theme, dark mode, bet slip (Straight/Parlay math), wallet mock, deposit modal, persistence (localStorage), custom logo & favicon, API mock with jitter.

## Run locally
```bash
npm i
npm run dev
# open http://localhost:3000
```

## Odds API
- The app polls `/api/odds?mode=sports|live|prime|ultra` every 60s/30s/15s/5s.
- Replace `pages/api/odds.js` with a real provider call and normalize to:
```js
[{
  id, sport, league, start, live, ultra,
  away:{name}, home:{name},
  ml:[{selId,label,decimal}], spread:[...], total:[...]
}]
```

## Deploy
- One-click on Vercel or any Node host.
- No server secrets in the client. Put provider keys in server-side route only.

## Notes
- Teaser/Reverse/If Bet tabs are present for UX parity; exact bet math/rules depend on your book. I can implement the precise logic once you confirm rules.


## Real Odds Integration (The Odds API)
1. Get a key at https://the-odds-api.com/ (free tier available).
2. Copy `.env.local.example` to `.env.local` and fill in your key:
```
ODDS_KEY=sk_your_key_here
```
3. Restart `npm run dev`. The app will now call the provider; if the API is down or the key is missing, it falls back to mock data.
4. To add more sports, extend `/pages/api/odds.js` by fetching additional endpoints and concatenating normalized arrays.
