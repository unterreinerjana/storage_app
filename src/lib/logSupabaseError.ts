interface PostgrestLikeError {
  message: string
  code?: string
  details?: string | null
  hint?: string | null
}

function isPostgrestLikeError(error: unknown): error is PostgrestLikeError {
  return typeof error === 'object' && error !== null && 'message' in error
}

// Gibt technische Supabase-Fehlerdetails in der Konsole aus (für Entwickler);
// die UI zeigt stattdessen eine verständliche deutsche Meldung.
export function logSupabaseError(context: string, error: unknown): void {
  if (isPostgrestLikeError(error)) {
    console.error(`[Supabase] ${context}`, {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    })
    return
  }
  console.error(`[Supabase] ${context}`, error)
}
