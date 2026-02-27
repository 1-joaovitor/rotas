import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { RouteMap } from './RouteMap'
import { useRouteSharing } from '../hooks/useRouteSharing'
import { routeSharingService } from '../services/route-sharing.service'
import { Trash2, RefreshCw, MapPin, Clock, User, Truck, Navigation, Eye, ArrowLeft, Gauge } from 'lucide-react'
import { useToast } from '@/shared/hooks/use-toast'
import type { SharedRoute } from '../services/route-sharing.service'
import { cn } from '@/shared/lib/utils'

export function FleetManagement() {
    const { sharedRoutes, deleteRoute, refreshRoutes } = useRouteSharing()
    const [selectedRoute, setSelectedRoute] = useState<SharedRoute | null>(null)
    const [autoRefresh, setAutoRefresh] = useState(true)
    const { toast } = useToast()

    useEffect(() => {
        if (autoRefresh) {
            const interval = setInterval(() => {
                refreshRoutes()
                if (selectedRoute) {
                    const updatedRoutes = routeSharingService.getAllSharedRoutes()
                    const updatedRoute = updatedRoutes.find((r) => r.id === selectedRoute.id)
                    if (updatedRoute) {
                        setSelectedRoute(updatedRoute)
                    }
                }
            }, 3000)

            return () => clearInterval(interval)
        }
    }, [autoRefresh, refreshRoutes, selectedRoute])

    const getStatusColor = (status: SharedRoute['status']) => {
        switch (status) {
            case 'in_progress':
                return 'bg-yellow-100 text-yellow-700 border-yellow-300'
            case 'completed':
                return 'bg-green-100 text-green-700 border-green-300'
            case 'cancelled':
                return 'bg-red-100 text-red-700 border-red-300'
            default:
                return 'bg-slate-100 text-slate-700 border-slate-300'
        }
    }

    const getStatusLabel = (status: SharedRoute['status']) => {
        switch (status) {
            case 'in_progress':
                return 'Em Andamento'
            case 'completed':
                return 'Finalizada'
            case 'cancelled':
                return 'Cancelada'
            default:
                return 'Pendente'
        }
    }

    const handleDelete = (id: string) => {
        if (confirm('Tem certeza que deseja excluir esta rota?')) {
            deleteRoute(id)
            if (selectedRoute?.id === id) {
                setSelectedRoute(null)
            }
            toast({
                title: 'Rota excluída',
                description: 'A rota foi removida com sucesso',
            })
        }
    }

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleString('pt-BR')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-4 lg:p-6">
            <div className="max-w-[1920px] mx-auto">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
                            Gestão de Frota
                        </h1>
                        <p className="text-slate-600 text-sm lg:text-base">
                            Acompanhe todas as rotas compartilhadas em tempo real
                        </p>
                    </div>
                    <Button
                        onClick={() => {
                            window.history.pushState({}, '', '/')
                            window.dispatchEvent(new PopStateEvent('popstate'))
                        }}
                        variant="outline"
                        className="border-2"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Voltar ao Dashboard
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-4">
                        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg pb-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/20 rounded-lg">
                                            <Truck className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-white text-xl">Rotas Compartilhadas</CardTitle>
                                            <CardDescription className="text-blue-100 text-sm mt-1">
                                                {sharedRoutes.length} rota(s) ativa(s)
                                            </CardDescription>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setAutoRefresh(!autoRefresh)
                                            refreshRoutes()
                                        }}
                                        className="text-white hover:bg-white/20"
                                        title={autoRefresh ? 'Atualização automática ativa' : 'Atualização automática desativada'}
                                    >
                                        <RefreshCw className={cn("h-4 w-4", autoRefresh && "animate-spin")} />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                                {sharedRoutes.length === 0 ? (
                                    <div className="text-center py-8 text-slate-500">
                                        <Truck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p className="font-medium">Nenhuma rota compartilhada</p>
                                        <p className="text-sm mt-2">Compartilhe uma rota para começar</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3 max-h-[600px] overflow-y-auto">
                                        {sharedRoutes.map((route) => (
                                            <Card
                                                key={route.id}
                                                className={cn(
                                                    "cursor-pointer transition-all border-2",
                                                    selectedRoute?.id === route.id
                                                        ? "border-blue-500 shadow-md"
                                                        : "border-slate-200 hover:border-slate-300"
                                                )}
                                                onClick={() => setSelectedRoute(route)}
                                            >
                                                <CardContent className="p-4">
                                                    <div className="space-y-3">
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex-1">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    {route.driverName && (
                                                                        <div className="flex items-center gap-1">
                                                                            <User className="h-3.5 w-3.5 text-slate-500" />
                                                                            <span className="text-xs font-medium text-slate-700">
                                                                                {route.driverName}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                    {route.vehiclePlate && (
                                                                        <div className="flex items-center gap-1">
                                                                            <Truck className="h-3.5 w-3.5 text-slate-500" />
                                                                            <span className="text-xs font-medium text-slate-700">
                                                                                {route.vehiclePlate}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <div className="flex items-center gap-2 text-xs text-slate-600">
                                                                        <MapPin className="h-3 w-3 text-green-600" />
                                                                        <span className="truncate">
                                                                            {route.route.origin.street && route.route.origin.number
                                                                                ? `${route.route.origin.street}, ${route.route.origin.number}${route.route.origin.city ? `, ${route.route.origin.city}` : ''}`
                                                                                : route.route.origin.formatted}
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 text-xs text-slate-600">
                                                                        <MapPin className="h-3 w-3 text-red-500" />
                                                                        <span className="truncate">
                                                                            {route.route.destination.street && route.route.destination.number
                                                                                ? `${route.route.destination.street}, ${route.route.destination.number}${route.route.destination.city ? `, ${route.route.destination.city}` : ''}`
                                                                                : route.route.destination.formatted}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    handleDelete(route.id)
                                                                }}
                                                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>

                                                        <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                                                            <span className={cn(
                                                                "px-2 py-1 rounded-full text-xs font-semibold border",
                                                                getStatusColor(route.status)
                                                            )}>
                                                                {getStatusLabel(route.status)}
                                                            </span>
                                                            <div className="flex items-center gap-1 text-xs text-slate-500">
                                                                <Clock className="h-3 w-3" />
                                                                <span>{formatDate(route.createdAt)}</span>
                                                            </div>
                                                        </div>

                                                        {route.currentPosition && route.status === 'in_progress' && (
                                                            <div className="pt-2 border-t border-slate-200">
                                                                <div className="flex items-center gap-2 text-xs text-blue-600">
                                                                    <Navigation className="h-3.5 w-3.5" />
                                                                    <span className="font-medium">Rastreando em tempo real</span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-2">
                        {selectedRoute ? (
                            <div className="space-y-6">
                                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                                    <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-t-lg pb-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-white/20 rounded-lg">
                                                    <Eye className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <CardTitle className="text-white text-xl">Visualização da Rota</CardTitle>
                                                    <CardDescription className="text-indigo-100 text-sm mt-1">
                                                        {selectedRoute.driverName || 'Motorista'} • {selectedRoute.vehiclePlate || 'Sem placa'}
                                                    </CardDescription>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    window.open(routeSharingService.getShareLink(selectedRoute.id), '_blank')
                                                }}
                                                className="text-white hover:bg-white/20"
                                            >
                                                <Eye className="h-4 w-4 mr-2" />
                                                Ver como Motorista
                                            </Button>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-4">
                                        {selectedRoute.status === 'in_progress' && selectedRoute.currentPosition && (
                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                                <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Gauge className="h-4 w-4 text-blue-600" />
                                                        <span className="text-xs font-semibold text-blue-700">Velocidade</span>
                                                    </div>
                                                    <p className="text-2xl font-bold text-blue-900">
                                                        {selectedRoute.currentPosition.speed
                                                            ? `${(selectedRoute.currentPosition.speed * 3.6).toFixed(1)} km/h`
                                                            : 'N/A'}
                                                    </p>
                                                </div>
                                                <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Navigation className="h-4 w-4 text-green-600" />
                                                        <span className="text-xs font-semibold text-green-700">Status</span>
                                                    </div>
                                                    <p className="text-xl font-bold text-green-900">
                                                        🟢 Em Andamento
                                                    </p>
                                                </div>
                                                <div className="p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <MapPin className="h-4 w-4 text-purple-600" />
                                                        <span className="text-xs font-semibold text-purple-700">Precisão GPS</span>
                                                    </div>
                                                    <p className="text-2xl font-bold text-purple-900">
                                                        {selectedRoute.currentPosition.accuracy
                                                            ? `±${selectedRoute.currentPosition.accuracy.toFixed(0)} m`
                                                            : 'N/A'}
                                                    </p>
                                                </div>
                                                <div className="p-4 bg-amber-50 rounded-lg border-2 border-amber-200">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Clock className="h-4 w-4 text-amber-600" />
                                                        <span className="text-xs font-semibold text-amber-700">Tempo Decorrido</span>
                                                    </div>
                                                    <p className="text-xl font-bold text-amber-900">
                                                        {selectedRoute.startedAt
                                                            ? (() => {
                                                                const elapsed = Math.floor((Date.now() - selectedRoute.startedAt!) / 1000)
                                                                const hours = Math.floor(elapsed / 3600)
                                                                const minutes = Math.floor((elapsed % 3600) / 60)
                                                                return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`
                                                            })()
                                                            : 'N/A'}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                        <RouteMap
                                            route={selectedRoute.route}
                                            isTracking={selectedRoute.status === 'in_progress'}
                                            trackingPosition={selectedRoute.currentPosition ? {
                                                lat: selectedRoute.currentPosition.lat,
                                                lon: selectedRoute.currentPosition.lon,
                                                heading: selectedRoute.currentPosition.heading,
                                            } : null}
                                        />
                                    </CardContent>
                                </Card>
                            </div>
                        ) : (
                            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                                <CardContent className="flex items-center justify-center h-[600px]">
                                    <div className="text-center text-slate-500">
                                        <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p className="font-medium">Selecione uma rota</p>
                                        <p className="text-sm mt-2">Clique em uma rota da lista para visualizar</p>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

