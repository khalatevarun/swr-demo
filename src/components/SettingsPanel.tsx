import { useState } from "react";
import { ActionIcon, Paper, Popover, Slider, Stack, Text, Button, Tooltip } from "@mantine/core";

export type SectionIntervals = {
  refreshInterval: number | null;
  revalidateInterval: number | null;
};

type SettingsPanelProps = {
  favIntervals: SectionIntervals;
  onFavChange: (v: SectionIntervals) => void;
  allCitiesIntervals: SectionIntervals;
  onAllCitiesChange: (v: SectionIntervals) => void;
};

type SectionProps = {
  label: string;
  intervals: SectionIntervals;
  onChange: (v: SectionIntervals) => void;
};

const MARKS = [
  { value: null, label: "Off" },
  { value: 250, label: "0.2s" },
  { value: 1000, label: "1s" },
  { value: 2000, label: "2s" },
  { value: 5000, label: "5s" },
  { value: 60000, label: "1m" },
];

export const VALID_INTERVAL_VALUES = new Set<number | null>(MARKS.map((m) => m.value));

function msToLabel(ms: number | null): string {
  if (ms === null) return "Off";
  const mark = MARKS.find((m) => m.value === ms);
  if (mark) return mark.label;
  return ms >= 60000 ? `${ms / 60000}m` : ms < 1000 ? `${ms}ms` : `${ms / 1000}s`;
}

const SLIDER_VALUES = MARKS.map((m) => m.value);

function msToIndex(ms: number | null): number {
  const idx = SLIDER_VALUES.indexOf(ms);
  return idx === -1 ? 0 : idx;
}

function indexToMs(idx: number): number | null {
  return SLIDER_VALUES[idx] ?? null;
}

const SLIDER_MARKS = MARKS.map((m, i) => ({ value: i, label: m.label }));

function IntervalSection({ label, intervals, onChange }: SectionProps) {
  return (
    <Stack gap="sm">
      <Text size="xs" fw={600} tt="uppercase" c="dimmed" style={{ letterSpacing: "0.06em" }}>
        {label}
      </Text>
      <div>
        <Text size="xs" c="dimmed" mb={6}>
          Refresh — <strong>{msToLabel(intervals.refreshInterval)}</strong>
        </Text>
        <Slider
          value={msToIndex(intervals.refreshInterval)}
          min={0}
          max={SLIDER_VALUES.length - 1}
          step={1}
          marks={SLIDER_MARKS}
          label={null}
          size="xs"
          mb="lg"
          onChange={(idx) => onChange({ ...intervals, refreshInterval: indexToMs(idx) })}
        />
      </div>
      <div>
        <Text size="xs" c="dimmed" mb={6}>
          Revalidate — <strong>{msToLabel(intervals.revalidateInterval)}</strong>
        </Text>
        <Slider
          value={msToIndex(intervals.revalidateInterval)}
          min={0}
          max={SLIDER_VALUES.length - 1}
          step={1}
          marks={SLIDER_MARKS}
          label={null}
          size="xs"
          mb="lg"
          onChange={(idx) => onChange({ ...intervals, revalidateInterval: indexToMs(idx) })}
        />
      </div>
    </Stack>
  );
}

export function SettingsPanel({
  favIntervals,
  onFavChange,
  allCitiesIntervals,
  onAllCitiesChange,
}: SettingsPanelProps) {
  const [opened, setOpened] = useState(false);

  const clearStorage = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-end"
      withArrow
      shadow="md"
      width={280}
    >
      <Popover.Target>
        <Tooltip label="Settings" position="bottom">
          <ActionIcon
            variant={opened ? "filled" : "subtle"}
            color="gray"
            size="sm"
            onClick={() => setOpened((o) => !o)}
            aria-label="Toggle settings"
          >
            ⚙
          </ActionIcon>
        </Tooltip>
      </Popover.Target>
      <Popover.Dropdown>
        <Paper p="md">
          <Stack gap="md">
            <IntervalSection label="Favorites" intervals={favIntervals} onChange={onFavChange} />
            <IntervalSection label="All Cities" intervals={allCitiesIntervals} onChange={onAllCitiesChange} />
            <Button variant="light" color="red" size="xs" fullWidth onClick={clearStorage}>
              Clear local storage
            </Button>
          </Stack>
        </Paper>
      </Popover.Dropdown>
    </Popover>
  );
}
