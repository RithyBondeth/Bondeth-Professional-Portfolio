import type { Run } from "../components/run-history";

export type Version<T> = { revision: number; name: string; run: Run<T> };
type Library<T> = { next: number; versions: Version<T>[] };
type Change<T> = { name: string; run: Run<T> } | { remove: number };

// Each change reads and writes under one IndexedDB transaction, including
// revision allocation across tabs. Never evict an earlier version silently.
export async function versions<T>(key: string, change?: Change<T>) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("portfolio-lab-versions", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("libraries");
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(Error("blocked"));
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise<Version<T>[]>((resolve, reject) => {
      const tx = db.transaction("libraries", change ? "readwrite" : "readonly");
      const store = tx.objectStore("libraries");
      const request = store.get(key);
      let library: Library<T>;
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => resolve(library.versions);
      request.onsuccess = () => {
        library = request.result ?? { next: 1, versions: [] };
        if (!change) return;
        if ("remove" in change)
          library.versions = library.versions.filter(
            (item) => item.revision !== change.remove,
          );
        else {
          if (library.versions.length >= 20) {
            tx.abort();
            return;
          }
          library.versions.unshift({ ...change, revision: library.next++ });
        }
        store.put(library, key);
      };
    });
  } finally {
    db.close();
  }
}
