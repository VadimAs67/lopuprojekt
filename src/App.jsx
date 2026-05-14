import { useEffect, useMemo, useState } from 'react';
import CommentsPanel from './components/CommentsPanel';
import MapView from './components/MapView';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import { stations as initialStations } from './data/stations';

function cleanTextInput(value, maxLength) {
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export default function App() {
  const brandOptions = useMemo(() => [...new Set(initialStations.map((station) => station.brand))].sort(), []);
  const [query, setQuery] = useState('');
  const [selectedFuel, setSelectedFuel] = useState('petrol95');
  const [selectedBrands, setSelectedBrands] = useState(brandOptions);
  const [selectedStation, setSelectedStation] = useState(initialStations[0]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commentsByStation, setCommentsByStation] = useState(() =>
    Object.fromEntries(initialStations.map((station) => [station.id, station.comments])),
  );

  const filteredStations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const activeBrands = new Set(selectedBrands);

    return initialStations.filter((station) => {
      const hasFuel = Boolean(station.prices[selectedFuel]);
      const matchesBrand = activeBrands.has(station.brand);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [station.name, station.brand, station.city, station.address].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        );

      return hasFuel && matchesBrand && matchesQuery;
    });
  }, [query, selectedFuel, selectedBrands]);

  useEffect(() => {
    if (filteredStations.length > 0 && !filteredStations.some((station) => station.id === selectedStation?.id)) {
      setSelectedStation(filteredStations[0]);
    }
  }, [filteredStations, selectedStation?.id]);

  function handleToggleBrand(brand) {
    setSelectedBrands((current) =>
      current.includes(brand) ? current.filter((item) => item !== brand) : [...current, brand],
    );
  }

  function handleToggleAllBrands() {
    setSelectedBrands((current) => (current.length === brandOptions.length ? [] : brandOptions));
  }

  function handleSelectStation(station) {
    setSelectedStation(station);
    setSidebarOpen(false);
  }

  function handleAddComment(stationId, comment) {
    const cleanComment = cleanTextInput(comment, 180);

    if (!cleanComment) {
      return;
    }

    setCommentsByStation((current) => ({
      ...current,
      [stationId]: [`${cleanComment} - just nüüd`, ...(current[stationId] ?? [])],
    }));
  }

  return (
    <main className="relative h-screen overflow-hidden bg-ink text-white">
      <div className="absolute inset-0 z-0">
        <MapView
          stations={filteredStations}
          selectedFuel={selectedFuel}
          selectedStation={selectedStation}
          onSelectStation={handleSelectStation}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_72%_8%,rgba(16,185,129,0.12),transparent_32%),linear-gradient(90deg,rgba(3,7,18,0.42)_0%,rgba(3,7,18,0.14)_34%,rgba(3,7,18,0)_70%)]" />

      <TopBar
        query={query}
        onQueryChange={(value) => setQuery(cleanTextInput(value, 80))}
        selectedFuel={selectedFuel}
        onFuelChange={setSelectedFuel}
        onMenuClick={() => setSidebarOpen(true)}
        resultCount={filteredStations.length}
      />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        stations={filteredStations}
        brandOptions={brandOptions}
        selectedBrands={selectedBrands}
        onToggleBrand={handleToggleBrand}
        onToggleAllBrands={handleToggleAllBrands}
        selectedFuel={selectedFuel}
        selectedStation={selectedStation}
        onSelectStation={handleSelectStation}
      />

      <CommentsPanel
        station={selectedStation}
        comments={commentsByStation[selectedStation?.id] ?? []}
        onAddComment={handleAddComment}
      />

      <div className="fixed bottom-4 left-1/2 z-[610] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-panel px-4 py-2 text-xs font-bold text-slate-200 shadow-glow backdrop-blur-2xl lg:left-auto lg:right-6 lg:translate-x-0 xl:hidden">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        Odav
        <span className="ml-2 h-2.5 w-2.5 rounded-full bg-amber-400" />
        Keskmine
        <span className="ml-2 h-2.5 w-2.5 rounded-full bg-red-500" />
        Kallis
      </div>
    </main>
  );
}
