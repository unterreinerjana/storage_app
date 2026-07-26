const UMLAUT_MAP: Record<string, string> = {
  Ä: 'AE',
  Ö: 'OE',
  Ü: 'UE',
  ä: 'ae',
  ö: 'oe',
  ü: 'ue',
  ß: 'ss',
}

const COMBINING_MARK_RANGE_START = 0x0300
const COMBINING_MARK_RANGE_END = 0x036f

function stripCombiningMarks(value: string): string {
  return Array.from(value)
    .filter((char) => {
      const codePoint = char.codePointAt(0) ?? 0
      return (
        codePoint < COMBINING_MARK_RANGE_START ||
        codePoint > COMBINING_MARK_RANGE_END
      )
    })
    .join('')
}

// Vorschlag für den Raum-Code (Präfix der Karton-IDs), z.B. "Büro" -> "BUERO".
export function suggestRoomCode(name: string): string {
  const withoutUmlauts = name.replace(
    /[ÄÖÜäöüß]/g,
    (char) => UMLAUT_MAP[char] ?? char,
  )
  const withoutDiacritics = stripCombiningMarks(withoutUmlauts.normalize('NFD'))
  return withoutDiacritics.toUpperCase().replace(/[^A-Z0-9]/g, '')
}
