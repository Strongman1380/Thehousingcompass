import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Layout } from '@/components/Layout'

// Pages
import Home from '@/pages/Home'
import PHADirectory from '@/pages/PHADirectory'
import Resources from '@/pages/Resources'
import Signals from '@/pages/Signals'
import Guidance from '@/pages/Guidance'
import AdminDashboard from '@/pages/admin/Dashboard'

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/pha" element={<PHADirectory />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/signals" element={<Signals />} />
            <Route path="/guidance" element={<Guidance />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/sources" element={<AdminDashboard />} />

            {/* Fallback */}
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
