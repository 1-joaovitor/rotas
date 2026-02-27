import { useState, useEffect } from 'react'
import { RouteMap } from './RouteMap'
import { RouteTrackingControls } from './RouteTrackingControls'
import { RouteWaypointsList } from './RouteWaypointsList'
import { useRealTimeTracking } from '../hooks/useRealTimeTracking'
import { routeSharingService } from '../services/route-sharing.service'
import { useRouteSharing } from '../hooks/useRouteSharing'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { CheckCircle, Navigation } from 'lucide-react'
import { useToast } from '@/shared/hooks/use-toast'
import type { SharedRoute } from '../services/route-sharing.service'
import type { Address, Route } from '../types'
import { cn } from '@/shared/lib/utils'

interface DriverRouteViewProps {
    sharedRoute: SharedRoute
}

export function DriverRouteView({ sharedRoute }: DriverRouteViewProps) {
    const [currentRoute, setCurrentRoute] = useState(sharedRoute)
    const [reorderedWaypoints, setReorderedWaypoints] = useState<Address[]>(sharedRoute.route.waypoints || [])
    const { updateRouteStatus, updateRoutePosition, refreshRoutes } = useRouteSharing()
    const { toast } = useToast()

    const {
        position: trackingPosition,
        isTracking,
        error: trackingError,
        startTracking,
        stopTracking,
        distanceFromRoute,
    } = useRealTimeTracking(currentRoute.route, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
        updateInterval: 1000,
    })

    useEffect(() => {
        refreshRoutes()
        const savedRoute = routeSharingService.getSharedRoute(sharedRoute.id)
        if (savedRoute) {
            setCurrentRoute(savedRoute)
            setReorderedWaypoints(savedRoute.route.waypoints || [])
            if (savedRoute.status === 'in_progress') {
                routeSharingService.setCurrentTrackingRoute(sharedRoute.id)
            }
        }
    }, [sharedRoute.id, refreshRoutes])

    useEffect(() => {
        if (currentRoute.status === 'in_progress' && !isTracking) {
            const timer = setTimeout(() => {
                startTracking()
            }, 500)
            return () => clearTimeout(timer)
        }
    }, [currentRoute.status, isTracking, startTracking])

    useEffect(() => {
        const interval = setInterval(() => {
            const savedRoute = routeSharingService.getSharedRoute(sharedRoute.id)
            if (savedRoute) {
                setCurrentRoute(savedRoute)
            }
        }, 2000)
        return () => clearInterval(interval)
    }, [sharedRoute.id])

    const handleReorderWaypoints = (newWaypoints: Address[]) => {
        setReorderedWaypoints(newWaypoints)
        const updatedRoute: Route = {
            ...currentRoute.route,
            waypoints: newWaypoints,
        }
        const updatedSharedRoute: SharedRoute = {
            ...currentRoute,
            route: updatedRoute,
        }
        routeSharingService.updateSharedRoute(updatedSharedRoute)
        setCurrentRoute(updatedSharedRoute)
        toast({
            title: 'Ordem atualizada',
            description: 'A ordem das paradas foi atualizada com sucesso.',
        })
    }

    useEffect(() => {
        if (currentRoute.status === 'in_progress') {
            routeSharingService.setCurrentTrackingRoute(sharedRoute.id)
        }
    }, [currentRoute.status, sharedRoute.id])

    useEffect(() => {
        if (trackingPosition && isTracking && currentRoute.status === 'in_progress') {
            updateRoutePosition(sharedRoute.id, {
                lat: trackingPosition.lat,
                lon: trackingPosition.lon,
                timestamp: trackingPosition.timestamp,
                speed: trackingPosition.speed,
                heading: trackingPosition.heading,
                accuracy: trackingPosition.accuracy,
            })
        }
    }, [trackingPosition, isTracking, currentRoute.status, sharedRoute.id, updateRoutePosition])

    const handleStartRoute = () => {
        updateRouteStatus(sharedRoute.id, 'in_progress')
        routeSharingService.setCurrentTrackingRoute(sharedRoute.id)
        startTracking()
        toast({
            title: 'Rota iniciada!',
            description: 'O rastreamento foi iniciado. Boa viagem!',
        })
    }

    const handleCompleteRoute = () => {
        stopTracking()
        updateRouteStatus(sharedRoute.id, 'completed')
        routeSharingService.setCurrentTrackingRoute(null)
        toast({
            title: 'Rota finalizada!',
            description: 'Parabéns por completar a rota!',
        })
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
            <div className="max-w-7xl mx-auto p-4 lg:p-6">
                <Card className="mb-6 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                    <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-t-lg pb-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-lg">
                                    <Navigation className="h-5 w-5" />
                                </div>
                                <div>
                                    <CardTitle className="text-white text-xl">Rota Atribuída</CardTitle>
                                    <CardDescription className="text-green-100 text-sm mt-1">
                                        {currentRoute.driverName && `Motorista: ${currentRoute.driverName}`}
                                        {currentRoute.vehiclePlate && ` • Veículo: ${currentRoute.vehiclePlate}`}
                                    </CardDescription>
                                </div>
                            </div>
                            <div className={cn(
                                "px-3 py-1 rounded-full text-xs font-semibold",
                                currentRoute.status === 'completed' && "bg-white/20 text-white",
                                currentRoute.status === 'in_progress' && "bg-yellow-500 text-white",
                                currentRoute.status === 'pending' && "bg-white/20 text-white"
                            )}>
                                {currentRoute.status === 'completed' && 'Finalizada'}
                                {currentRoute.status === 'in_progress' && 'Em Andamento'}
                                {currentRoute.status === 'pending' && 'Pendente'}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="space-y-4">
                            <RouteWaypointsList
                                origin={currentRoute.route.origin}
                                waypoints={reorderedWaypoints}
                                destination={currentRoute.route.destination}
                                onReorder={handleReorderWaypoints}
                                editable={currentRoute.status === 'pending'}
                            />

                            {currentRoute.status === 'pending' && (
                                <Button
                                    onClick={handleStartRoute}
                                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold h-12"
                                    size="lg"
                                >
                                    <Navigation className="h-5 w-5 mr-2" />
                                    Iniciar Rota
                                </Button>
                            )}

                            {currentRoute.status === 'in_progress' && (
                                <Button
                                    onClick={handleCompleteRoute}
                                    variant="outline"
                                    className="w-full border-2 border-green-600 text-green-700 hover:bg-green-50 font-semibold h-12"
                                    size="lg"
                                >
                                    <CheckCircle className="h-5 w-5 mr-2" />
                                    Finalizar Rota
                                </Button>
                            )}

                            {currentRoute.status === 'completed' && (
                                <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200 text-center">
                                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                                    <p className="text-sm font-semibold text-green-900">Rota Finalizada com Sucesso!</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {currentRoute.status === 'in_progress' && (
                    <>
                        <RouteTrackingControls
                            isTracking={isTracking}
                            position={trackingPosition}
                            distanceFromRoute={distanceFromRoute}
                            onStart={startTracking}
                            onStop={stopTracking}
                            error={trackingError}
                        />
                        <div className="mt-6 space-y-6">
                            <RouteMap
                                route={{
                                    ...currentRoute.route,
                                    waypoints: reorderedWaypoints,
                                }}
                                isTracking={isTracking}
                                trackingPosition={trackingPosition ? {
                                    lat: trackingPosition.lat,
                                    lon: trackingPosition.lon,
                                    heading: trackingPosition.heading,
                                } : null}
                            />
                        </div>
                    </>
                )}

                {currentRoute.status === 'pending' && (
                    <div className="mt-6 space-y-6">
                        <RouteMap route={{
                            ...currentRoute.route,
                            waypoints: reorderedWaypoints,
                        }} />
                    </div>
                )}

                {currentRoute.status === 'completed' && (
                    <div className="mt-6 space-y-6">
                        <RouteMap route={{
                            ...currentRoute.route,
                            waypoints: reorderedWaypoints,
                        }} />
                    </div>
                )}
            </div>
        </div>
    )
}

