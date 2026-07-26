import type { InventoryEventType } from '../../types/database'

export function describeInventoryEvent(
  eventType: InventoryEventType,
  quantityDelta: number | null,
): string {
  const amount = quantityDelta === null ? null : Math.abs(quantityDelta)

  switch (eventType) {
    case 'added':
      return `${amount ?? ''} eingelagert`.trim()
    case 'removed':
      return `${amount ?? ''} entnommen`.trim()
    case 'corrected': {
      const sign = quantityDelta !== null && quantityDelta > 0 ? '+' : ''
      return `Korrigiert (${sign}${quantityDelta ?? ''})`
    }
    case 'moved':
      return 'Verschoben'
    case 'deleted':
      return 'Endgültig gelöscht'
  }
}
