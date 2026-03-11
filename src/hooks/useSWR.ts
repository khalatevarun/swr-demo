import { useCallback, useEffect, useSyncExternalStore } from "react";

type SWROptions = {
    revalidateInterval: number | null;
    refreshInterval: number | null;
    revalidateOnFocus?: boolean;
    revalidateOnReconnect?: boolean;
}

type StoreEntry = {
    data: any | null;
    error: Error | null;
    lastFetched: number | null;
    isValidating: boolean;
    revalidateOnFocus: boolean;
    revalidateOnReconnect: boolean;
    listeners: Set<() => void>;
    referenceCount: number;
    droppedAt: number | null;
}

type RequestState = {
    promise: Promise<unknown>;
    abortController: AbortController;
};

const EMPTY_STATE = {
    data: null,
    error: null,
    lastFetched: null,
    isValidating: false,
};

// single cache store, shared across all components
const store = new Map<string, StoreEntry>();

// internal to the hook's state management
const requestState = new Map<string, RequestState>();


// register the callback and increment the referenceCount
const subscribe = (url: string | null, fn: () => void, options?: SWROptions) => {
    if (!url) return () => { };

    const existing = store.get(url);
    const { revalidateOnFocus = false, revalidateOnReconnect = false } = options ?? {};
    if (!existing) { 
        store.set(url, {
            ...EMPTY_STATE,
            referenceCount: 1,
            droppedAt: null,
            revalidateOnFocus,
            revalidateOnReconnect,
            listeners: new Set([fn]),
        });
    } else { 
        existing.listeners.add(fn);
        store.set(url, {
            ...existing,
            referenceCount: existing.referenceCount + 1,
            droppedAt: null,
            revalidateOnFocus,
            revalidateOnReconnect,
        });
    }
    return () => {
        // remove the callback, decrement the referenCount, set droppedAt if referenceCount is 0
        const entry = store.get(url);
        if (entry) {
            entry.listeners.delete(fn);
            const newCount = entry.referenceCount - 1;
            store.set(url, {
                ...entry,
                referenceCount: newCount,
                droppedAt: newCount === 0 ? Date.now() : null,
            });
        }
    }
}

// execurte the callbacks for all components subscribed to this key, to schedule a re-render
const notify = (url: string) => {
    store.get(url)?.listeners.forEach(fn => fn());
}

// returns the lateste state of the key in the cache store
const getSnapshot = (url: string | null) => {
    if (!url || !store.has(url)) return EMPTY_STATE;
    return store.get(url)!;
}


const fetchData = (url: string, force: boolean = false, priority: RequestPriority = 'auto') => {

    if (!url) return; 

    const entry = store.get(url);

    // not a force request and no components are subscribed to this key - no subscribers
    if (!force && (!entry || entry.referenceCount === 0)) return; 

    // not a force request and there is an in-flight request - deduplication
    if (!force && requestState.has(url)) return; 

    const abortController = new AbortController();
    requestState.get(url)?.abortController.abort(); // abort the previous request if it exists, before starting a new one

    if (entry) {
        store.set(url, { ...entry, isValidating: true });
    }
    notify(url); // notify all subscribers(components) about isValidating state change

    const promise = fetch(url, { signal: abortController.signal, priority })
        .then(res => res.json())
        .then(data => {
            const entry = store.get(url);
            if (entry) {
                store.set(url, {
                    ...entry,
                    data,
                    error: null,
                    lastFetched: Date.now(),
                    isValidating: false,
                });
            }
        })
        .catch(error => {
            const entry = store.get(url);
            if (!entry) return; // If no entry exists yet

            if (error.name === "AbortError") {
                store.set(url, { ...entry, isValidating: false }); // dont set error, reset isValidating
            } else {
                store.set(url, { ...entry, error: error, isValidating: false }); // set the error, reset isValidating
            }
        })
        .finally(() => {
            const current = requestState.get(url);
            if (current?.promise === promise) {
                requestState.delete(url); // stop tracking the request since promise is resolved/rejected
            }
            notify(url); // notify all subscribers(components) about the new state (success/error)
        });

    requestState.set(url, { promise, abortController });
}


export function useSWR(url: string | null, options?: SWROptions) {

    // register the onStoreChange callback(responsible for scheduling a re-render for components)
    // to the listeners map in cache store and set metadata
    const subscribeToKey = useCallback(
        (onStoreChange: () => void) => subscribe(url, onStoreChange, options),
        [url, options?.revalidateOnFocus, options?.revalidateOnReconnect]
    );

    const { data, error, lastFetched, isValidating } = useSyncExternalStore(subscribeToKey, () => getSnapshot(url));


    // mutate the data immediately if provided, force a fresh request regardless
    const mutate = (data?: any) => {
        if (data !== null && data !== undefined) {
            const entry = store.get(url!);
            if (entry) {
                store.set(url!, {
                    ...entry,
                    data,
                    lastFetched: Date.now(),
                    isValidating: false,
                });
                notify(url!);
            }
        }

        fetchData(url!, true);
    }

    useEffect(() => {
        if (!url) return;

        let interval: number | undefined = undefined;

        const { revalidateInterval, refreshInterval } = options ?? {};

        const revalidate = revalidateInterval ?? Infinity;
        const entry = store.get(url);
        const isStale = !entry || (entry.lastFetched !== null && Date.now() - entry.lastFetched >= revalidate);
        
        // fetch the data only if its stale or never fetched before
        if (!entry || entry.lastFetched === null || isStale) {
            fetchData(url);
        }

        // poll the api
        if (refreshInterval) {
            interval = setInterval(() => {
                fetchData(url, false, "low");
            }, refreshInterval);
        }

        return () => {
            // clear the interval and abort in-flight request if any
            clearInterval(interval);
            requestState.get(url)?.abortController.abort();
        }
    }, [url, options?.revalidateInterval, options?.refreshInterval]);


    return { data, error, lastFetched, isValidating, mutate };
}


// attach listeners for revalidation on focus and reconnect

window.addEventListener("online", () => {
    store.forEach((entry, url) => {
        if (entry.revalidateOnReconnect) fetchData(url);
    });
});

window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
        store.forEach((entry, url) => {
            if (entry.revalidateOnFocus) fetchData(url);
        });
    }
});

const INTERVAL = 1000000;
const EXPIRATION_TIME = 30000;

// evict the entries from the cache store 
window.setInterval(() => {
    const keysToDelete: string[] = [];
    store.forEach((entry, key) => {
        if (entry.referenceCount === 0 && entry.droppedAt !== null && Date.now() - entry.droppedAt > EXPIRATION_TIME) {
            keysToDelete.push(key);
        }
    });
    // abort, drop from requestState and cache store
    keysToDelete.forEach(key => {
        const current = requestState.get(key);
        if (current) {
            current.abortController.abort();
        }
        requestState.delete(key);
        store.delete(key);
    });
}, INTERVAL);
