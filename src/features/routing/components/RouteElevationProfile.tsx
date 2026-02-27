import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { TrendingUp, Mountain } from 'lucide-react'
import type { Route } from '../types'
import { cn } from '@/shared/lib/utils'

interface RouteElevationProfileProps {
    route: Route
    className?: string
}

export function RouteElevationProfile({ route, className }: RouteElevationProfileProps) {
    const elevationData = useMemo(() => {
        if (!route.elevation || route.elevation.length === 0) {
            return null
        }

        const elevations = route.elevation
        const maxElevation = Math.max(...elevations)
        const minElevation = Math.min(...elevations)
        const totalGain = elevations.reduce((acc, curr, index) => {
            if (index === 0) return 0
            const diff = curr - elevations[index - 1]
            return diff > 0 ? acc + diff : acc
        }, 0)
        const totalLoss = elevations.reduce((acc, curr, index) => {
            if (index === 0) return 0
            const diff = curr - elevations[index - 1]
            return diff < 0 ? acc + Math.abs(diff) : acc
        }, 0)

        const elevationRange = maxElevation - minElevation || 1
        const points = elevations.map((elevation, index) => ({
            x: elevations.length > 1 ? (index / (elevations.length - 1)) * 100 : 50,
            y: ((elevation - minElevation) / elevationRange) * 100,
            elevation,
        }))

        return {
            points,
            maxElevation,
            minElevation,
            totalGain,
            totalLoss,
            elevations,
        }
    }, [route.elevation])

    if (!elevationData) {
        return (
            <Card className={className}>
                <CardHeader>
                    <CardTitle>Perfil de Elevação</CardTitle>
                    <CardDescription>Dados de elevação não disponíveis</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground py-8">
                        <Mountain className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Nenhum dado de elevação disponível para esta rota</p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    const { points, maxElevation, minElevation, totalGain, totalLoss } = elevationData

    const pathData = points
        .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${100 - point.y}`)
        .join(' ')

    return (
        <Card className={cn("border-0 shadow-lg bg-white/80 backdrop-blur-sm", className)}>
            <CardHeader className="bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-t-lg pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                        <Mountain className="h-5 w-5" />
                    </div>
                    <div>
                        <CardTitle className="text-white text-xl">Perfil de Elevação</CardTitle>
                        <CardDescription className="text-teal-100 text-sm mt-1">
                            Altimetria da rota
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Elevação Máxima</p>
                        <p className="text-lg font-bold text-slate-900">{maxElevation.toFixed(0)} m</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Elevação Mínima</p>
                        <p className="text-lg font-bold text-slate-900">{minElevation.toFixed(0)} m</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                        <p className="text-xs text-green-600 mb-1">Ganho Total</p>
                        <p className="text-lg font-bold text-green-700">{totalGain.toFixed(0)} m</p>
                    </div>
                    <div className="p-3 bg-red-50 rounded-lg">
                        <p className="text-xs text-red-600 mb-1">Perda Total</p>
                        <p className="text-lg font-bold text-red-700">{totalLoss.toFixed(0)} m</p>
                    </div>
                </div>

                <div className="relative bg-slate-50 rounded-lg p-4 border-2 border-slate-200">
                    <div className="relative w-full h-64">
                        <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            className="absolute inset-0 w-full h-full"
                        >
                            <defs>
                                <linearGradient id="elevationGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.3" />
                                </linearGradient>
                            </defs>
                            <path
                                d={`${pathData} L 100 100 L 0 100 Z`}
                                fill="url(#elevationGradient)"
                                className="transition-all"
                            />
                            <path
                                d={pathData}
                                fill="none"
                                stroke="#3b82f6"
                                strokeWidth="0.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            {points.map((point, index) => {
                                if (index % Math.floor(points.length / 10) !== 0 && index !== 0 && index !== points.length - 1) {
                                    return null
                                }
                                return (
                                    <circle
                                        key={index}
                                        cx={point.x}
                                        cy={100 - point.y}
                                        r="0.8"
                                        fill="#3b82f6"
                                        className="transition-all"
                                    />
                                )
                            })}
                        </svg>
                        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-slate-500 px-2">
                            <span>Início</span>
                            <span>Meio</span>
                            <span>Fim</span>
                        </div>
                        <div className="absolute left-0 top-0 bottom-8 flex flex-col justify-between text-xs text-slate-500 py-2">
                            <span>{maxElevation.toFixed(0)}m</span>
                            <span>{((maxElevation + minElevation) / 2).toFixed(0)}m</span>
                            <span>{minElevation.toFixed(0)}m</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span>
                        Diferença de elevação: <strong>{(maxElevation - minElevation).toFixed(0)} m</strong>
                    </span>
                </div>
            </CardContent>
        </Card>
    )
}

