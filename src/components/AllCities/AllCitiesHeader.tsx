import { Group, Text, Badge, ActionIcon, Tooltip } from "@mantine/core";

type AllCitiesHeaderProps = {
  compactMode: boolean;
  listView: boolean;
  onListViewToggle: () => void;
};

export function AllCitiesHeader({ compactMode, listView, onListViewToggle }: AllCitiesHeaderProps) {
  return (
    <Group justify="space-between" align="center" mb="md">
      <Group gap="xs" align="center">
        <Text size="lg" fw={600} style={{ letterSpacing: "-0.02em" }}>
          All Cities
        </Text>
        {compactMode && (
          <Badge variant="light" color="blue" size="sm">
            6 USA cities
          </Badge>
        )}
      </Group>
      <Tooltip label={listView ? "Grid view" : "List view"} withArrow>
        <ActionIcon variant="subtle" color="gray" size="sm" onClick={onListViewToggle} aria-label="Toggle layout">
          {listView ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="1" y="1" width="6" height="6" rx="1" />
              <rect x="9" y="1" width="6" height="6" rx="1" />
              <rect x="1" y="9" width="6" height="6" rx="1" />
              <rect x="9" y="9" width="6" height="6" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="1" y1="4" x2="15" y2="4" />
              <line x1="1" y1="8" x2="15" y2="8" />
              <line x1="1" y1="12" x2="15" y2="12" />
            </svg>
          )}
        </ActionIcon>
      </Tooltip>
    </Group>
  );
}
