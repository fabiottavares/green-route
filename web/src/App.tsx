import { QueryClientProvider } from '@tanstack/react-query'
import { AppShell } from '@/components/layout/AppShell'
import { queryClient } from '@/lib/query-client'
import { HomePage } from '@/pages/HomePage'

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell>
        <HomePage />
      </AppShell>
    </QueryClientProvider>
  )
}
