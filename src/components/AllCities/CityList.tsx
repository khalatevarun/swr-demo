import { Text } from "@mantine/core";
import type { City } from "../../types/index.ts";
import { CityCard } from "./CityCard.tsx";

type CityListProps = {
  citiesByCountry: Record<string, City[]>;
  countries: string[];
  favoriteCities: City[];
  onToggleFavorite: (city: City) => void;
  showWeather: boolean;
  refreshInterval: number | null;
  revalidateInterval: number | null;
  listView?: boolean;
};

export function CityList({
  citiesByCountry,
  countries,
  favoriteCities,
  onToggleFavorite,
  showWeather,
  refreshInterval,
  revalidateInterval,
  listView = false,
}: CityListProps) {
  return (
    <>
      {countries.map((country) => (
        <div key={country} className="mb-10 last:mb-0">
          <Text size="sm" fw={600} c="dimmed" mb="xs" style={{ letterSpacing: "-0.01em" }}>
            {country}
          </Text>
          <div className={listView ? "flex flex-col gap-4" : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"}>
            {(citiesByCountry[country] ?? []).map((city, i) => {
              const isFavorite = favoriteCities.some((c) => c.name === city.name && c.country === city.country);
              const card = (
                <CityCard
                  key={`${city.country}-${city.name}-${i}`}
                  city={city}
                  isFavorite={isFavorite}
                  onToggleFavorite={onToggleFavorite}
                  expanded={showWeather}
                  refreshInterval={refreshInterval}
                  revalidateInterval={revalidateInterval}
                />
              );
              return listView ? (
                <div key={`${city.country}-${city.name}-${i}`} style={{ width: 180 }}>
                  {card}
                </div>
              ) : card;
            })}
          </div>
        </div>
      ))}
    </>
  );
}
