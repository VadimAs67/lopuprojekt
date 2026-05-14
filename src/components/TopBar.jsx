import { Fuel, Menu, Search, SlidersHorizontal } from 'lucide-react';
import { fuelTypes } from '../data/stations';

export default function TopBar({
  query,
  onQueryChange,
  selectedFuel,
  onFuelChange,
  onMenuClick,
  resultCount,
}) {
  return (
    <header className="pointer-events-none fixed left-0 right-0 top-0 z-[600] px-4 pt-4 md:px-6">
      <div className="pointer-events-auto mx-auto flex max-w-7xl items-center gap-3 rounded-2xl border border-white/10 bg-panel px-3 py-3 shadow-glow backdrop-blur-2xl">
        <button
          className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
          onClick={onMenuClick}
          aria-label="Ava külgmenüü"
        >
          <Menu size={20} />
        </button>

        <div className="hidden items-center gap-3 pr-2 md:flex">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400 text-ink">
            <Fuel size={22} />
          </div>
          <div>
            <p className="text-lg font-black leading-none text-white">FuelyEE</p>
            <p className="text-xs text-slate-300">{resultCount} tanklat kaardil</p>
          </div>
        </div>

        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            maxLength={80}
            aria-label="Otsi tanklat, linna voi aadressi"
            placeholder="Otsi tanklat, linna või aadressi"
            className="h-11 w-full rounded-xl border border-white/10 bg-white/10 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-300/70 focus:bg-white/15"
          />
        </div>

        <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/10 p-1 sm:flex">
          {fuelTypes.map((fuel) => (
            <button
              key={fuel.id}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                selectedFuel === fuel.id
                  ? 'bg-emerald-400 text-ink shadow-lg shadow-emerald-400/20'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              onClick={() => onFuelChange(fuel.id)}
            >
              {fuel.label}
            </button>
          ))}
        </div>

        <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/10 text-slate-300 sm:hidden">
          <SlidersHorizontal size={19} />
        </div>
      </div>

      <div className="pointer-events-auto mx-auto mt-3 flex max-w-7xl gap-2 overflow-x-auto sm:hidden">
        {fuelTypes.map((fuel) => (
          <button
            key={fuel.id}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold backdrop-blur-xl transition ${
              selectedFuel === fuel.id
                ? 'border-emerald-300 bg-emerald-400 text-ink'
                : 'border-white/10 bg-panel text-slate-200'
            }`}
            onClick={() => onFuelChange(fuel.id)}
          >
            {fuel.label}
          </button>
        ))}
      </div>
    </header>
  );
}
