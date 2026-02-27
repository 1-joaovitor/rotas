import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { TrendingUp, Clock, Fuel, DollarSign, Check, AlertTriangle, Route as RouteIcon } from 'lucide-react'
import { getVehiclePreset } from '../data/vehicle-presets'
import type { Route, VehicleType } from '../types'
import { cn } from '@/shared/lib/utils'
import { formatDuration } from '../utils/format'

interface AlternativeRoutesProps {
    routes: {
        balanced: Route | null
        short: Route | null
        lessManeuvers: Route | null
    }
    selectedRouteId: string | null
    onSelectRoute: (route: Route) => void
    vehicleType?: VehicleType
    fuelPrice?: number
    fuelConsumption?: number
}

export function AlternativeRoutes({
    routes,
    selectedRouteId,
    onSelectRoute,
    vehicleType = 'drive',
    fuelPrice = 6.20,
    fuelConsumption,
}: AlternativeRoutesProps) {
    const vehiclePreset = useMemo(() => getVehiclePreset(vehicleType), [vehicleType])
    const defaultFuelConsumption = fuelConsumption ?? vehiclePreset.averageFuelConsumption
    const availableRoutes = [
        { type: 'balanced' as const, route: routes.balanced, label: 'Balanceada', description: 'Equilíbrio entre distância, tempo e custo', color: 'blue' },
        { type: 'short' as const, route: routes.short, label: 'Mais Curta', description: 'Menor distância percorrida', color: 'green' },
        { type: 'lessManeuvers' as const, route: routes.lessManeuvers, label: 'Menos Manobras', description: 'Menor número de curvas e manobras', color: 'purple' },
    ].filter((item) => item.route !== null)

    if (availableRoutes.length === 0) {
        return null
    }

    const getRouteMetrics = (route: Route) => {
        const distanceKm = route.metrics.distance
        const durationSeconds = route.metrics.duration
        const fuelLiters = defaultFuelConsumption > 0 ? distanceKm / defaultFuelConsumption : 0
        const totalCost = fuelLiters * fuelPrice
        const hasTolls = route.segments.some((seg) => seg.toll)
        const hasFerries = route.segments.some((seg) => seg.ferry)

        return {
            distance: distanceKm,
            duration: durationSeconds,
            fuel: fuelLiters,
            cost: totalCost,
            hasTolls,
            hasFerries,
        }
    }

    return (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-t-lg pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                        <RouteIcon className="h-5 w-5" />
                    </div>
                    <div>
                        <CardTitle className="text-white text-xl">Rotas Alternativas</CardTitle>
                        <CardDescription className="text-indigo-100 text-sm mt-1">
                            {availableRoutes.length} rota(s) disponível(is). Escolha a melhor opção.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="space-y-4">
                    {availableRoutes.map(({ type, route, label, description, color }) => {
                        if (!route) return null

                        const metrics = getRouteMetrics(route)
                        const isSelected = selectedRouteId === route.id

                        const colorClasses = {
                            blue: {
                                border: 'border-blue-300',
                                bg: 'bg-blue-50',
                                header: 'bg-gradient-to-r from-blue-500 to-blue-600',
                                button: 'bg-blue-600 hover:bg-blue-700',
                                selected: 'ring-2 ring-blue-500 ring-offset-2',
                            },
                            green: {
                                border: 'border-green-300',
                                bg: 'bg-green-50',
                                header: 'bg-gradient-to-r from-green-500 to-green-600',
                                button: 'bg-green-600 hover:bg-green-700',
                                selected: 'ring-2 ring-green-500 ring-offset-2',
                            },
                            purple: {
                                border: 'border-purple-300',
                                bg: 'bg-purple-50',
                                header: 'bg-gradient-to-r from-purple-500 to-purple-600',
                                button: 'bg-purple-600 hover:bg-purple-700',
                                selected: 'ring-2 ring-purple-500 ring-offset-2',
                            },
                        }

                        const colors = colorClasses[color as 'blue' | 'green' | 'purple']

                        return (
                            <div
                                key={type}
                                className={cn(
                                    'p-4 rounded-lg border-2 transition-all',
                                    colors.border,
                                    colors.bg,
                                    isSelected && colors.selected
                                )}
                            >
                                <div className={cn('p-3 rounded-lg mb-4 text-white', colors.header)}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-bold text-sm">{label}</h4>
                                            <p className="text-xs opacity-90 mt-1">{description}</p>
                                        </div>
                                        {isSelected && (
                                            <div className="p-1.5 bg-white/20 rounded-full">
                                                <Check className="h-4 w-4" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    <div className="p-3 bg-white rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-2 mb-1">
                                            <TrendingUp className="h-4 w-4 text-slate-500" />
                                            <span className="text-xs font-semibold text-slate-700">Distância</span>
                                        </div>
                                        <p className="text-lg font-bold text-slate-900">
                                            {metrics.distance.toFixed(2)} km
                                        </p>
                                    </div>
                                    <div className="p-3 bg-white rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Clock className="h-4 w-4 text-slate-500" />
                                            <span className="text-xs font-semibold text-slate-700">Tempo</span>
                                        </div>
                                        <p className="text-lg font-bold text-slate-900">
                                            {formatDuration(metrics.duration)}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    <div className="p-3 bg-white rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Fuel className="h-4 w-4 text-slate-500" />
                                            <span className="text-xs font-semibold text-slate-700">Combustível</span>
                                        </div>
                                        <p className="text-lg font-bold text-slate-900">
                                            {metrics.fuel.toFixed(2)} L
                                        </p>
                                    </div>
                                    <div className="p-3 bg-white rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-2 mb-1">
                                            <DollarSign className="h-4 w-4 text-slate-500" />
                                            <span className="text-xs font-semibold text-slate-700">Custo</span>
                                        </div>
                                        <p className="text-lg font-bold text-slate-900">
                                            R$ {metrics.cost.toFixed(2)}
                                        </p>
                                    </div>
                                </div>

                                {(metrics.hasTolls || metrics.hasFerries) && (
                                    <div className="mb-4 p-2 bg-amber-50 rounded-lg border border-amber-200 flex items-center gap-2">
                                        <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                                        <div className="flex-1">
                                            <p className="text-xs font-semibold text-amber-900">Avisos:</p>
                                            <div className="text-xs text-amber-700 mt-0.5">
                                                {metrics.hasTolls && <span>• Pedágio</span>}
                                                {metrics.hasTolls && metrics.hasFerries && <span> • </span>}
                                                {metrics.hasFerries && <span>• Balsa</span>}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <Button
                                    onClick={() => onSelectRoute(route)}
                                    className={cn(
                                        'w-full font-semibold',
                                        isSelected ? 'bg-slate-600 hover:bg-slate-700' : colors.button
                                    )}
                                    variant={isSelected ? 'default' : 'default'}
                                >
                                    {isSelected ? (
                                        <>
                                            <Check className="h-4 w-4 mr-2" />
                                            Selecionada
                                        </>
                                    ) : (
                                        <>
                                            Selecionar Rota
                                        </>
                                    )}
                                </Button>
                            </div>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    )
}

