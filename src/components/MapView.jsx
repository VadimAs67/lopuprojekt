import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import { MapPin, TrendingDown, TrendingUp } from 'lucide-react';
import { useEffect } from 'react';
import { formatPrice, priceLevel } from '../data/stations';

const markerColors = {
  cheap: '#22c55e',
  medium: '#f59e0b',
  expensive: '#ef4444',
  unknown: '#94a3b8',
};

function MapFocus({ selectedStation }) {
  const map = useMap();

  useEffect(() => {
    if (selectedStation) {
      map.flyTo(selectedStation.coords, 12, { duration: 0.8 });
    }
  }, [map, selectedStation]);

  return null;
}

function PopupContent({ station }) {
  const isDown = station.change < 0;
  const isFlat = station.change === 0;
  const fuelestPrices = Object.values(station.fuelestPrices ?? {});

  return (
    <div className="w-64 text-slate-900">
      <div className="mb-3 flex items-start gap-2">
        <div className="mt-1 rounded-lg bg-slate-900 p-2 text-white">
          <MapPin size={16} />
        </div>
        <div>
          <h3 className="text-base font-bold leading-tight">{station.name}</h3>
          <p className="text-xs text-slate-500">{station.address}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-slate-100 p-2">
          <p className="text-[10px] uppercase text-slate-500">95</p>
          <p className="font-bold">{formatPrice(station.prices.petrol95)}</p>
        </div>
        <div className="rounded-lg bg-slate-100 p-2">
          <p className="text-[10px] uppercase text-slate-500">Diisel</p>
          <p className="font-bold">{formatPrice(station.prices.diesel)}</p>
        </div>
        <div className="rounded-lg bg-slate-100 p-2">
          <p className="text-[10px] uppercase text-slate-500">Gaas</p>
          <p className="font-bold">{formatPrice(station.prices.gas)}</p>
        </div>
      </div>

      {fuelestPrices.length > 0 && (
        <div className="mt-3 rounded-lg border border-slate-200">
          {fuelestPrices.map((fuel) => (
            <div key={fuel.name} className="flex items-center justify-between border-b border-slate-100 px-2 py-1.5 last:border-b-0">
              <span className="text-xs text-slate-500">{fuel.name}</span>
              <span className="text-sm font-bold">
                {fuel.price ? `${fuel.price.toFixed(3)} EUR/${fuel.unit}` : 'Puudub'}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 p-2">
        <span className="text-xs text-slate-500">Hinnamuutus</span>
        <span
          className={`flex items-center gap-1 text-sm font-bold ${
            isFlat ? 'text-slate-500' : isDown ? 'text-emerald-600' : 'text-red-500'
          }`}
        >
          {!isFlat && (isDown ? <TrendingDown size={14} /> : <TrendingUp size={14} />)}
          {isFlat ? '0.00 €' : `${station.change > 0 ? '+' : ''}${station.change.toFixed(2)} €`}
        </span>
      </div>

      <p className="mt-2 text-xs text-slate-500">Uuendatud: {station.updatedAt}</p>
    </div>
  );
}

export default function MapView({ stations, selectedFuel, selectedStation, onSelectStation }) {
  return (
    <MapContainer
      center={[58.78, 25.1]}
      zoom={8}
      minZoom={7}
      maxZoom={15}
      zoomControl={false}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapFocus selectedStation={selectedStation} />

      {stations.map((station) => {
        const level = priceLevel(station, selectedFuel, stations);
        const color = markerColors[level];

        return (
          <CircleMarker
            key={station.id}
            center={station.coords}
            radius={selectedStation?.id === station.id ? 13 : 9}
            pathOptions={{
              color,
              fillColor: color,
              fillOpacity: 0.88,
              opacity: 1,
              weight: 2,
            }}
            eventHandlers={{
              click: () => onSelectStation(station),
              mouseover: (event) => event.target.openPopup(),
            }}
          >
            <Popup closeButton={false} offset={[0, -4]}>
              <PopupContent station={station} />
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
