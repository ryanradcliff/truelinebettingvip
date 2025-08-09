
import { useMemo } from 'react';

function toAmerican(decimal){ if(!decimal||decimal<=1) return 0; const v=(decimal-1)*100; return decimal>=2?Math.round(v):Math.round(-100/(decimal-1)); }
const fmtAmerican = (a)=>a>0?`+${a}`:`${a}`;

function OddsBtn({ label, decimal, format, onPick }){
  const am = useMemo(()=>toAmerican(decimal),[decimal]);
  return (
    <button onClick={onPick} className="w-full h-9 rounded-md border border-slate-200 hover:border-blue-300 bg-white dark:bg-slate-900 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 flex items-center justify-between px-2">
      <span className="text-xs font-medium">{label}</span>
      <span className="text-[11px] text-slate-600 dark:text-slate-400">{format==='decimal'?decimal.toFixed(2):fmtAmerican(am)}</span>
    </button>
  );
}

export default function EventGrid({ events, format, addPick, mode }){
  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
      <div className="grid grid-cols-[1.2fr_0.9fr_0.9fr_0.9fr] bg-slate-100 dark:bg-slate-900/40 text-xs text-slate-600 dark:text-slate-400 px-3 h-9 items-center">
        <div>Matchup</div><div className="grid grid-cols-2">Moneyline</div><div className="grid grid-cols-2">Spread</div><div className="grid grid-cols-2">Total</div>
      </div>
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {events.map(ev=> (
          <div key={ev.id} className="grid grid-cols-[1.2fr_0.9fr_0.9fr_0.9fr] gap-1 items-center px-2 py-1.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800">
            <div className="flex items-center gap-2 min-w-0">
              {mode!=='sports' && <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded">LIVE</span>}
              {mode==='ultra' && <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded">ULTRA</span>}
              <div className="truncate">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{ev.away.name} @ {ev.home.name}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{ev.league} • {new Date(ev.start).toLocaleString()}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1">{ev.ml.map(s=>(<OddsBtn key={s.selId} label={s.label} decimal={s.decimal} format={format} onPick={()=>addPick({ ...s, market:'ML', gameId: ev.id })}/>))}</div>
            <div className="grid grid-cols-2 gap-1">{ev.spread.map(s=>(<OddsBtn key={s.selId} label={s.label} decimal={s.decimal} format={format} onPick={()=>addPick({ ...s, market:'SPREAD', gameId: ev.id })}/>))}</div>
            <div className="grid grid-cols-2 gap-1">{ev.total.map(s=>(<OddsBtn key={s.selId} label={s.label} decimal={s.decimal} format={format} onPick={()=>addPick({ ...s, market:'TOTAL', gameId: ev.id })}/>))}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
