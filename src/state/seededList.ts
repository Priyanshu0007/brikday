import { observable, type Observable } from '@legendapp/state';
import { syncObservable } from '@legendapp/state/sync';
import { mmkvPlugin } from './plugin';

/**
 * A persisted list that shows sample items until the user has data of their own.
 *
 * Do not pass the samples to `observable()` directly: Legend State merges the saved array into
 * the initial one index by index, so deleted samples come back on the next launch.
 */
export function createSeededList<T extends { id: string }>(
  name: string,
  samples: T[],
): Observable<T[]> {
  const list$ = observable<{ id: string }[] | undefined>(undefined);
  syncObservable(list$, { persist: { name, plugin: mmkvPlugin } });

  const saved = list$.peek();
  if (!saved) {
    list$.set(samples);
  } else {
    // Versions with the merge bug may have saved the same item twice; the first one is the user's
    const unique = saved.filter((item, i) => saved.findIndex((s) => s.id === item.id) === i);
    if (unique.length < saved.length) list$.set(unique);
  }

  return list$ as unknown as Observable<T[]>;
}
