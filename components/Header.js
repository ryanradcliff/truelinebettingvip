
import Logo from './Logo';
export default function Header({ format, setFormat, balance, onDeposit, mode, setMode, dark, setDark }){
  const NAV = ["Sports","Live","Prime Live","Ultra Live","Casino","Props","Horses","Poker","Promos"];
  return (
    <header className="bg-white dark:bg-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto flex justify-between p-2 items-center">
        <div className="flex gap-2 items-center">
          <Logo className="w-8 h-8"/>
          <div className="text-blue-700 dark:text-blue-400 font-black tracking-tight">SplashAction</div>
          <nav className="hidden md:flex gap-2">
            {NAV.map(n=>(<button key={n} className="px-2 py-1 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 rounded">{n}</button>))}
          </nav>
        </div>
        <div className="flex gap-2 items-center text-sm">
          <button onClick={()=>setDark(!dark)} className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700">{dark?'Light':'Dark'}</button>
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400">Odds</span>
          <select value={format} onChange={e=>setFormat(e.target.value)} className="border rounded px-2 py-1 dark:bg-slate-900 dark:border-slate-700">
            <option value="american">American</option>
            <option value="decimal">Decimal</option>
          </select>
          <div className="text-right leading-4 ml-2">
            <div className="text-slate-500 dark:text-slate-400">Balance</div>
            <div className="font-semibold">$ {balance.toFixed(2)}</div>
          </div>
          <button onClick={onDeposit} className="bg-blue-600 text-white px-3 py-1 rounded">Deposit</button>
        </div>
      </div>
    </header>
  );
}
