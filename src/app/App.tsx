import { useState, useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from '@/contexts/theme.context'
import { RoutePage } from '@/pages/RoutePage'
import { SharedRoutePage } from '@/pages/SharedRoutePage'
import { FleetPage } from '@/pages/FleetPage'
import { Toaster } from '@/shared/ui/toaster'
import './App.css'

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 1000 * 60 * 5,
        },
    },
})

function App() {
    const [pathname, setPathname] = useState(window.location.pathname)

    useEffect(() => {
        const handleLocationChange = () => {
            setPathname(window.location.pathname)
        }

        window.addEventListener('popstate', handleLocationChange)

        const originalPushState = window.history.pushState
        window.history.pushState = function (...args) {
            originalPushState.apply(window.history, args)
            handleLocationChange()
        }

        return () => {
            window.removeEventListener('popstate', handleLocationChange)
            window.history.pushState = originalPushState
        }
    }, [])

    const isSharedRoute = pathname.startsWith('/route/')
    const isFleetPage = pathname === '/fleet' || pathname.startsWith('/fleet/')

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider defaultTheme="light">
                <div className="min-h-screen bg-background text-foreground">
                    {isSharedRoute ? (
                        <SharedRoutePage />
                    ) : isFleetPage ? (
                        <FleetPage />
                    ) : (
                        <RoutePage />
                    )}
                    <Toaster />
                </div>
            </ThemeProvider>
        </QueryClientProvider>
    )
}

export default App

