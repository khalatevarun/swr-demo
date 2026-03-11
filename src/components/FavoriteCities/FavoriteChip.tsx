import { Paper, ActionIcon, Text, Group } from "@mantine/core";
import type { City } from "../../types/index.ts";
import { extractWeatherData, getTempColor, hasValidTemp, NO_DATA_COLOR } from "../../utils/weather.ts";
import { useSWR } from "../../hooks/useSWR.ts";

type FavoriteChipProps = {
  city: City;
  onRemove: (city: City) => void;
  refreshInterval: number | null;
  revalidateInterval: number | null;
};

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function FavoriteChip({ city, onRemove, refreshInterval, revalidateInterval }: FavoriteChipProps) {
  const url = `/mock-weather?city=${encodeURIComponent(city.name)}&country=${encodeURIComponent(city.country)}`;
  const { data: result, error } = useSWR(url, { refreshInterval, revalidateInterval, revalidateOnFocus: true, revalidateOnReconnect: true });

  const data = extractWeatherData(result ?? {});
  const hasData = hasValidTemp(data);
  const coords = city.coordinates;

  const bgColor = hasData ? getTempColor(data!.temperature) : NO_DATA_COLOR;

  return (
    <Paper
      style={{
        width: 160,
        height: 56,
        backgroundColor: bgColor,
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        flexShrink: 0,
        position: "relative",
        overflow: "hidden",
      }}
      radius="xl"
      px="md"
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.02) 100%)",
          pointerEvents: "none",
        }}
      />
      <Group justify="space-between" align="center" h="100%" style={{ position: "relative", zIndex: 1 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text size="xs" fw={500} c="white" truncate>
            {city.name}, {city.country}
          </Text>
          {coords && (
            <Text size="xs" fw={600} c="white">
              {error ? "—" : hasData ? `${Math.round(data!.temperature)}°C` : "— °C"}
            </Text>
          )}
        </div>
        <ActionIcon
          variant="transparent"
          color="white"
          size="xs"
          onClick={() => onRemove(city)}
          aria-label="Remove from favorites"
          style={{ opacity: 0.8 }}
        >
          <CloseIcon />
        </ActionIcon>
      </Group>
    </Paper>
  );
}
