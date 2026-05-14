import {
  BarChart3,
  Clock3,
  Fuel,
  MapPinned,
  MessageCircle,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { formatPrice } from '../data/stations';

function StatCard({ label, value, icon: Icon, tone = 'emerald' }) {
  const tones = {
    emerald: 'bg-emerald-400/15 text-emerald-300',
    amber: 'bg-amber-400/15 text-amber-300',
    rose: 'bg-rose-400/15 text-rose-300',
  };

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.07] p-3">
      <div className={`mb-3 grid h-9 w-9 place-items-center rounded-lg ${tones[tone]}`}>
        <Icon size={18} />
      </div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-black text-white">{value}</p>
    </div>
  );
}

function StationRow({ station, selectedFuel, onSelectStation }) {
  const isDown = station.change < 0;

  return (
    <button
      onClick={() => onSelectStation(station)}
      className="group w-full rounded-xl border border-white/10 bg-white/[0.06] p-3 text-left transition hover:border-emerald-300/40 hover:bg-white/[0.1]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold text-white">{station.name}</p>
          <p className="truncate text-xs text-slate-400">{station.address}</p>
        </div>
        <p className="shrink-0 text-lg font-black text-emerald-300">
          {formatPrice(station.prices[selectedFuel])}
        </p>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="text-slate-400">{station.updatedAt}</span>
        <span className={isDown ? 'text-emerald-300' : station.change > 0 ? 'text-rose-300' : 'text-slate-400'}>
          {station.change > 0 ? '+' : ''}
          {station.change.toFixed(2)} €
        </span>
      </div>
    </button>
  );
}

export default function Sidebar({
  open,
  onClose,
  stations,
  brandOptions,
  selectedBrands,
  onToggleBrand,
  onToggleAllBrands,
  selectedFuel,
  selectedStation,
  onSelectStation,
}) {
  const allBrandsSelected = selectedBrands.length === brandOptions.length;
  const pricedStations = stations.filter((station) => station.prices[selectedFuel]);
  const cheapest = [...pricedStations].sort((a, b) => a.prices[selectedFuel] - b.prices[selectedFuel]).slice(0, 5);
  const changes = [...stations].sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 4);
  const average =
    pricedStations.reduce((sum, station) => sum + station.prices[selectedFuel], 0) / Math.max(pricedStations.length, 1);
  const lowest = cheapest[0]?.prices[selectedFuel] ?? 0;

  return (
    <>
      <div
        className={`fixed inset-0 z-[650] bg-black/55 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />

      <aside
        className={`fixed bottom-0 left-0 top-0 z-[700] flex w-[min(92vw,390px)] flex-col border-r border-white/10 bg-panel shadow-2xl backdrop-blur-2xl transition-transform duration-300 lg:left-6 lg:top-28 lg:h-[calc(100vh-9.5rem)] lg:rounded-2xl lg:border lg:shadow-glow ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400 text-ink">
              <Fuel size={22} />
            </div>
            <div>
              <h1 className="text-xl font-black text-white">FuelyEE</h1>
              <p className="text-xs text-slate-400">Eesti kütusehinnad reaalajas</p>
            </div>
          </div>
          <button
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
            onClick={onClose}
            aria-label="Sulge menüü"
          >
            <X size={18} />
          </button>
        </div>

        <div className="custom-scroll flex-1 space-y-5 overflow-y-auto p-5">
          <section className="grid grid-cols-3 gap-3">
            <StatCard label="Keskmine" value={`${average.toFixed(3)} €`} icon={BarChart3} />
            <StatCard label="Odavaim" value={`${lowest.toFixed(3)} €`} icon={TrendingDown} tone="amber" />
            <StatCard label="Jaamu" value={pricedStations.length} icon={MapPinned} tone="rose" />
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-black text-white">Jälgitavad tanklad</h2>
                <p className="text-xs text-slate-400">
                  {selectedBrands.length} / {brandOptions.length} ketti valitud
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleAllBrands}
                className="rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/20"
              >
                {allBrandsSelected ? 'Tühista' : 'Kõik'}
              </button>
            </div>

            <label className="mb-2 flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-sm font-bold text-slate-100">
              <input
                type="checkbox"
                checked={allBrandsSelected}
                onChange={onToggleAllBrands}
                className="h-4 w-4 rounded border-white/20 accent-emerald-400"
              />
              Kõik tanklad
            </label>

            <div className="custom-scroll max-h-52 space-y-1 overflow-y-auto pr-1">
              {brandOptions.map((brand) => (
                <label
                  key={brand}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-sm text-slate-200 transition hover:bg-white/10"
                >
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand)}
                    onChange={() => onToggleBrand(brand)}
                    className="h-4 w-4 rounded border-white/20 accent-emerald-400"
                  />
                  <span className="min-w-0 truncate">{brand}</span>
                </label>
              ))}
            </div>
          </section>

          {selectedStation && (
            <section className="rounded-2xl border border-emerald-300/25 bg-emerald-400/10 p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-emerald-200">Valitud tankla</p>
              <h2 className="text-lg font-black text-white">{selectedStation.name}</h2>
              <p className="text-sm text-slate-300">{selectedStation.address}</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-black/20 p-2">
                  <p className="text-[10px] text-slate-400">95</p>
                  <p className="font-bold text-white">{formatPrice(selectedStation.prices.petrol95)}</p>
                </div>
                <div className="rounded-xl bg-black/20 p-2">
                  <p className="text-[10px] text-slate-400">Diisel</p>
                  <p className="font-bold text-white">{formatPrice(selectedStation.prices.diesel)}</p>
                </div>
                <div className="rounded-xl bg-black/20 p-2">
                  <p className="text-[10px] text-slate-400">Gaas</p>
                  <p className="font-bold text-white">{formatPrice(selectedStation.prices.gas)}</p>
                </div>
              </div>
            </section>
          )}

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-black text-white">Odavaimad tanklad</h2>
              <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-300">
                Top 5
              </span>
            </div>
            <div className="space-y-2">
              {cheapest.map((station) => (
                <StationRow
                  key={station.id}
                  station={station}
                  selectedFuel={selectedFuel}
                  onSelectStation={onSelectStation}
                />
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 font-black text-white">Viimased hinnamuutused</h2>
            <div className="space-y-3">
              {changes.map((station) => (
                <button
                  key={station.id}
                  onClick={() => onSelectStation(station)}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3 text-left transition hover:bg-white/[0.1]"
                >
                  <div
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${
                      station.change <= 0 ? 'bg-emerald-400/15 text-emerald-300' : 'bg-rose-400/15 text-rose-300'
                    }`}
                  >
                    {station.change <= 0 ? <TrendingDown size={18} /> : <TrendingUp size={18} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-white">{station.name}</p>
                    <p className="text-xs text-slate-400">{station.updatedAt}</p>
                  </div>
                  <p className={station.change <= 0 ? 'font-black text-emerald-300' : 'font-black text-rose-300'}>
                    {station.change > 0 ? '+' : ''}
                    {station.change.toFixed(2)} €
                  </p>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-2 font-black text-white">
              <MessageCircle size={18} /> Kommentaarid
            </h2>
            <div className="space-y-2">
              {stations.slice(0, 4).map((station) => (
                <div key={station.id} className="rounded-xl border border-white/10 bg-white/[0.06] p-3">
                  <p className="break-words text-sm text-slate-200">{station.comments[0]}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>{station.name}</span>
                    <Clock3 size={13} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>
    </>
  );
}
