
import { useEffect, useMemo, useState } from 'react';
import Header from '@/components/Header';
import SportsBar from '@/components/SportsBar';
import EventGrid from '@/components/EventGrid';
import Betslip from '@/components/Betslip';
import Modal from '@/components/Modal';

export default function Home(){
  const [format,setFormat] = useState(()=>localStorage.getItem('sa_format')||'american');
  const [mode,setMode] = useState('sports'); // sports | live | prime | ultra
  const [dark,setDark] = useState(()=>localStorage.getItem('sa_dark')==='1');
  const [events,setEvents] = useState([]);
  const [picks,setPicks] = useState(()=>{ try{return JSON.parse(localStorage.getItem('sa_picks')||'[]')}catch{return []}});
  const [balance,setBalance] = useState(()=>Number(localStorage.getItem('sa_balance')||1250));
  const [updated,setUpdated] = useState('');
  const [depositOpen,setDepositOpen] = useState(false);
  const [amount,setAmount] = useState(50);

  useEffect(()=>localStorage.setItem('sa_format',format),[format]);
  useEffect(()=>{document.documentElement.classList.toggle('dark',dark); localStorage.setItem('sa_dark',dark?'1':'0');},[dark]);
  useEffect(()=>localStorage.setItem('sa_picks',JSON.stringify(picks)),[picks]);
  useEffect(()=>localStorage.setItem('sa_balance',String(balance)),[balance]);

  const refresh = { sports:60000, live:30000, prime:15000, ultra:5000 }[mode];

  useEffect(()=>{
    let tm; let abort=false;
    async function pull(){
      try{
        const res = await fetch(`/api/odds?mode=${mode}`, { cache: 'no-store' });
        const data = await res.json();
        if(!abort){ setEvents(data); setUpdated(new Date().toLocaleTimeString()); }
      }catch{ if(!abort){ setUpdated(new Date().toLocaleTimeString()+' • mock'); } }
    }
    pull(); tm=setInterval(pull, refresh);
    return ()=>{ abort=true; clearInterval(tm); };
  },[mode]);

  const addPick = (sel)=> setPicks(arr=> arr.find(x=>x.selId===sel.selId)?arr:[...arr,sel]);

  return (
    <div className="min-h-screen w-full">
      <Header format={format} setFormat={setFormat} balance={balance} onDeposit={()=>setDepositOpen(true)} mode={mode} setMode={setMode} dark={dark} setDark={setDark} />
      <SportsBar />
      <div className="max-w-7xl mx-auto p-3 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-3">
        <main>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <button onClick={()=>setMode('sports')} className={'px-3 py-1.5 rounded-md text-sm border '+(mode==='sports'?'bg-blue-600 text-white border-blue-600':'bg-white border-slate-200 hover:border-blue-300 dark:bg-slate-900 dark:border-slate-700')}>Sports</button>
              <button onClick={()=>setMode('live')} className={'px-3 py-1.5 rounded-md text-sm border '+(mode==='live'?'bg-blue-600 text-white border-blue-600':'bg-white border-slate-200 hover:border-blue-300 dark:bg-slate-900 dark:border-slate-700')}>Live</button>
              <button onClick={()=>setMode('prime')} className={'px-3 py-1.5 rounded-md text-sm border '+(mode==='prime'?'bg-blue-600 text-white border-blue-600':'bg-white border-slate-200 hover:border-blue-300 dark:bg-slate-900 dark:border-slate-700')}>Prime Live</button>
              <button onClick={()=>setMode('ultra')} className={'px-3 py-1.5 rounded-md text-sm border '+(mode==='ultra'?'bg-blue-600 text-white border-blue-600':'bg-white border-slate-200 hover:border-blue-300 dark:bg-slate-900 dark:border-slate-700')}>Ultra Live</button>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{updated?`Updated ${updated}`:'Live-ready'}</div>
          </div>
          <EventGrid events={events} format={format} addPick={addPick} mode={mode} />
        </main>
        <aside>
          <Betslip picks={picks} setPicks={setPicks} format={format} balance={balance} setBalance={setBalance} />
        </aside>
      </div>

      <Modal open={depositOpen} onClose={()=>setDepositOpen(false)} title="Deposit">
        <div className="space-y-2">
          <div className="text-sm text-slate-600 dark:text-slate-300">This is a demo wallet. Enter an amount to add to your balance.</div>
          <input type="number" value={amount} onChange={e=>setAmount(+e.target.value||0)} className="w-full border rounded px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <button onClick={()=>{ setBalance(b=>b+amount); setDepositOpen(false); }} className="w-full bg-blue-600 text-white py-2 rounded">Add ${'{'}amount{'}'}</button>
        </div>
      </Modal>
    </div>
  );
}
