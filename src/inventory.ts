import type { Source, Book } from "./model";
export function inventory(sources: Source[]) {
  const seen = new Set<string>(),
    duplicates: string[] = [],
    unreadable: string[] = [],
    unique: Source[] = [];
  for (const s of sources) {
    const signature = s.text.trim().replace(/\s+/g, " ").toLowerCase();
    if (!signature) {
      unreadable.push(s.title);
      continue;
    }
    if (seen.has(signature)) {
      duplicates.push(s.title);
      continue;
    }
    seen.add(signature);
    unique.push(s);
  }
  const topics = new Set<string>(),
    first: Source[] = [],
    rest: Source[] = [];
  for (const s of unique) {
    if (topics.has(s.topic)) rest.push(s);
    else {
      first.push(s);
      topics.add(s.topic);
    }
  }
  return { ordered: [...first, ...rest], topics, duplicates, unreadable };
}
export function sourceThread(b: Book, s: Source) {
  let root = s;
  const seen = new Set<string>();
  while (root.replaces && !seen.has(root.id)) {
    seen.add(root.id);
    const prev = b.sources.find((v) => v.id === root.replaces);
    if (!prev) break;
    root = prev;
  }
  return root.id;
}
