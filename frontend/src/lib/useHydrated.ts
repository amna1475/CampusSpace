"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False in server-rendered HTML, true once React has attached its event handlers.
 * Buttons stay disabled until then, because a click before that would be lost.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
