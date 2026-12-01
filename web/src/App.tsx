import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { useEffect } from 'react'
import { onUnauthorized } from '@/api'
import { queryClient } from '@/lib/query-client'
import { redirectToLoginIfProtected, router } from '@/router'

export function App() {
  useEffect(() => onUnauthorized(redirectToLoginIfProtected), [])

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
