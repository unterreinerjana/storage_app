// Kartons-IDs sind immer Großbuchstaben (z.B. "KELLER-001"); Nutzereingaben
// (Tastatur oder QR-Rohwert) werden vereinheitlicht, bevor sie nachgeschlagen werden.
export function normalizeBoxId(input: string): string {
  return input.trim().toUpperCase()
}
