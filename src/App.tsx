import { useEffect, useState } from "react";
import { ActionIcon, Tooltip, Group } from "@mantine/core";
import type { City } from "./types/index.ts";
import { AllCities, FavoriteCities, TopTrackedCities, StaticTopTrackedCities } from "./components/index.ts";
import { SettingsPanel, VALID_INTERVAL_VALUES, type SectionIntervals } from "./components/SettingsPanel.tsx";
import cities from "../cities.json";
import "./App.css";

const FAVORITES_STORAGE_KEY = "favorite-cities";
const SETTINGS_STORAGE_KEY = "app-settings";

const DEFAULT_INTERVALS: SectionIntervals = { refreshInterval: null, revalidateInterval: null };

type AppSettings = {
  showFavorites: boolean;
  showTopTracked: boolean;
  topTrackedDynamic: boolean;
  compactMode: boolean;
  favIntervals: SectionIntervals;
  allCitiesIntervals: SectionIntervals;
  topTrackedIntervals: SectionIntervals;
};

function loadFavorites(): City[] {
  try {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function sanitizeIntervals(si: SectionIntervals): SectionIntervals {
  return {
    refreshInterval: VALID_INTERVAL_VALUES.has(si.refreshInterval) ? si.refreshInterval : null,
    revalidateInterval: VALID_INTERVAL_VALUES.has(si.revalidateInterval) ? si.revalidateInterval : null,
  };
}

function loadSettings(): AppSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const defaults = defaultSettings();
      return {
        ...defaults,
        ...parsed,
        favIntervals: sanitizeIntervals(parsed.favIntervals ?? defaults.favIntervals),
        allCitiesIntervals: sanitizeIntervals(parsed.allCitiesIntervals ?? defaults.allCitiesIntervals),
        topTrackedIntervals: sanitizeIntervals(parsed.topTrackedIntervals ?? defaults.topTrackedIntervals),
      };
    }
  } catch {}
  return defaultSettings();
}

function defaultSettings(): AppSettings {
  return {
    showFavorites: true,
    showTopTracked: false,
    topTrackedDynamic: false,
    compactMode: true,
    favIntervals: DEFAULT_INTERVALS,
    allCitiesIntervals: DEFAULT_INTERVALS,
    topTrackedIntervals: DEFAULT_INTERVALS,
  };
}

function App() {
  const [favoriteCities, setFavoriteCities] = useState<City[]>(loadFavorites);

  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const { showFavorites, showTopTracked, topTrackedDynamic, compactMode, favIntervals, allCitiesIntervals, topTrackedIntervals } = settings;

  const updateSettings = (patch: Partial<AppSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteCities));
  }, [favoriteCities]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const toggleFavorite = (city: City) => {
    setFavoriteCities((prev) => {
      const exists = prev.some((c) => c.name === city.name && c.country === city.country);
      return exists ? prev.filter((c) => !(c.name === city.name && c.country === city.country)) : [...prev, city];
    });
  };

  return (
    <div className="app-layout">
      <Group justify="flex-end" gap="xs" mb="xs">
        <Tooltip label={showFavorites ? "Hide Favorites" : "Show Favorites"} position="bottom">
          <ActionIcon
            variant={showFavorites ? "filled" : "subtle"}
            color="blue"
            size="sm"
            onClick={() => updateSettings({ showFavorites: !showFavorites })}
            aria-label="Toggle favorites"
          >
            ★
          </ActionIcon>
        </Tooltip>
        <Tooltip label={compactMode ? "Show all cities" : "Show 6 USA cities"} position="bottom">
          <ActionIcon
            variant={compactMode ? "filled" : "subtle"}
            color="grape"
            size="sm"
            onClick={() => updateSettings({ compactMode: !compactMode })}
            aria-label="Toggle compact city list"
          >
            ◈
          </ActionIcon>
        </Tooltip>
        {/* <Tooltip label={showTopTracked ? "Hide sidebar" : "Show sidebar"} position="bottom">
          <ActionIcon
            variant={showTopTracked ? "filled" : "subtle"}
            color="teal"
            size="sm"
            onClick={() => updateSettings({ showTopTracked: !showTopTracked })}
            aria-label="Toggle top tracked sidebar"
          >
            ⊞
          </ActionIcon>
        </Tooltip> */}
        {/* {showTopTracked && (
          <Tooltip label={topTrackedDynamic ? "Switch to static (hardcoded)" : "Switch to dynamic (API)"} position="bottom">
            <ActionIcon
              variant={topTrackedDynamic ? "filled" : "subtle"}
              color="orange"
              size="sm"
              onClick={() => updateSettings({ topTrackedDynamic: !topTrackedDynamic })}
              aria-label="Toggle top tracked mode"
            >
              ⟳
            </ActionIcon>
          </Tooltip>
        )} */}
        <SettingsPanel
          favIntervals={favIntervals}
          onFavChange={(v) => updateSettings({ favIntervals: v })}
          allCitiesIntervals={allCitiesIntervals}
          onAllCitiesChange={(v) => updateSettings({ allCitiesIntervals: v })}
        />
      </Group>

      {showFavorites && (
        <header className="favorites-header">
          <FavoriteCities
            favoriteCities={favoriteCities}
            onRemoveFavorite={toggleFavorite}
            refreshInterval={favIntervals.refreshInterval}
            revalidateInterval={favIntervals.revalidateInterval}
          />
        </header>
      )}

      <main className="app-main">
        <div className="app-main-content">
          <AllCities
            allCities={cities}
            favoriteCities={favoriteCities}
            onToggleFavorite={toggleFavorite}
            refreshInterval={allCitiesIntervals.refreshInterval}
            revalidateInterval={allCitiesIntervals.revalidateInterval}
            compactMode={compactMode}
          />
        </div>
        {showTopTracked && (
          topTrackedDynamic
            ? <TopTrackedCities
                refreshInterval={topTrackedIntervals.refreshInterval}
                revalidateInterval={topTrackedIntervals.revalidateInterval}
              />
            : <StaticTopTrackedCities
                refreshInterval={topTrackedIntervals.refreshInterval}
                revalidateInterval={topTrackedIntervals.revalidateInterval}
              />
        )}
      </main>
    </div>
  );
}

export default App;
