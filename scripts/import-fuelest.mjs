import { writeFile } from 'node:fs/promises';

const VERSION = 'q5A4ijvRKNExtkQKpcndF2SfwevA3WjN';
const COMPANIES = [
  { id: 2, name: 'Krooning' },
  { id: 3, name: 'Alexela' },
  { id: 4, name: 'Circle K' },
  { id: 5, name: 'Neste' },
  { id: 6, name: 'Olerex' },
  { id: 7, name: 'Jetoil' },
  { id: 1006, name: 'Terminal Oil' },
  { id: 1008, name: 'Hepa' },
  { id: 1009, name: 'GO Oil' },
  { id: 1010, name: 'Saare Kutus' },
  { id: 1011, name: 'Premium 7' },
  { id: 1012, name: 'Elenger' },
  { id: 1015, name: 'Texor' },
  { id: 1019, name: 'Moora R-Jaamad' },
  { id: 1024, name: 'Levax JK OU' },
  { id: 1025, name: 'Eksar-Transoil' },
  { id: 1436, name: 'Anna Kutus' },
  { id: 1438, name: 'OBB Kaubanduse OU' },
  { id: 1439, name: 'HERM TRADE OU' },
  { id: 1441, name: 'Kudina Tankla' },
];

const companyNameById = new Map(COMPANIES.map((company) => [company.id, company.name]));

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '')
    .trim();
}

function latestFuelInfo(fuelTypes, id) {
  return fuelTypes.find((fuel) => fuel.id === id);
}

function stationToAppStation(station, index) {
  const petrol95 = latestFuelInfo(station.fuelTypes, 6);
  const diesel = latestFuelInfo(station.fuelTypes, 8);
  const cng = latestFuelInfo(station.fuelTypes, 9);
  const lpg = latestFuelInfo(station.fuelTypes, 10);
  const latestFuel = [...station.fuelTypes].sort((a, b) => new Date(b.dateTime ?? 0) - new Date(a.dateTime ?? 0))[0];

  return {
    id: station.id,
    fuelestId: station.id,
    name: normalizeText(station.displayName || station.name),
    brand: companyNameById.get(station.companyId) ?? `Company ${station.companyId}`,
    address: normalizeText(station.address),
    city: normalizeText(station.address).split(',').at(-1)?.trim() || 'Eesti',
    coords: [station.location.latitude, station.location.longitude],
    prices: {
      petrol95: petrol95?.price ?? null,
      diesel: diesel?.price ?? null,
      gas: cng?.price ?? lpg?.price ?? null,
    },
    fuelestPrices: Object.fromEntries(
      station.fuelTypes.map((fuel) => [
        fuel.id,
        {
          name: normalizeText(fuel.name),
          price: fuel.price ?? null,
          unit: fuel.unit === 2 ? 'kg' : 'l',
          updatedAt: fuel.dateTime ?? null,
          age: fuel.age ?? null,
        },
      ]),
    ),
    change: 0,
    updatedAt: latestFuel?.dateTime ? new Date(latestFuel.dateTime).toLocaleString('et-EE') : 'Puudub',
    comments: ['Andmed imporditud FuelEst API snapshotist.'],
  };
}

const response = await fetch('https://fuelest.ee/Home/GetPageData?countryId=1', {
  headers: { 'X-version': VERSION },
});

if (!response.ok) {
  throw new Error(`FuelEst API returned ${response.status}`);
}

const payload = await response.json();
const stations = payload.data.allStations
  .filter((station) => station.countryId === 1 && station.location?.latitude && station.location?.longitude)
  .map(stationToAppStation)
  .sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));

const content = `export const stations = ${JSON.stringify(stations, null, 2)};

export const fuelTypes = [
  { id: 'petrol95', label: '95', unit: 'EUR/L', fuelestId: 6 },
  { id: 'diesel', label: 'Diisel', unit: 'EUR/L', fuelestId: 8 },
  { id: 'gas', label: 'Gaas', unit: 'EUR/L', fuelestId: 9 },
];

export function formatPrice(value) {
  return value ? \`\${value.toFixed(3)} EUR\` : 'Puudub';
}

export function priceLevel(station, fuelType, allStations = stations) {
  const values = allStations
    .map((item) => item.prices[fuelType])
    .filter((value) => typeof value === 'number');
  const price = station.prices[fuelType];

  if (!price || values.length === 0) {
    return 'unknown';
  }

  const sorted = [...values].sort((a, b) => a - b);
  const low = sorted[Math.floor(sorted.length * 0.34)];
  const high = sorted[Math.floor(sorted.length * 0.67)];

  if (price <= low) return 'cheap';
  if (price >= high) return 'expensive';
  return 'medium';
}
`;

await writeFile(new URL('../src/data/stations.js', import.meta.url), content);
console.log(`Imported ${stations.length} FuelEst stations.`);
