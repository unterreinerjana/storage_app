import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginPage } from './LoginPage'

const signInWithPasswordMock = vi.fn()

vi.mock('../../lib/supabaseClient', () => ({
  supabase: {
    auth: {
      signInWithPassword: (credentials: unknown) =>
        signInWithPasswordMock(credentials),
    },
  },
}))

describe('LoginPage', () => {
  beforeEach(() => {
    signInWithPasswordMock.mockReset()
  })

  it('zeigt eine Fehlermeldung, wenn die Anmeldung fehlschlägt', async () => {
    signInWithPasswordMock.mockResolvedValue({ error: { message: 'invalid' } })
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText(/e-mail/i), 'jana@example.com')
    await user.type(screen.getByLabelText(/passwort/i), 'falsches-passwort')
    await user.click(screen.getByRole('button', { name: /anmelden/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /fehlgeschlagen/i,
    )
  })

  it('ruft signInWithPassword mit den eingegebenen Daten auf', async () => {
    signInWithPasswordMock.mockResolvedValue({ error: null })
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText(/e-mail/i), 'jana@example.com')
    await user.type(screen.getByLabelText(/passwort/i), 'geheim123')
    await user.click(screen.getByRole('button', { name: /anmelden/i }))

    await waitFor(() => {
      expect(signInWithPasswordMock).toHaveBeenCalledWith({
        email: 'jana@example.com',
        password: 'geheim123',
      })
    })
  })
})
