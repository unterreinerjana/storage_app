import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

interface AuthContextValue {
  session: Session | null
  loading: boolean
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth muss innerhalb von AuthProvider verwendet werden.')
  }
  return context
}
