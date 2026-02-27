import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { TrendingUp, Clock, Fuel, DollarSign, Edit2, Check, X, AlertTriangle, Share2 } from 'lucide-react'
import { RouteShareDialog } from './RouteShareDialog'
import { getVehiclePreset } from '../data/vehicle-presets'
import type { Route, VehicleType } from '../types'
import { cn } from '@/shared/lib/utils'

interface RouteSummaryProps {
    route: Route
    vehicleType?: VehicleType
    fuelPrice?: number
    fuelConsumption?: number
    onShareRoute?: (route: Route, driverName?: string, driverPhone?: string, vehiclePlate?: string) => void
}

export function RouteSummary({
    route,
    vehicleType = 'drive',
    fuelPrice: initialFuelPrice = 6.20,
    fuelConsumption: initialFuelConsumption,
    onShareRoute,
}: RouteSummaryProps) {
    const vehiclePreset = useMemo(() => getVehiclePreset(vehicleType), [vehicleType])
    const defaultFuelConsumption = initialFuelConsumption ?? vehiclePreset.averageFuelConsumption
    const [fuelPrice, setFuelPrice] = useState(initialFuelPrice)
    const [fuelConsumption, setFuelConsumption] = useState(defaultFuelConsumption)
    const [isEditing, setIsEditing] = useState(false)
    const [editFuelPrice, setEditFuelPrice] = useState(fuelPrice.toString())
    const [editFuelConsumption, setEditFuelConsumption] = useState(defaultFuelConsumption.toString())
    const [showShareDialog, setShowShareDialog] = useState(false)
    const distanceKm = route.metrics.distance
    const durationSeconds = route.metrics.duration

    const fuelLiters = fuelConsumption > 0 ? distanceKm / fuelConsumption : 0
    const totalCost = fuelLiters * fuelPrice

    const handleSave = () => {
        const newPrice = parseFloat(editFuelPrice)
        const newConsumption = parseFloat(editFuelConsumption)

        if (!isNaN(newPrice) && newPrice > 0) {
            setFuelPrice(newPrice)
        }
        if (!isNaN(newConsumption) && newConsumption > 0) {
            setFuelConsumption(newConsumption)
        }
        setIsEditing(false)
    }

    const handleCancel = () => {
        setEditFuelPrice(fuelPrice.toString())
        setEditFuelConsumption(fuelConsumption.toString())
        setIsEditing(false)
    }

    const hasTolls = route.segments.some((seg) => seg.toll)
    const hasFerries = route.segments.some((seg) => seg.ferry)

    return (
        <>
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-t-lg pb-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white/20 rounded-lg">
                                <TrendingUp className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-white text-xl">Resumo da Rota</CardTitle>
                                <CardDescription className="text-emerald-100 text-sm mt-1">
                                    Informações logísticas da viagem
                                </CardDescription>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowShareDialog(true)}
                                className="text-white hover:bg-white/20"
                                title="Compartilhar rota"
                            >
                                <Share2 className="h-4 w-4" />
                            </Button>
                            {!isEditing ? (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsEditing(true)}
                                    className="text-white hover:bg-white/20"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleSave}
                                        className="text-white hover:bg-white/20"
                                    >
                                        <Check className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleCancel}
                                        className="text-white hover:bg-white/20"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    {(hasTolls || hasFerries) && (
                        <div className={cn(
                            "p-3 rounded-lg border-2 flex items-start gap-3",
                            hasTolls && "bg-amber-50 border-amber-200",
                            hasFerries && !hasTolls && "bg-blue-50 border-blue-200"
                        )}>
                            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-slate-900">
                                    Avisos na Rota
                                </p>
                                <div className="text-xs text-slate-600 mt-1 space-y-1">
                                    {hasTolls && <p>• Esta rota contém pedágios</p>}
                                    {hasFerries && <p>• Esta rota contém balsas</p>}
                                </div>
                            </div>
                        </div>
                    )}
                    <RouteSummary.Distance distance={distanceKm} />
                    <RouteSummary.Duration duration={durationSeconds} />
                    {isEditing ? (
                        <div className="space-y-3 p-4 bg-slate-50 rounded-lg border-2 border-blue-200">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-700">Preço do Diesel (R$/L)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={editFuelPrice}
                                    onChange={(e) => setEditFuelPrice(e.target.value)}
                                    className="w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-700">
                                    Consumo Médio (km/L)
                                    <span className="text-xs text-slate-500 ml-1 font-normal">
                                        (Média: {vehiclePreset.averageFuelConsumption} km/L)
                                    </span>
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    value={editFuelConsumption}
                                    onChange={(e) => setEditFuelConsumption(e.target.value)}
                                    className="w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    ) : (
                        <>
                            <RouteSummary.Fuel liters={fuelLiters} consumption={fuelConsumption} />
                            <RouteSummary.Cost cost={totalCost} fuelPrice={fuelPrice} />
                        </>
                    )}
                </CardContent>
            </Card>
            {showShareDialog && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <RouteShareDialog
                        route={route}
                        onClose={() => setShowShareDialog(false)}
                        onShare={onShareRoute}
                    />
                </div>
            )}
        </>
    )
}

RouteSummary.Distance = function RouteDistance({ distance }: { distance: number }) {
    return (
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-900">Distância Total</p>
                    <p className="text-xs text-slate-500">Distância percorrida</p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-xl font-bold text-slate-900">{distance.toFixed(2)} km</p>
            </div>
        </div>
    )
}

RouteSummary.Duration = function RouteDuration({ duration }: { duration: number }) {
    const hours = Math.floor(duration / 3600)
    const minutes = Math.floor((duration % 3600) / 60)
    const seconds = duration % 60

    const formattedTime = hours > 0
        ? `${hours}h ${minutes}min`
        : minutes > 0
            ? `${minutes}min ${seconds}s`
            : `${seconds}s`

    return (
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                    <Clock className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-900">Tempo Estimado</p>
                    <p className="text-xs text-slate-500">Duração da viagem</p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-xl font-bold text-slate-900">{formattedTime}</p>
            </div>
        </div>
    )
}

RouteSummary.Fuel = function RouteFuel({
    liters,
    consumption,
}: {
    liters: number
    consumption: number
}) {
    return (
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                    <Fuel className="h-4 w-4 text-amber-600" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-900">Consumo Estimado</p>
                    <p className="text-xs text-slate-500">
                        {consumption} km/l
                    </p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-xl font-bold text-slate-900">{liters.toFixed(2)} L</p>
            </div>
        </div>
    )
}

RouteSummary.Cost = function RouteCost({
    cost,
    fuelPrice,
}: {
    cost: number
    fuelPrice: number
}) {
    return (
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg border-2 border-emerald-200">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-900">Custo Estimado</p>
                    <p className="text-xs text-slate-500">
                        Diesel: R$ {fuelPrice.toFixed(2)}/L
                    </p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-2xl font-bold text-emerald-700">
                    R$ {cost.toFixed(2)}
                </p>
            </div>
        </div>
    )
}

