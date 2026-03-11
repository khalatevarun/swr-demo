import { useRef } from "react";
import { Paper, ActionIcon, Text, Group } from "@mantine/core";
import type { City } from "../../types/index.ts";
import { extractWeatherData, getTempColor, hasValidTemp, NO_DATA_COLOR } from "../../utils/weather.ts";
import { StarIcon } from "./StarIcon.tsx";
import { useSWR } from "../../hooks/useSWR.ts";
import useInViewport from "../../hooks/useInViewport.ts";

type CityCardProps = {
  city: City;
  isFavorite: boolean;
  onToggleFavorite: (city: City) => void;
  expanded: boolean;
  refreshInterval: number | null;
  revalidateInterval: number | null;
};

function RefreshIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}

export function CityCard({ city, isFavorite, onToggleFavorite, expanded, refreshInterval, revalidateInterval }: CityCardProps) {
  const coords = city.coordinates;
  const dataRef = useRef<any>(null);
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInViewport(ref);
  const url = isInView ? `/mock-weather?city=${encodeURIComponent(city.name)}&country=${encodeURIComponent(city.country)}` : null;
  const { data: result, error, mutate, isValidating } = useSWR(url, { revalidateInterval, refreshInterval });
  
  if (result) {
    dataRef.current = extractWeatherData(result ?? {});
  }

  const hasData = hasValidTemp(dataRef.current);
  const bgColor = expanded ? (hasData ? getTempColor(dataRef.current!.temperature) : NO_DATA_COLOR) : undefined;

  return (
    <Paper
      ref={ref}
      style={{
        height: 80,
        width: "100%",
        backgroundColor: bgColor,
        backdropFilter: expanded ? "blur(16px)" : undefined,
        WebkitBackdropFilter: expanded ? "blur(16px)" : undefined,
        position: "relative",
        overflow: "hidden",
        transition: "transform 0.2s ease",
        cursor: "default",
      }}
      radius="md"
      px="sm"
      className="hover:-translate-y-0.5"
    >
      {expanded && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            background: "linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.05) 100%)",
            pointerEvents: "none",
          }}
        />
      )}
      <Group justify="space-between" align="center" h="100%" style={{ position: "relative", zIndex: 1 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text size="sm" fw={500} c={expanded ? "white" : undefined} truncate>
            {city.name}
          </Text>
          {expanded && coords && (
            <div>
              {error && <Text size="xs" c="red.3">Failed</Text>}
              <Text size="sm" fw={600} c="white">
                {hasData ? `${Math.round(dataRef.current!.temperature)}°C` : "— °C"}
              </Text>
            </div>
          )}
        </div>
        <Group gap={4} align="center">
          {expanded && isInView && (
            <ActionIcon
              variant="transparent"
              color="white"
              size="sm"
              onClick={() => mutate()}
              aria-label="Refresh"
              style={{ opacity: 0.75, animation: isValidating ? 'spin 0.8s linear infinite' : 'none' }}
            >
              <RefreshIcon />
            </ActionIcon>
          )}
          <ActionIcon
            variant="transparent"
            color={isFavorite ? "yellow" : "gray"}
            size="sm"
            onClick={() => onToggleFavorite(city)}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <StarIcon filled={isFavorite} />
          </ActionIcon>
        </Group>
      </Group>
    </Paper>
  );
}
