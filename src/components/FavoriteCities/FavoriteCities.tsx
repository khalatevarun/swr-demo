import { Text } from "@mantine/core";
import type { City } from "../../types/index.ts";
import { FavoriteChip } from "./FavoriteChip.tsx";

type FavoriteCitiesProps = {
  favoriteCities: City[];
  onRemoveFavorite: (city: City) => void;
  refreshInterval: number | null;
  revalidateInterval: number | null;
};

export function FavoriteCities({ favoriteCities, onRemoveFavorite, refreshInterval, revalidateInterval }: FavoriteCitiesProps) {
  return (
    <section style={{ textAlign: "left" }}>
      <Text size="sm" fw={600} mb="xs" style={{ letterSpacing: "-0.02em" }}>
        Favorites
      </Text>
      <div className="flex gap-2 overflow-x-auto py-1" style={{ minHeight: 56 }}>
        {favoriteCities.map((city, i) => (
          <FavoriteChip
            key={`${city.country}-${city.name}-${i}`}
            city={city}
            onRemove={onRemoveFavorite}
            refreshInterval={refreshInterval}
            revalidateInterval={revalidateInterval}
          />
        ))}
      </div>
    </section>
  );
}
