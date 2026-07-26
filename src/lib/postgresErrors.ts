// SQLSTATE-Codes, siehe https://www.postgresql.org/docs/current/errcodes-appendix.html
const UNIQUE_VIOLATION = '23505'
const FOREIGN_KEY_VIOLATION = '23503'

function hasErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  )
}

// z.B. doppelter Raum-Code (unique(rooms.code)).
export function isUniqueViolation(error: unknown): boolean {
  return hasErrorCode(error, UNIQUE_VIOLATION)
}

// z.B. Kategorie löschen, die noch von einem Produkt referenziert wird.
export function isForeignKeyViolation(error: unknown): boolean {
  return hasErrorCode(error, FOREIGN_KEY_VIOLATION)
}
