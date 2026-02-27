import { useEffect, useState } from 'react'
import { DriverRouteView } from '@/features/routing'
import { routeSharingService, type SharedRoute } from '@/features/routing'
import { Card, CardContent } from '@/shared/ui/card'
import { AlertCircle } from 'lucide-react'

export function SharedRoutePage() {
    const [sharedRoute, setSharedRoute] = useState<SharedRoute | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const pathParts = window.location.pathname.split('/')
        const routeId = pathParts[pathParts.length - 1]

        if (routeId && routeId !== 'route') {
            const route = routeSharingService.getSharedRoute(routeId)
            if (route) {
                setSharedRoute(route)
                routeSharingService.setCurrentTrackingRoute(routeId)
            } else {
                setError('Rota não encontrada')
            }
        } else {
            setError('ID da rota não fornecido')
        }
        setLoading(false)
    }, [])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Carregando rota...</p>
                </div>
            </div>
        )
    }

    if (error || !sharedRoute) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <Card className="max-w-md w-full border-0 shadow-lg">
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                            <h2 className="text-xl font-bold text-slate-900 mb-2">Rota não encontrada</h2>
                            <p className="text-slate-600">
                                {error || 'A rota solicitada não existe ou foi removida.'}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return <DriverRouteView sharedRoute={sharedRoute} />
}

