import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './app/AppLayout'
import { AuthProvider } from './features/auth/AuthProvider'
import { LoginPage } from './features/auth/LoginPage'
import { RequireAuth } from './features/auth/RequireAuth'
import { BoxDetailPage } from './features/boxes/BoxDetailPage'
import { NewBoxPage } from './features/boxes/NewBoxPage'
import { CategoriesPage } from './features/categories/CategoriesPage'
import { FeedbackPage } from './features/feedback/FeedbackPage'
import { RecentActivityPage } from './features/history/RecentActivityPage'
import { NewRoomPage } from './features/rooms/NewRoomPage'
import { RoomDetailPage } from './features/rooms/RoomDetailPage'
import { RoomsPage } from './features/rooms/RoomsPage'
import { SearchPage } from './features/search/SearchPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { StartPage } from './features/start/StartPage'
import { logSupabaseError } from './lib/logSupabaseError'

// Eigener Chunk: die Scan-Bibliothek (inkl. WASM-Decoder-Unterbau) soll nicht
// auf jeder Seite mitgeladen werden, sondern erst beim tatsächlichen Scannen.
const ScanPage = lazy(() =>
  import('./features/scan/ScanPage').then((module) => ({
    default: module.ScanPage,
  })),
)

// Eigener Chunk: jsPDF bringt schwere transitive Abhängigkeiten mit
// (html2canvas, dompurify), die nur beim tatsächlichen PDF-Export gebraucht
// werden.
const QrExportPage = lazy(() =>
  import('./features/boxes/QrExportPage').then((module) => ({
    default: module.QrExportPage,
  })),
)

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) =>
      logSupabaseError(`Query ${JSON.stringify(query.queryKey)}`, error),
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) =>
      logSupabaseError(
        `Mutation ${mutation.options.mutationKey ? JSON.stringify(mutation.options.mutationKey) : mutation.mutationId}`,
        error,
      ),
  }),
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<StartPage />} />
                <Route
                  path="/scan"
                  element={
                    <Suspense fallback={<p>Lädt…</p>}>
                      <ScanPage />
                    </Suspense>
                  }
                />
                <Route path="/raeume" element={<RoomsPage />} />
                <Route path="/raeume/neu" element={<NewRoomPage />} />
                <Route path="/raeume/:roomId" element={<RoomDetailPage />} />
                <Route path="/kartons/neu" element={<NewBoxPage />} />
                <Route
                  path="/kartons/qr-export"
                  element={
                    <Suspense fallback={<p>Lädt…</p>}>
                      <QrExportPage />
                    </Suspense>
                  }
                />
                <Route path="/kartons/:boxId" element={<BoxDetailPage />} />
                <Route path="/suche" element={<SearchPage />} />
                <Route path="/kategorien" element={<CategoriesPage />} />
                <Route path="/verlauf" element={<RecentActivityPage />} />
                <Route path="/einstellungen" element={<SettingsPage />} />
                <Route path="/feedback" element={<FeedbackPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
