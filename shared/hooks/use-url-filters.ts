"use client";

import { useSyncExternalStore } from "react";

function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("portfolio:filters", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("portfolio:filters", refresh);
  };
}

// Keep the unfiltered catalog in the static HTML. Read the shared URL on hydration.
export function useUrlFilters() {
  const search = useSyncExternalStore(
    subscribe,
    () => location.search,
    () => "",
  );
  const params = new URLSearchParams(search);

  function update(changes: Record<string, string>) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href === location.href) return;
    // Typing should not leave one history entry per character.
    if (Object.keys(changes).length === 1 && "q" in changes)
      history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    window.dispatchEvent(new Event("portfolio:filters"));
  }

  return { params, update };
}
