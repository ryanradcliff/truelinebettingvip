
export default async function handler(req, res) {
  const { mode = "sports" } = req.query;
  const key = process.env.ODDS_KEY; // <-- add this to your Vercel env or .env.local
  const live = mode !== "sports";
  const ultra = mode === "ultra";

  // Helper to jitter decimals if we need a fallback
  const jitter = (n) => Math.max(1.2, Math.round((n + (Math.random()-0.5)*0.06)*100)/100);

  // Normalize provider -> our UI shape
  function normalizeGames(games, sportLabel){
    const out = [];
    for (const g of games || []) {
      const id = g.id || g.game_id || Math.random().toString(36).slice(2);
      const home = g.home_team || g.home || (g.teams && g.teams.home) || "Home";
      const away = g.away_team || g.away || (g.teams && g.teams.away) || "Away";
      const start = g.commence_time || g.start || new Date().toISOString();

      // Build market maps from bookmakers/markets
      let ml = [], spread = [], total = [];
      try {
        const books = g.bookmakers || [];
        // pick the first bookmaker for simplicity — you can choose a specific one by key
        const first = books[0];
        const markets = (first && first.markets) || [];
        for (const m of markets) {
          if (!m || !m.key) continue;
          if (m.key === "h2h") {
            // moneyline
            for (const o of m.outcomes || []) {
              const label = (o.name || "").toUpperCase().includes((home||"").toUpperCase()) ? (home.split(' ')[0] || 'HOME') :
                            (o.name || "").toUpperCase().includes((away||"").toUpperCase()) ? (away.split(' ')[0] || 'AWAY') :
                            (o.name || '').slice(0,3).toUpperCase();
              const decimal = toDecimal(o);
              ml.push({ selId: `${id}-ml-${label}`, label, decimal });
            }
          } else if (m.key === "spreads") {
            for (const o of m.outcomes || []) {
              const pts = (o.point != null) ? (o.point > 0 ? `+${o.point}` : `${o.point}`) : "";
              const teamShort = (o.name||'').split(' ')[0].toUpperCase().slice(0,3);
              const label = `${teamShort} ${pts}`;
              const decimal = toDecimal(o);
              spread.push({ selId: `${id}-sp-${label}`, label, decimal });
            }
          } else if (m.key === "totals") {
            for (const o of m.outcomes || []) {
              const side = (o.name || '').toUpperCase().startsWith('OVER') ? 'O' : 'U';
              const pts = (o.point != null) ? o.point : '';
              const label = `${side} ${pts}`;
              const decimal = toDecimal(o);
              total.push({ selId: `${id}-tot-${label}`, label, decimal });
            }
          }
        }
      } catch {}

      // fallback if markets missing
      if (ml.length === 0) ml = [{ selId: `${id}-ml-A`, label: "AWY", decimal: jitter(1.9)},{ selId: `${id}-ml-H`, label: "HME", decimal: jitter(1.9)}];
      if (spread.length === 0) spread = [{ selId: `${id}-sp-A`, label: "AWY -1.5", decimal: jitter(2.1)},{ selId: `${id}-sp-H`, label: "HME +1.5", decimal: jitter(1.8)}];
      if (total.length === 0) total = [{ selId: `${id}-tot-O`, label: "O 8.5", decimal: jitter(1.9)},{ selId: `${id}-tot-U`, label: "U 8.5", decimal: jitter(1.9)}];

      out.push({
        id,
        sport: sportLabel,
        league: sportLabel,
        start,
        live, ultra,
        home: { name: home },
        away: { name: away },
        ml, spread, total,
      });
    }
    return out;
  }

  function toDecimal(o){
    if (typeof o.price === 'number') {
      // American odds -> decimal
      const a = o.price;
      return a > 0 ? 1 + a/100 : 1 + 100/Math.abs(a);
    }
    if (typeof o.odds === 'number') return o.odds;
    if (o.price_decimal) return Number(o.price_decimal);
    return 1.9;
  }

  if (!key) {
    // No key configured — fallback to the existing mock events with jitter
    const now = new Date().toISOString();
    const events = [
      { id:'g1', sport:'MLB', league:'MLB', start: now, live, ultra,
        away:{name:'Memphis Blues'}, home:{name:'Nashville Stars'},
        ml:[{selId:'g1a',label:'MEM',decimal:jitter(1.91)},{selId:'g1h',label:'NAS',decimal:jitter(1.95)}],
        spread:[{selId:'g1s1',label:'MEM -1.5',decimal:jitter(2.25)},{selId:'g1s2',label:'NAS +1.5',decimal:jitter(1.68)}],
        total:[{selId:'g1t1',label:'O 8.5',decimal:jitter(1.87)},{selId:'g1t2',label:'U 8.5',decimal:jitter(1.95)}],
      },
      { id:'g2', sport:'MLB', league:'MLB', start: now, live, ultra,
        away:{name:'Phoenix Heat'}, home:{name:'Denver Peaks'},
        ml:[{selId:'g2a',label:'PHX',decimal:jitter(1.72)},{selId:'g2h',label:'DEN',decimal:jitter(2.10)}],
        spread:[{selId:'g2s1',label:'PHX -1.5',decimal:jitter(2.05)},{selId:'g2s2',label:'DEN +1.5',decimal:jitter(1.78)}],
        total:[{selId:'g2t1',label:'O 9.0',decimal:jitter(1.91)},{selId:'g2t2',label:'U 9.0',decimal:jitter(1.91)}],
      },
    ];
    return res.status(200).json(events);
  }

  try {
    // MLB as example sport (you can extend with others by hitting multiple endpoints)
    const url = `https://api.the-odds-api.com/v4/sports/baseball_mlb/odds/?apiKey=${key}&regions=us&markets=h2h,spreads,totals&oddsFormat=american`;
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    const raw = await r.json();
    const norm = normalizeGames(raw, "MLB");

    // You can fetch more sports and concat:
    // const nbaR = await fetch(`https://api.the-odds-api.com/v4/sports/basketball_nba/odds/?apiKey=${key}&regions=us&markets=h2h,spreads,totals&oddsFormat=american`);
    // const nba = await nbaR.json();
    // const combined = norm.concat(normalizeGames(nba, "NBA"));

    return res.status(200).json(norm);
  } catch (e) {
    // If provider errors, fallback to mock
    const now = new Date().toISOString();
    const events = [
      { id:'g1', sport:'MLB', league:'MLB', start: now, live, ultra,
        away:{name:'Memphis Blues'}, home:{name:'Nashville Stars'},
        ml:[{selId:'g1a',label:'MEM',decimal:jitter(1.91)},{selId:'g1h',label:'NAS',decimal:jitter(1.95)}],
        spread:[{selId:'g1s1',label:'MEM -1.5',decimal:jitter(2.25)},{selId:'g1s2',label:'NAS +1.5',decimal:jitter(1.68)}],
        total:[{selId:'g1t1',label:'O 8.5',decimal:jitter(1.87)},{selId:'g1t2',label:'U 8.5',decimal:jitter(1.95)}],
      },
      { id:'g2', sport:'MLB', league:'MLB', start: now, live, ultra,
        away:{name:'Phoenix Heat'}, home:{name:'Denver Peaks'},
        ml:[{selId:'g2a',label:'PHX',decimal:jitter(1.72)},{selId:'g2h',label:'DEN',decimal:jitter(2.10)}],
        spread:[{selId:'g2s1',label:'PHX -1.5',decimal:jitter(2.05)},{selId:'g2s2',label:'DEN +1.5',decimal:jitter(1.78)}],
        total:[{selId:'g2t1',label:'O 9.0',decimal:jitter(1.91)},{selId:'g2t2',label:'U 9.0',decimal:jitter(1.91)}],
      },
    ];
    return res.status(200).json(events);
  }
}
