import type { Session } from '@supabase/supabase-js'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AuthContext } from './AuthContext'
import { RequireAuth } from './RequireAuth'

function renderWithAuth(value: { session: Session | null; loading: boolean }) {
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={['/geschuetzt']}>
        <Routes>
          <Route path="/login" element={<p>Login-Seite</p>} />
          <Route element={<RequireAuth />}>
            <Route path="/geschuetzt" element={<p>Geschützter Inhalt</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('RequireAuth', () => {
  it('zeigt einen Ladehinweis, solange der Session-Status unbekannt ist', () => {
    renderWithAuth({ session: null, loading: true })
    expect(screen.getByText(/lädt/i)).toBeInTheDocument()
  })

  it('leitet zur Login-Seite um, wenn keine Session vorhanden ist', () => {
    renderWithAuth({ session: null, loading: false })
    expect(screen.getByText('Login-Seite')).toBeInTheDocument()
  })

  it('rendert den geschützten Inhalt, wenn eine Session vorhanden ist', () => {
    renderWithAuth({ session: {} as Session, loading: false })
    expect(screen.getByText('Geschützter Inhalt')).toBeInTheDocument()
  })
})
