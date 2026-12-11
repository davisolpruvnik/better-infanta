// Canonical weather location sets for Timekeeper-Weather and WeatherFull.
import type { LocationConfig } from '@/components/config/weather-config';

export interface WeatherLocation extends LocationConfig {
  /** Short key used by the timekeeper switcher. */
  key: string;
}

/** REINA + Polillo islands — the district served by this portal. */
export const REINA_LOCATIONS: WeatherLocation[] = [
  { key: 'Infanta', name: 'Infanta (Bayan)', lat: 14.7452, lon: 121.6492 },
  { key: 'Dinahican', name: 'Dinahican', lat: 14.6937, lon: 121.7178 },
  { key: 'Ungos', name: 'Ungos Port', lat: 14.519, lon: 121.5352 },
  { key: 'Umiray', name: 'Umiray', lat: 15.199, lon: 121.4222 },
  { key: 'KM90', name: 'Kilometer 90', lat: 14.5441, lon: 121.4841 },
  { key: 'Polillo', name: 'Polillo', lat: 14.71699, lon: 121.94889 },
];

export const DEFAULT_WEATHER_LOCATION = 'Infanta';

/** Curated Quezon towns for comparison. Keep the list short and readable. */
export const QUEZON_LOCATIONS: WeatherLocation[] = [
  { key: 'Infanta', name: 'Infanta', lat: 14.7452, lon: 121.6492 },
  { key: 'Real', name: 'Real', lat: 14.6622, lon: 121.6033 },
  { key: 'GenNakar', name: 'General Nakar', lat: 14.7667, lon: 121.6333 },
  { key: 'Polillo', name: 'Polillo', lat: 14.71699, lon: 121.94889 },
  { key: 'Lucena', name: 'Lucena City', lat: 13.9371, lon: 121.6171 },
  { key: 'Tayabas', name: 'Tayabas', lat: 14.0258, lon: 121.5908 },
  { key: 'Pagbilao', name: 'Pagbilao', lat: 13.9756, lon: 121.7045 },
  { key: 'Atimonan', name: 'Atimonan', lat: 13.9974, lon: 121.9225 },
  { key: 'Mauban', name: 'Mauban', lat: 14.1910, lon: 121.7300 },
  { key: 'Gumaca', name: 'Gumaca', lat: 13.9194, lon: 121.8903 },
  { key: 'Sariaya', name: 'Sariaya', lat: 13.9633, lon: 121.5253 },
  { key: 'Lucban', name: 'Lucban', lat: 14.1183, lon: 121.5544 },
  { key: 'Tiaong', name: 'Tiaong', lat: 13.9536, lon: 121.3189 },
  { key: 'Alabat', name: 'Alabat', lat: 14.1011, lon: 122.0167 },
  { key: 'Catanauan', name: 'Catanauan', lat: 13.5928, lon: 122.3217 },
];

/** Representative cities for nationwide comparison. */
export const PH_CITIES: WeatherLocation[] = [
  { key: 'Manila', name: 'Manila', lat: 14.5995, lon: 120.9842 },
  { key: 'Baguio', name: 'Baguio', lat: 16.4023, lon: 120.5960 },
  { key: 'Laoag', name: 'Laoag', lat: 18.1978, lon: 120.5936 },
  { key: 'Legazpi', name: 'Legazpi', lat: 13.1391, lon: 123.7438 },
  { key: 'Cebu', name: 'Cebu City', lat: 10.3157, lon: 123.8854 },
  { key: 'Tacloban', name: 'Tacloban', lat: 11.2543, lon: 125.0000 },
  { key: 'Iloilo', name: 'Iloilo City', lat: 10.7202, lon: 122.5621 },
  { key: 'Davao', name: 'Davao City', lat: 7.1907, lon: 125.4553 },
  { key: 'Cdo', name: 'Cagayan de Oro', lat: 8.4542, lon: 124.6319 },
  { key: 'Zamboanga', name: 'Zamboanga', lat: 6.9214, lon: 122.0790 },
];
