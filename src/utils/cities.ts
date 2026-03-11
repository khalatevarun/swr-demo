import type { City } from "../types/index.ts";

export const COUNTRY_ORDER = ["USA", "India", "Japan"];

export function groupByCountry(cities: City[]): Record<string, City[]> {
  return cities.reduce<Record<string, City[]>>((acc, city) => {
    const country = city.country || "Other";
    if (!acc[country]) acc[country] = [];
    acc[country].push(city);
    return acc;
  }, {});
}

export function sortCountriesByOrder(countries: string[]): string[] {
  return [...countries].sort((a, b) => {
    const i = COUNTRY_ORDER.indexOf(a);
    const j = COUNTRY_ORDER.indexOf(b);
    if (i === -1 && j === -1) return a.localeCompare(b);
    if (i === -1) return 1;
    if (j === -1) return -1;
    return i - j;
  });
}
