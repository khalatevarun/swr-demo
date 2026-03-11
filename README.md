# SWR Demo — Data Fetching for Optimized API Calls & Smooth UX

A React demo showcasing custom **useSWR** and **useInViewport** hooks for efficient data fetching, request deduplication, and lazy loading. Built to minimize API calls and improve user experience.

## Overview

This app demonstrates:

- **Request deduplication** — Multiple components requesting the same URL share a single request
- **Stale-while-revalidate** — Show cached data immediately while fetching fresh data in the background
- **Lazy fetching** — Fetch data only when components are visible (via `useInViewport`)
- **Cache management** — Shared cache with automatic eviction when entries are unused

---

## useSWR

A custom SWR-style hook for fetching and caching data with configurable revalidation.

### Basic Usage

```tsx
const { data, error, mutate, isValidating } = useSWR(url, options);
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `url` | `string \| null` | API endpoint. Pass `null` to skip fetching (e.g. when not in viewport). |
| `options` | `SWROptions` | Optional configuration. |

### Options

| Option | Type | Description |
|--------|------|-------------|
| `revalidateInterval` | `number \| null` | Max age (ms) before data is considered stale. Fetches when stale. |
| `refreshInterval` | `number \| null` | Polling interval (ms) for background refetches. |
| `revalidateOnFocus` | `boolean` | Refetch when the tab becomes visible. |
| `revalidateOnReconnect` | `boolean` | Refetch when the browser reconnects online. |

### Return Value

| Property | Type | Description |
|----------|------|-------------|
| `data` | `any` | Response data (or `undefined` while loading). |
| `error` | `Error \| null` | Error from the last failed request. |
| `lastFetched` | `number \| null` | Timestamp of last successful fetch. |
| `isValidating` | `boolean` | `true` while a request is in flight. |
| `mutate` | `(data?: any) => void` | Manually revalidate. Pass data to optimistically update cache. |

### Example: Simple fetch

```tsx
const { data, error } = useSWR("/api/users", {
  revalidateInterval: 60000,  // Consider stale after 1 min
  refreshInterval: 30000,     // Poll every 30s
});
```

### Example: With revalidation on focus/reconnect

```tsx
const { data } = useSWR("/api/weather", {
  revalidateInterval: 60000,
  refreshInterval: 60000,
  revalidateOnFocus: true,    // Refetch when user returns to tab
  revalidateOnReconnect: true,
});
```

### Example: Manual revalidation

```tsx
const { data, mutate, isValidating } = useSWR("/api/data");
// ...
<button onClick={() => mutate()} disabled={isValidating}>
  Refresh
</button>
```

---

## useInViewport

A hook that reports whether an element is visible in the viewport. Use it to defer fetching until the user scrolls the element into view.

### Basic Usage

```tsx
const ref = useRef<HTMLDivElement>(null);
const isInView = useInViewport(ref);
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `ref` | `React.RefObject<HTMLElement \| null>` | Ref attached to the DOM element to observe. |

### Return Value

| Property | Type | Description |
|----------|------|-------------|
| `isInView` | `boolean` | `true` when the element intersects the viewport (with 30px root margin). |

### Example: Lazy fetch when in view

```tsx
const ref = useRef<HTMLDivElement>(null);
const isInView = useInViewport(ref);
const url = isInView ? `/api/item/${id}` : null;  // Only fetch when visible
const { data } = useSWR(url);
```

This pattern avoids fetching data for off-screen items, reducing API calls and improving performance for long lists.

---

## Combined Pattern: Lazy + SWR

`CityCard` uses both hooks to fetch weather only when the card is visible:

```tsx
const ref = useRef<HTMLDivElement>(null);
const isInView = useInViewport(ref);
const url = isInView ? `/mock-weather?city=${city}&country=${country}` : null;
const { data, error, mutate, isValidating } = useSWR(url, {
  revalidateInterval,
  refreshInterval,
});
```

- **Before in view**: `url` is `null` → no request.
- **When in view**: `url` is set → SWR fetches and caches.
- **When scrolled away**: Component may unmount; cache is kept and reused if the user scrolls back.

---

## Getting Started

```bash
npm install
npm run dev
```

---

## Project Structure

```
src/
├── hooks/
│   ├── useSWR.ts        # Data fetching & cache
│   └── useInViewport.ts # Intersection Observer wrapper
├── components/
│   ├── AllCities/       # Uses useSWR + useInViewport (lazy fetch)
│   ├── FavoriteCities/  # Uses useSWR + revalidateOnFocus
│   └── TopTrackedCities/# Uses useSWR (eager fetch)
```
