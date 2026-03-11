import { useEffect, useRef } from "react";
import { Paper, Text, Stack } from "@mantine/core";
import type { City } from "../../types/index.ts";
import { extractWeatherData, getTempColor, hasValidTemp, NO_DATA_COLOR } from "../../utils/weather.ts";
import { useSWR } from "../../hooks/useSWR.ts";

const STATIC_CITIES: City[] = [
  { name: "New York", country: "USA" },
  { name: "Los Angeles", country: "USA" },
  { name: "Chicago", country: "USA" },
];

type StaticCityCardProps = {
  city: City;
  refreshInterval: number | null;
  revalidateInterval: number | null;
};

function StaticCityCard({ city, refreshInterval, revalidateInterval }: StaticCityCardProps) {
  const url = `/mock-weather?city=${encodeURIComponent(city.name)}&country=${encodeURIComponent(city.country)}`;
  const { data: result, error } = useSWR(url, { refreshInterval, revalidateInterval });

  const dataRef = useRef<any>(null);
  if (result) {
    dataRef.current = extractWeatherData(result);
  }
  const hasData = hasValidTemp(dataRef.current);
  const bgColor = hasData ? getTempColor(dataRef.current!.temperature) : NO_DATA_COLOR;

  return (
    <Paper
      style={{
        height: 72,
        backgroundColor: bgColor,
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        position: "relative",
        overflow: "hidden",
      }}
      radius="md"
      px="md"
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          background: "linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.05) 100%)",
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "relative", zIndex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Text size="sm" fw={500} c="white">{city.name}</Text>
        <Text size="sm" fw={600} c="white">{hasData ? `${Math.round(dataRef.current!.temperature)}°C` : "— °C"}</Text>
        {error && <Text size="xs" c="white" opacity={0.6}>—</Text>}
      </div>
    </Paper>
  );
}

type StaticTopTrackedCitiesProps = {
  refreshInterval: number | null;
  revalidateInterval: number | null;
};

export function StaticTopTrackedCities({ refreshInterval, revalidateInterval }: StaticTopTrackedCitiesProps) {
  return (
    <aside style={{ flexShrink: 0, width: 220, position: "sticky", top: "6rem" }}>
      <Text size="sm" fw={600} mb="xs" style={{ letterSpacing: "-0.02em" }}>
        Top Cities
      </Text>
      <Stack gap="xs">
        {STATIC_CITIES.map((city) => (
          <StaticCityCard
            key={city.name}
            city={city}
            refreshInterval={refreshInterval}
            revalidateInterval={revalidateInterval}
          />
        ))}
      </Stack>
    </aside>
  );
}
