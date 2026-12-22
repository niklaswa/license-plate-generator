import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** False while the static HTML is shown, true once the browser took over. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
