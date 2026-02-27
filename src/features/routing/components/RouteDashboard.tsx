import { useState, useCallback } from 'react'
import { RouteForm } from './RouteForm'
import type { RouteFormData } from '../schema'
import { RouteSummary } from './RouteSummary'
import { RouteMap } from './RouteMap'
import { RouteHistory } from './RouteHistory'
import { RouteLoading } from './RouteLoading'
import { RouteError } from './RouteError'
import { RouteInstructions } from './RouteInstructions'
import { RouteElevationProfile } from './RouteElevationProfile'
import { RouteTrackingControls } from './RouteTrackingControls'
import { AlternativeRoutes } from './AlternativeRoutes'
import { useRoute } from '../hooks/useRoute'
import { useAlternativeRoutes } from '../hooks/useAlternativeRoutes'
import { useRouteHistory } from '../hooks/useRouteHistory'
import { useRouteSharing } from '../hooks/useRouteSharing'
import { useRealTimeTracking } from '../hooks/useRealTimeTracking'
import { useToast } from '@/shared/hooks/use-toast'
import { Button } from '@/shared/ui/button'
import { Map, List, Mountain, Truck } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { Route, VehicleType } from '../types'
import type { Address } from '../types'

type ViewMode = 'map' | 'instructions' | 'elevation'

export function RouteDashboard() {
    const [calculatedRoute, setCalculatedRoute] = useState<Route | null>(null)
    const [alternativeRoutes, setAlternativeRoutes] = useState<{
        balanced: Route | null
        short: Route | null
        lessManeuvers: Route | null
    } | null>(null)
    const [currentVehicleType, setCurrentVehicleType] = useState<VehicleType>('drive')
    const [error, setError] = useState<Error | null>(null)
    const [viewMode, setViewMode] = useState<ViewMode>('map')
    const [formPoints, setFormPoints] = useState<{
        origin: Address | undefined
        destination: Address | undefined
        waypoints: Address[]
    }>({
        origin: undefined,
        destination: undefined,
        waypoints: [],
    })
    const { mutate: calculateRoute, isPending, reset } = useRoute()
    const { mutate: calculateAlternatives, isPending: isCalculatingAlternatives } = useAlternativeRoutes()
    const { addToHistory } = useRouteHistory()
    const { createSharedRoute } = useRouteSharing()
    const { toast } = useToast()

    const {
        position: trackingPosition,
        isTracking,
        error: trackingError,
        startTracking,
        stopTracking,
        distanceFromRoute,
    } = useRealTimeTracking(calculatedRoute, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
        updateInterval: 1000,
    })

    const handleFormSubmit = (data: RouteFormData) => {
        setError(null)
        reset()
        setAlternativeRoutes(null)
        setCurrentVehicleType(data.vehicleType)

        if (data.calculateAlternatives) {
            calculateAlternatives(
                {
                    origin: data.origin,
                    destination: data.destination,
                    vehicleType: data.vehicleType,
                    waypoints: data.waypoints,
                    vehicleSpecs: data.vehicleSpecs,
                    avoidFeatures: data.avoidFeatures,
                    maxSpeed: data.maxSpeed,
                    lang: 'pt-BR',
                    units: 'metric',
                },
                {
                    onSuccess: (alternatives) => {
                        setAlternativeRoutes(alternatives)
                        setError(null)

                        const firstAvailableRoute = alternatives.balanced || alternatives.short || alternatives.lessManeuvers
                        if (firstAvailableRoute) {
                            setCalculatedRoute(firstAvailableRoute)
                            const routeLabel = `${data.origin.formatted} → ${data.destination.formatted}`
                            addToHistory(firstAvailableRoute, routeLabel)
                        }

                        const routesCount = [alternatives.balanced, alternatives.short, alternatives.lessManeuvers].filter(Boolean).length
                        toast({
                            title: 'Rotas alternativas calculadas!',
                            description: `${routesCount} rota(s) disponível(is). Escolha a melhor opção.`,
                        })
                    },
                    onError: (err) => {
                        const errorMessage = err instanceof Error ? err : new Error('Erro desconhecido')
                        setError(errorMessage)
                        setAlternativeRoutes(null)
                        setCalculatedRoute(null)

                        toast({
                            title: 'Erro ao calcular rotas alternativas',
                            description: errorMessage.message || 'Não foi possível calcular as rotas.',
                            variant: 'destructive',
                        })
                    },
                }
            )
        } else {
            calculateRoute(
                {
                    origin: data.origin,
                    destination: data.destination,
                    vehicleType: data.vehicleType,
                    waypoints: data.waypoints,
                    vehicleSpecs: data.vehicleSpecs,
                    avoidFeatures: data.avoidFeatures,
                    routeType: data.routeType,
                    maxSpeed: data.maxSpeed,
                    lang: 'pt-BR',
                    units: 'metric',
                },
                {
                    onSuccess: (route) => {
                        setCalculatedRoute(route)
                        setError(null)

                        const routeLabel = `${data.origin.formatted} → ${data.destination.formatted}`
                        addToHistory(route, routeLabel)

                        toast({
                            title: 'Rota calculada com sucesso!',
                            description: `Distância: ${route.metrics.distance.toFixed(2)} km`,
                        })
                    },
                    onError: (err) => {
                        const errorMessage = err instanceof Error ? err : new Error('Erro desconhecido')
                        setError(errorMessage)
                        setCalculatedRoute(null)

                        toast({
                            title: 'Erro ao calcular rota',
                            description: errorMessage.message || 'Não foi possível calcular a rota.',
                            variant: 'destructive',
                        })
                    },
                }
            )
        }
    }

    const handleSelectAlternativeRoute = (route: Route) => {
        setCalculatedRoute(route)
        setViewMode('map')
        toast({
            title: 'Rota selecionada',
            description: 'Rota alternativa selecionada com sucesso',
        })
    }

    const handleSelectHistoryRoute = (route: Route) => {
        setCalculatedRoute(route)
        setError(null)
        if (isTracking) {
            stopTracking()
        }
        toast({
            title: 'Rota carregada',
            description: 'Rota do histórico carregada com sucesso',
        })
    }

    const handleRetry = () => {
        setError(null)
        reset()
    }

    const handleFormChange = useCallback((data: Partial<RouteFormData>) => {
        setFormPoints({
            origin: data.origin,
            destination: data.destination,
            waypoints: data.waypoints || [],
        })
    }, [])

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-4 lg:p-6">
            <div className="max-w-[1920px] mx-auto">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
                            Planejador de Rotas
                        </h1>
                        <p className="text-slate-600 text-sm lg:text-base">
                            Calcule rotas otimizadas para qualquer veículo com métricas logísticas detalhadas
                        </p>
                    </div>
                    <Button
                        onClick={() => {
                            window.history.pushState({}, '', '/fleet')
                            window.dispatchEvent(new PopStateEvent('popstate'))
                        }}
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                    >
                        <Truck className="h-4 w-4 mr-2" />
                        Gestão de Frota
                    </Button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <RouteForm
                            onSubmit={handleFormSubmit}
                            isLoading={isPending}
                            onFormChange={handleFormChange}
                        />
                        {alternativeRoutes && calculatedRoute ? (
                            <>
                                <AlternativeRoutes
                                    routes={alternativeRoutes}
                                    selectedRouteId={calculatedRoute?.id || null}
                                    onSelectRoute={handleSelectAlternativeRoute}
                                    vehicleType={currentVehicleType}
                                />
                                <RouteSummary
                                    route={calculatedRoute}
                                    vehicleType={currentVehicleType}
                                    onShareRoute={(route, driverName, driverPhone, vehiclePlate) => {
                                        const sharedRoute = createSharedRoute(route, driverName, driverPhone, vehiclePlate)
                                        const shareLink = `${window.location.origin}/route/${sharedRoute.id}`
                                        navigator.clipboard.writeText(shareLink)
                                        toast({
                                            title: 'Link da rota copiado!',
                                            description: 'Envie este link para o motorista.',
                                        })
                                    }}
                                />
                                <RouteTrackingControls
                                    isTracking={isTracking}
                                    position={trackingPosition}
                                    distanceFromRoute={distanceFromRoute}
                                    onStart={startTracking}
                                    onStop={stopTracking}
                                    error={trackingError}
                                />
                            </>
                        ) : calculatedRoute ? (
                            <>
                                <RouteSummary
                                    route={calculatedRoute}
                                    vehicleType={currentVehicleType}
                                    onShareRoute={(route, driverName, driverPhone, vehiclePlate) => {
                                        const sharedRoute = createSharedRoute(route, driverName, driverPhone, vehiclePlate)
                                        const shareLink = `${window.location.origin}/route/${sharedRoute.id}`
                                        navigator.clipboard.writeText(shareLink)
                                        toast({
                                            title: 'Link da rota copiado!',
                                            description: 'Envie este link para o motorista.',
                                        })
                                    }}
                                />
                                <RouteTrackingControls
                                    isTracking={isTracking}
                                    position={trackingPosition}
                                    distanceFromRoute={distanceFromRoute}
                                    onStart={startTracking}
                                    onStop={stopTracking}
                                    error={trackingError}
                                />
                            </>
                        ) : null}
                        <RouteHistory
                            onSelectRoute={handleSelectHistoryRoute}
                            selectedRouteId={calculatedRoute?.id}
                        />
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        {calculatedRoute && (
                            <div className="flex gap-2 bg-white/80 backdrop-blur-sm p-2 rounded-lg border-2 border-slate-200 shadow-sm">
                                <Button
                                    variant={viewMode === 'map' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setViewMode('map')}
                                    className={cn(
                                        "flex-1",
                                        viewMode === 'map' && "bg-blue-600 hover:bg-blue-700 text-white"
                                    )}
                                >
                                    <Map className="h-4 w-4 mr-2" />
                                    Mapa
                                </Button>
                                <Button
                                    variant={viewMode === 'instructions' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setViewMode('instructions')}
                                    className={cn(
                                        "flex-1",
                                        viewMode === 'instructions' && "bg-indigo-600 hover:bg-indigo-700 text-white"
                                    )}
                                >
                                    <List className="h-4 w-4 mr-2" />
                                    Instruções
                                </Button>
                                <Button
                                    variant={viewMode === 'elevation' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setViewMode('elevation')}
                                    className={cn(
                                        "flex-1",
                                        viewMode === 'elevation' && "bg-teal-600 hover:bg-teal-700 text-white"
                                    )}
                                >
                                    <Mountain className="h-4 w-4 mr-2" />
                                    Elevação
                                </Button>
                            </div>
                        )}
                        {(isPending || isCalculatingAlternatives) ? (
                            <RouteLoading />
                        ) : error ? (
                            <RouteError error={error} onRetry={handleRetry} />
                        ) : calculatedRoute ? (
                            <>
                                {viewMode === 'map' && (
                                    <RouteMap
                                        route={calculatedRoute}
                                        alternativeRoutes={alternativeRoutes}
                                        formPoints={formPoints}
                                        isTracking={isTracking}
                                        trackingPosition={trackingPosition ? {
                                            lat: trackingPosition.lat,
                                            lon: trackingPosition.lon,
                                            heading: trackingPosition.heading,
                                        } : null}
                                    />
                                )}
                                {viewMode === 'instructions' && (
                                    <RouteInstructions route={calculatedRoute} />
                                )}
                                {viewMode === 'elevation' && (
                                    <RouteElevationProfile route={calculatedRoute} />
                                )}
                            </>
                        ) : (
                            <RouteMap route={null} formPoints={formPoints} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

