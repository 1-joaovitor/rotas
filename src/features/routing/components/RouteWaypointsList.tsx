import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { MapPin, ArrowUp, ArrowDown, GripVertical } from 'lucide-react'
import type { Address } from '../types'
import { cn } from '@/shared/lib/utils'

interface RouteWaypointsListProps {
    origin: Address
    waypoints: Address[]
    destination: Address
    onReorder?: (newOrder: Address[]) => void
    editable?: boolean
}

export function RouteWaypointsList({
    origin,
    waypoints,
    destination,
    onReorder,
    editable = false,
}: RouteWaypointsListProps) {
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

    const allPoints = [
        { address: origin, label: 'Origem', type: 'origin' as const },
        ...waypoints.map((wp, idx) => ({
            address: wp,
            label: `Parada ${idx + 1}`,
            type: 'waypoint' as const,
            index: idx,
        })),
        { address: destination, label: 'Destino', type: 'destination' as const },
    ]

    const handleMoveUp = (index: number) => {
        if (index <= 1 || !onReorder) return
        const newWaypoints = [...waypoints]
        const waypointIndex = index - 1
        if (waypointIndex > 0) {
            const temp = newWaypoints[waypointIndex - 1]
            newWaypoints[waypointIndex - 1] = newWaypoints[waypointIndex]
            newWaypoints[waypointIndex] = temp
            onReorder(newWaypoints)
        }
    }

    const handleMoveDown = (index: number) => {
        if (index === 0 || index >= allPoints.length - 1 || !onReorder) return
        const newWaypoints = [...waypoints]
        const waypointIndex = index - 1
        if (waypointIndex < newWaypoints.length - 1) {
            const temp = newWaypoints[waypointIndex]
            newWaypoints[waypointIndex] = newWaypoints[waypointIndex + 1]
            newWaypoints[waypointIndex + 1] = temp
            onReorder(newWaypoints)
        }
    }

    const formatAddress = (address: Address) => {
        const parts = []
        if (address.street) {
            parts.push(address.street)
            if (address.number) {
                parts[parts.length - 1] += `, ${address.number}`
            }
        }
        if (address.city) parts.push(address.city)
        if (address.state) parts.push(address.state)
        return parts.length > 0 ? parts.join(', ') : address.formatted
    }

    return (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                        <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                        <CardTitle className="text-white text-xl">Ordem da Rota</CardTitle>
                        <CardDescription className="text-blue-100 text-sm mt-1">
                            {editable ? 'Reordene os pontos conforme necessário' : 'Sequência de endereços da rota'}
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="space-y-3">
                    {allPoints.map((point, index) => {
                        const isOrigin = point.type === 'origin'
                        const isDestination = point.type === 'destination'
                        const isWaypoint = point.type === 'waypoint'

                        return (
                            <div
                                key={`${point.address.id}-${index}`}
                                className={cn(
                                    'flex items-start gap-3 p-4 rounded-lg border-2 transition-all',
                                    isOrigin && 'bg-green-50 border-green-200',
                                    isDestination && 'bg-red-50 border-red-200',
                                    isWaypoint && 'bg-amber-50 border-amber-200',
                                    draggedIndex === index && 'opacity-50'
                                )}
                            >
                                <div className={cn(
                                    'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                                    isOrigin && 'bg-green-600 text-white',
                                    isDestination && 'bg-red-600 text-white',
                                    isWaypoint && 'bg-amber-600 text-white'
                                )}>
                                    {index + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <p className={cn(
                                            'text-sm font-semibold',
                                            isOrigin && 'text-green-700',
                                            isDestination && 'text-red-700',
                                            isWaypoint && 'text-amber-700'
                                        )}>
                                            {point.label}
                                        </p>
                                    </div>
                                    <p className="text-sm text-slate-700 font-medium">
                                        {formatAddress(point.address)}
                                    </p>
                                    {point.address.city && (
                                        <p className="text-xs text-slate-500 mt-1">
                                            {[point.address.city, point.address.state]
                                                .filter(Boolean)
                                                .join(', ')}
                                        </p>
                                    )}
                                </div>
                                {editable && onReorder && isWaypoint && (
                                    <div className="flex flex-col gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            onClick={() => handleMoveUp(index)}
                                            disabled={index <= 1}
                                            title="Mover para cima"
                                        >
                                            <ArrowUp className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            onClick={() => handleMoveDown(index)}
                                            disabled={index >= allPoints.length - 1}
                                            title="Mover para baixo"
                                        >
                                            <ArrowDown className="h-3 w-3" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    )
}

