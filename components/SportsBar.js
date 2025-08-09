
const SPORTS = [
  { key: "ALL", label: "All Sports", icon: "🏟️" },
  { key: "NFL", label: "NFL", icon: "🏈" },
  { key: "NBA", label: "NBA", icon: "🏀" },
  { key: "MLB", label: "MLB", icon: "⚾" },
  { key: "NHL", label: "NHL", icon: "🏒" },
  { key: "SOC", label: "Soccer", icon: "⚽" },
  { key: "TENNIS", label: "Tennis", icon: "🎾" },
  { key: "GOLF", label: "Golf", icon: "⛳" },
];
export default function SportsBar(){
  return (
    <div className="bg-slate-50 dark:bg-slate-950/40 border-t border-b border-slate-200 dark:border-slate-800 overflow-auto">
      <div className="max-w-7xl mx-auto flex gap-2 p-2">
        {SPORTS.map(s=>(
          <div key={s.key} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded flex gap-1 items-center text-sm">
            <span>{s.icon}</span>{s.label}
          </div>
        ))}
      </div>
    </div>
  );
}
