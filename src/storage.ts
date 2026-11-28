import { uid, now, type Book } from "./model";
let opened: Promise<IDBDatabase> | undefined;
const database = () =>
  (opened ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("termleaf-notebooks", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("library");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
export async function read<T>(key: string): Promise<T | undefined> {
  const d = await database();
  return new Promise((ok, no) => {
    const q = d.transaction("library").objectStore("library").get(key);
    q.onsuccess = () => ok(q.result);
    q.onerror = () => no(q.error);
  });
}
export async function put(key: string, value: unknown) {
  const d = await database();
  return new Promise<void>((ok, no) => {
    const t = d.transaction("library", "readwrite");
    t.objectStore("library").put(value, key);
    t.oncomplete = () => ok();
    t.onabort = t.onerror = () => no(t.error);
  });
}
export function changed(b: Book) {
  b.ancestors = [...b.ancestors.slice(-255), b.change];
  b.change = uid();
  b.rev++;
  b.edited = now();
}
export async function hash(data: Uint8Array) {
  return [
    ...new Uint8Array(
      await crypto.subtle.digest("SHA-256", new Uint8Array(data)),
    ),
  ]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}
export const bytes = (s: string) => new TextEncoder().encode(s);
export function base64(arr: Uint8Array) {
  let v = "";
  for (let i = 0; i < arr.length; i += 8192)
    v += String.fromCharCode(...arr.subarray(i, i + 8192));
  return btoa(v);
}
export const unbase = (s: string) =>
  Uint8Array.from(atob(s), (v) => v.charCodeAt(0));

type LibraryState = { books: Book[]; active: string; started: boolean };
export async function commitLibrary(state: LibraryState) {
  const d = await database();
  return new Promise<Book[]>((ok, no) => {
    const t = d.transaction("library", "readwrite");
    const store = t.objectStore("library");
    const get = store.get("state");
    let added: Book[] = [];
    get.onsuccess = () => {
      const existing = (get.result as LibraryState | undefined)?.books || [];
      const incoming = state.books.find((b) => b.id === state.active)!;
      let next = existing.slice();
      const index = next.findIndex((b) => b.id === incoming.id);
      if (index < 0) next.push(incoming);
      else {
        const old = next[index];
        if (
          old.change !== incoming.change &&
          !incoming.ancestors.includes(old.change)
        ) {
          if (old.ancestors.includes(incoming.change)) {
            store.put({ ...state, books: next }, "state");
            return;
          }
          if (!next.some((x) => x.id !== old.id && x.change === old.change)) {
            const fork = {
              ...old,
              id: uid(),
              title: old.title + " (other edit)",
            };
            next.push(fork);
            added.push(fork);
          }
        }
        next[index] = incoming;
      }
      store.put({ ...state, books: next }, "state");
      added.push(
        ...existing.filter((x) => !state.books.some((b) => b.id === x.id)),
      );
    };
    t.oncomplete = () => ok(added);
    t.onerror = t.onabort = () => no(t.error);
  });
}

export async function readPrefix<T>(prefix: string): Promise<T[]> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const q = db
      .transaction("library")
      .objectStore("library")
      .getAll(IDBKeyRange.bound(prefix, prefix + "\uffff"));
    q.onsuccess = () => resolve(q.result);
    q.onerror = () => reject(q.error);
  });
}
export async function putRecords(records: (readonly [string, unknown])[]) {
  const db = await database();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("library", "readwrite");
    const store = tx.objectStore("library");
    for (const [key, value] of records) store.put(value, key);
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}
export async function updateRecord<T>(
  key: string,
  update: (old: T | undefined) => T,
) {
  const db = await database();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("library", "readwrite");
    const store = tx.objectStore("library");
    const q = store.get(key);
    q.onsuccess = () => {
      try {
        store.put(update(q.result), key);
      } catch (e) {
        tx.abort();
        reject(e);
      }
    };
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}
