import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Navigation, MapPin, AlertCircle, Ship, Circle, Layers } from 'lucide-react'
import type { Route } from '../types'
import { cn } from '@/shared/lib/utils'

interface RouteInstructionsProps {
    route: Route
    className?: string
}

const getInstructionIcon = (toll?: boolean, ferry?: boolean, tunnel?: boolean, bridge?: boolean) => {
    if (toll) return <AlertCircle className="h-4 w-4 text-amber-600" />
    if (ferry) return <Ship className="h-4 w-4 text-blue-600" />
    if (tunnel) return <Circle className="h-4 w-4 text-slate-600" />
    if (bridge) return <Layers className="h-4 w-4 text-indigo-600" />
    return <Navigation className="h-4 w-4 text-blue-600" />
}

const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours > 0) {
        return `${hours}h ${minutes}min`
    }
    return `${minutes}min`
}

export function RouteInstructions({ route, className }: RouteInstructionsProps) {
    if (!route.segments || route.segments.length === 0) {
        return (
            <Card className={className}>
                <CardHeader>
                    <CardTitle>Instruções de Navegação</CardTitle>
                    <CardDescription>Nenhuma instrução disponível</CardDescription>
                </CardHeader>
            </Card>
        )
    }

    const segmentsWithInstructions = route.segments.filter((seg) => seg.instruction)

    return (
        <Card className={cn("border-0 shadow-lg bg-white/80 backdrop-blur-sm", className)}>
            <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-t-lg pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                        <Navigation className="h-5 w-5" />
                    </div>
                    <div>
                        <CardTitle className="text-white text-xl">Instruções de Navegação</CardTitle>
                        <CardDescription className="text-indigo-100 text-sm mt-1">
                            {segmentsWithInstructions.length} passo(s) de navegação
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {route.segments.map((segment, index) => {
                        if (!segment.instruction) return null

                        const isFirst = index === 0
                        const isLast = index === route.segments.length - 1
                        const hasSpecialFeature = segment.toll || segment.ferry || segment.tunnel || segment.bridge

                        return (
                            <div
                                key={index}
                                className={cn(
                                    "flex gap-4 p-4 rounded-lg border-2 transition-colors",
                                    isFirst && "bg-green-50 border-green-200",
                                    isLast && "bg-red-50 border-red-200",
                                    !isFirst && !isLast && hasSpecialFeature && "bg-amber-50 border-amber-200",
                                    !isFirst && !isLast && !hasSpecialFeature && "bg-slate-50 border-slate-200 hover:bg-slate-100"
                                )}
                            >
                                <div className="flex-shrink-0 pt-1">
                                    <div className={cn(
                                        "p-2 rounded-lg",
                                        isFirst && "bg-green-100",
                                        isLast && "bg-red-100",
                                        !isFirst && !isLast && "bg-blue-100"
                                    )}>
                                        {isFirst ? (
                                            <MapPin className="h-4 w-4 text-green-600" />
                                        ) : isLast ? (
                                            <MapPin className="h-4 w-4 text-red-600" />
                                        ) : (
                                            getInstructionIcon(segment.toll, segment.ferry, segment.tunnel, segment.bridge)
                                        )}
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-4 mb-2">
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-slate-900">
                                                {isFirst ? 'Início' : isLast ? 'Destino' : `Passo ${index}`}
                                            </p>
                                            <p className="text-sm text-slate-700 mt-1">
                                                {segment.instruction}
                                            </p>
                                            {segment.preTransitionInstruction && (
                                                <p className="text-xs text-slate-500 mt-1 italic">
                                                    Antes: {segment.preTransitionInstruction}
                                                </p>
                                            )}
                                            {segment.transitionInstruction && (
                                                <p className="text-xs text-slate-600 mt-1 font-medium">
                                                    {segment.transitionInstruction}
                                                </p>
                                            )}
                                            {segment.postTransitionInstruction && (
                                                <p className="text-xs text-slate-500 mt-1 italic">
                                                    Depois: {segment.postTransitionInstruction}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <p className="text-xs font-semibold text-slate-900">
                                                {segment.distance.toFixed(2)} km
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {formatDuration(segment.duration)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {segment.toll && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-100 text-amber-700 text-xs font-medium">
                                                <AlertCircle className="h-3 w-3" />
                                                Pedágio
                                            </span>
                                        )}
                                        {segment.ferry && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-700 text-xs font-medium">
                                                <Ship className="h-3 w-3" />
                                                Balsa
                                            </span>
                                        )}
                                        {segment.tunnel && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                                                Túnel
                                            </span>
                                        )}
                                        {segment.bridge && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-100 text-indigo-700 text-xs font-medium">
                                                <Layers className="h-3 w-3" />
                                                Ponte
                                            </span>
                                        )}
                                        {segment.roundabout && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-purple-100 text-purple-700 text-xs font-medium">
                                                Rotatória
                                            </span>
                                        )}
                                        {segment.elevation && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-100 text-emerald-700 text-xs font-medium">
                                                Elevação: {segment.elevation.toFixed(0)}m
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    )
}

