
import { useEffect, useState } from 'react';

export default function Betslip({ picks, setPicks, format, balance, setBalance }){
  const tabs = ["Straight","Parlay","Teaser","Reverse","If Bet"];
  const [tab,setTab] = useState(()=>localStorage.getItem('sa_tab')||tabs[0]);
  const [stake,setStake] = useState(()=>Number(localStorage.getItem('sa_stake')||10));
  useEffect(()=>localStorage.setItem('sa_tab',tab),[tab]);
  useEffect(()=>localStorage.setItem('sa_stake',String(stake)),[stake]);

  const decimals = picks.map(p=>p.decimal);
  const parlayReturn = stake * decimals.reduce((a,d)=>a*d,1);
  const singlesReturn = stake * picks.length;
  const ret = tab==="Parlay" ? parlayReturn : singlesReturn;
  const cost = tab==="Parlay" ? stake : stake * picks.length;
  const prof = Math.max(0, ret - cost);

  function placeBet(){
    if(cost<=0 || picks.length===0) return;
    if(balance < cost) return alert('Insufficient balance');
    setBalance(b=>b-cost);
    alert(`Bet placed! Potential return $${ret.toFixed(2)}`);
    setPicks([]);
  }

  return (
    <div className="rounded-2xl border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="bg-blue-600 text-white px-3 py-2 flex justify-between text-sm">
        <span>Bet Slip ({picks.length})</span>
        {picks.length>0 && <button onClick={()=>setPicks([])} className="underline">Clear</button>}
      </div>
      <div className="flex gap-1 p-2 overflow-auto">
        {tabs.map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`px-2 py-1 rounded text-xs ${tab===t?'bg-blue-600 text-white':'bg-slate-100 dark:bg-slate-800'}`}>{t}</button>
        ))}
      </div>
      <div className="p-2 space-y-1 text-xs">
        {picks.length===0 ? <div>No selections</div> : picks.map(p=>(
          <div key={p.selId} className="border border-slate-200 dark:border-slate-700 p-1 rounded flex justify-between">
            <span>{p.label} • {p.market}</span>
            <button onClick={()=>setPicks(picks.filter(x=>x.selId!==p.selId))}>x</button>
          </div>
        ))}
      </div>
      <div className="p-2">
        <div className="grid grid-cols-4 gap-1 mb-1">
          {[5,10,25,50].map(q=><button key={q} onClick={()=>setStake(q)} className="bg-slate-100 dark:bg-slate-800 rounded py-0.5">${q}</button>)}
        </div>
        <input type="number" value={stake} onChange={e=>setStake(+e.target.value||0)} className="w-full border px-2 py-1 rounded mb-1 dark:bg-slate-900 dark:border-slate-700" />
        <div className="flex justify-between text-sm"><span>Stake {tab==="Parlay"?"(total)":"(per bet)"}</span><span>${cost.toFixed(2)}</span></div>
        <div className="flex justify-between text-sm"><span>Potential Return</span><span>${ret.toFixed(2)}</span></div>
        <div className="flex justify-between text-sm"><span>Potential Profit</span><span>${prof.toFixed(2)}</span></div>
        <button onClick={placeBet} className="w-full bg-blue-600 text-white py-2 rounded mt-1">Place Bet</button>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Teaser/Reverse/If Bet shown for UI parity; custom math/rules can be added per your jurisdiction.</div>
      </div>
    </div>
  );
}
