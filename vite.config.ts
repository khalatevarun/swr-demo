import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { Plugin } from 'vite'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const cities = JSON.parse(readFileSync(path.join(__dirname, 'cities.json'), 'utf-8')) as Array<{
  name: string
  country: string
  coordinates?: { latitude: number; longitude: number }
}>

// Per-city temperature state, keyed by "city,country"
const cityTemps = new Map<string, number>()

function getOrInitTemp(name: string, country: string, lat: number): number {
  const key = `${name},${country}`;
  if (!cityTemps.has(key)) {
    // Seed a plausible starting temp based on latitude (rough approximation)
    const base = 30 - Math.abs(lat) * 0.5 + (Math.random() * 10 - 5);
    cityTemps.set(key, Math.round(base * 10) / 10);
  }
  return cityTemps.get(key)!;
}

function maybeDrift(name: string, country: string, lat: number): number {
  const key = `${name},${country}`;
  let temp = getOrInitTemp(name, country, lat);
  // 80% chance to drift on each request
  if (Math.random() < 0.8) {
    const delta = (Math.random() * 16 - 8); // -8 to +8
    temp = Math.round((temp + delta) * 10) / 10;
    // Keep within a wide but plausible range
    temp = Math.max(-20, Math.min(45, temp));
    cityTemps.set(key, temp);
  }
  return temp;
}

// Build a lookup map from "name,country" -> city record
const cityLookup = new Map(cities.map((c) => [`${c.name},${c.country}`, c]))

// Pre-seed temperatures for all cities from cities.json
cities.forEach((city) => {
  const lat = city.coordinates?.latitude ?? 0
  getOrInitTemp(city.name, city.country, lat)
})

function mockWeatherPlugin(): Plugin {
  return {
    name: 'mock-weather',
    configureServer(server) {
      server.middlewares.use('/mock-weather', (req, res) => {
        const url = new URL(req.url!, `http://localhost`);
        const name = url.searchParams.get('city') ?? '';
        const country = url.searchParams.get('country') ?? '';
        const city = cityLookup.get(`${name},${country}`);
        const lat = city?.coordinates?.latitude ?? 0;
        const lon = city?.coordinates?.longitude ?? 0;

        // Simulate a small network delay (50-150ms)
        const delay = 100 + Math.random() * 200;
        setTimeout(() => {
          const temperature = maybeDrift(name, country, lat);
          const body = JSON.stringify({
            current_weather: {
              temperature,
              weathercode: Math.floor(Math.random() * 3), // 0, 1, or 2
              windspeed: Math.round(Math.random() * 30 * 10) / 10,
            },
            city: name,
            country,
            latitude: lat,
            longitude: lon,
          });
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(body);
        }, delay);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), mockWeatherPlugin()],
})
