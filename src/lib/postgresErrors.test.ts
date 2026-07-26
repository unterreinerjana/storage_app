import { describe, expect, it } from 'vitest'
import { isForeignKeyViolation, isUniqueViolation } from './postgresErrors'

describe('isUniqueViolation', () => {
  it('erkennt den Postgres-Code für Unique-Verletzungen', () => {
    expect(isUniqueViolation({ code: '23505' })).toBe(true)
  })

  it('lehnt andere Fehlercodes ab', () => {
    expect(isUniqueViolation({ code: '23503' })).toBe(false)
  })

  it('kommt mit null, undefined und Fehlern ohne code klar', () => {
    expect(isUniqueViolation(null)).toBe(false)
    expect(isUniqueViolation(undefined)).toBe(false)
    expect(isUniqueViolation(new Error('irgendein Fehler'))).toBe(false)
  })
})

describe('isForeignKeyViolation', () => {
  it('erkennt den Postgres-Code für Fremdschlüssel-Verletzungen', () => {
    expect(isForeignKeyViolation({ code: '23503' })).toBe(true)
  })

  it('lehnt andere Fehlercodes ab', () => {
    expect(isForeignKeyViolation({ code: '23505' })).toBe(false)
  })

  it('kommt mit null, undefined und Fehlern ohne code klar', () => {
    expect(isForeignKeyViolation(null)).toBe(false)
    expect(isForeignKeyViolation(undefined)).toBe(false)
    expect(isForeignKeyViolation(new Error('irgendein Fehler'))).toBe(false)
  })
})
