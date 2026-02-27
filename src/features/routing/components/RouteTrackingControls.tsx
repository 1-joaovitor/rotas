import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { Play, Square, Navigation, Gauge, MapPin, AlertCircle } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { Position } from '../hooks/useRealTimeTracking'

interface RouteTrackingControlsProps {
    isTracking: boolean
    position: Position | null
    distanceFromRoute?: number
    onStart: () => void
    onStop: () => void
    error: GeolocationPositionError | null
}

export function RouteTrackingControls({
    isTracking,
    position,
    distanceFromRoute,
    onStart,
    onStop,
    error,
}: RouteTrackingControlsProps) {
    const speedKmh = position?.speed ? (position.speed * 3.6).toFixed(1) : '0.0'
    const accuracyMeters = position?.accuracy ? position.accuracy.toFixed(0) : '0'
    const distanceFromRouteKm = distanceFromRoute ? (distanceFromRoute / 1000).toFixed(2) : '0.00'

    return (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                        <Navigation className="h-5 w-5" />
                    </div>
                    <div>
                        <CardTitle className="text-white text-xl">Rastreamento em Tempo Real</CardTitle>
                        <CardDescription className="text-blue-100 text-sm mt-1">
                            Acompanhe sua localização GPS ao vivo
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
                {error && (
                    <div className="p-3 rounded-lg bg-red-50 border-2 border-red-200 flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-red-900">Erro no Rastreamento</p>
                            <p className="text-xs text-red-700 mt-1">
                                {error.code === 1
                                    ? 'Permissão de localização negada. Ative a localização nas configurações do navegador.'
                                    : error.code === 2
                                        ? 'Localização indisponível. Verifique se o GPS está ativo.'
                                        : error.code === 3
                                            ? 'Tempo limite excedido. Tente novamente.'
                                            : error.message}
                            </p>
                        </div>
                    </div>
                )}

                {!error && (
                    <>
                        <div className="flex gap-2">
                            {!isTracking ? (
                                <Button
                                    onClick={onStart}
                                    className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold"
                                    size="lg"
                                >
                                    <Play className="h-5 w-5 mr-2" />
                                    Iniciar Rastreamento
                                </Button>
                            ) : (
                                <Button
                                    onClick={onStop}
                                    variant="destructive"
                                    className="flex-1 font-semibold"
                                    size="lg"
                                >
                                    <Square className="h-5 w-5 mr-2" />
                                    Parar Rastreamento
                                </Button>
                            )}
                        </div>

                        {isTracking && position && (
                            <div className="space-y-3 pt-4 border-t border-slate-200">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Gauge className="h-4 w-4 text-slate-500" />
                                            <span className="text-xs font-medium text-slate-600">Velocidade</span>
                                        </div>
                                        <p className="text-lg font-bold text-slate-900">{speedKmh} km/h</p>
                                    </div>

                                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                        <div className="flex items-center gap-2 mb-1">
                                            <MapPin className="h-4 w-4 text-slate-500" />
                                            <span className="text-xs font-medium text-slate-600">Precisão</span>
                                        </div>
                                        <p className="text-lg font-bold text-slate-900">±{accuracyMeters} m</p>
                                    </div>
                                </div>

                                {distanceFromRoute !== undefined && (
                                    <div
                                        className={cn(
                                            'p-3 rounded-lg border-2',
                                            distanceFromRoute > 100
                                                ? 'bg-red-50 border-red-200'
                                                : distanceFromRoute > 50
                                                    ? 'bg-amber-50 border-amber-200'
                                                    : 'bg-green-50 border-green-200'
                                        )}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-medium text-slate-600 mb-1">
                                                    Distância da Rota
                                                </p>
                                                <p
                                                    className={cn(
                                                        'text-lg font-bold',
                                                        distanceFromRoute > 100
                                                            ? 'text-red-700'
                                                            : distanceFromRoute > 50
                                                                ? 'text-amber-700'
                                                                : 'text-green-700'
                                                    )}
                                                >
                                                    {distanceFromRouteKm} km
                                                </p>
                                            </div>
                                            {distanceFromRoute > 100 && (
                                                <AlertCircle className="h-5 w-5 text-red-600" />
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                                    <p className="text-xs font-medium text-blue-600 mb-1">Status</p>
                                    <p className="text-sm font-semibold text-blue-900">
                                        {isTracking ? '🟢 Rastreando ativamente' : '⚪ Parado'}
                                    </p>
                                </div>
                            </div>
                        )}

                        {!isTracking && (
                            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                                <p className="text-sm text-slate-600 text-center">
                                    Clique em "Iniciar Rastreamento" para começar a monitorar sua localização em tempo real
                                </p>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    )
}

