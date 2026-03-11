import { useState } from "react";
import type { City } from "../../types/index.ts";
import { groupByCountry, sortCountriesByOrder } from "../../utils/cities.ts";
import { AllCitiesHeader } from "./AllCitiesHeader.tsx";
import { CityList } from "./CityList.tsx";

const COMPACT_CITIES = ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia"];

type AllCitiesProps = {
  allCities: City[];
  favoriteCities: City[];
  onToggleFavorite: (city: City) => void;
  refreshInterval: number | null;
  revalidateInterval: number | null;
  compactMode: boolean;
};

export function AllCities({ allCities, favoriteCities, onToggleFavorite, refreshInterval, revalidateInterval, compactMode }: AllCitiesProps) {
  const [listView, setListView] = useState(false);

  const visibleCities = compactMode
    ? allCities.filter((c) => c.country === "USA" && COMPACT_CITIES.includes(c.name))
    : allCities;

  const citiesByCountry = groupByCountry(visibleCities);
  const countries = sortCountriesByOrder(Object.keys(citiesByCountry));

  return (
    <section className="mb-12 text-left w-full">
      <AllCitiesHeader compactMode={compactMode} listView={listView} onListViewToggle={() => setListView((v) => !v)} />
      <CityList
        citiesByCountry={citiesByCountry}
        countries={countries}
        favoriteCities={favoriteCities}
        onToggleFavorite={onToggleFavorite}
        showWeather={true}
        refreshInterval={refreshInterval}
        revalidateInterval={revalidateInterval}
        listView={listView}
      />
    </section>
  );
}
