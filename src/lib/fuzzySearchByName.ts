import Fuse from 'fuse.js'

// Findet auch ähnliche Schreibweisen und Teile eines Namens, z.B. "Schlaf" -> "Schlafsack".
// Eine leere Suche liefert alle Einträge unverändert zurück (keine Filterung).
export function fuzzySearchByName<T extends { name: string }>(
  items: T[],
  query: string,
): T[] {
  if (query.trim() === '') return items
  // 0.3 ist empirisch der Punkt, an dem Tippfehler/Teilnamen noch gefunden
  // werden, aber unverwandte Wörter (z.B. "Schlaf" -> "Schraubenzieher") nicht
  // mehr fälschlich anschlagen.
  const fuse = new Fuse(items, { keys: ['name'], threshold: 0.3 })
  return fuse.search(query).map((result) => result.item)
}
