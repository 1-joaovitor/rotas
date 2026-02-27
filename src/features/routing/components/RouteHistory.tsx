import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { Trash2, Clock, MapPin } from 'lucide-react'
import { useRouteHistory } from '../hooks/useRouteHistory'
import type { RouteHistoryItem } from '../services/route-history.service'
import type { Route } from '../types'
import { cn } from '@/shared/lib/utils'

interface RouteHistoryProps {
    onSelectRoute?: (route: Route) => void
    selectedRouteId?: string
    className?: string
}

export function RouteHistory({ onSelectRoute, selectedRouteId, className }: RouteHistoryProps) {
    const { history, removeFromHistory, clearHistory } = useRouteHistory()

    if (history.length === 0) {
        return (
            <Card className={className}>
                <CardHeader>
                    <CardTitle>Histórico</CardTitle>
                    <CardDescription>Rotas calculadas anteriormente</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground py-8">
                        <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Nenhuma rota no histórico</p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    const formatDate = (timestamp: number): string => {
        const date = new Date(timestamp)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffMins = Math.floor(diffMs / 60000)

        if (diffMins < 1) return 'Agora'
        if (diffMins < 60) return `${diffMins}min atrás`
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h atrás`
        return date.toLocaleDateString('pt-BR')
    }

    const formatDuration = (seconds: number): string => {
        const hours = Math.floor(seconds / 3600)
        const minutes = Math.floor((seconds % 3600) / 60)
        return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`
    }

    return (
        <Card className={className}>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Histórico</CardTitle>
                        <CardDescription>{history.length} rota(s) salva(s)</CardDescription>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearHistory}
                        className="h-8"
                    >
                        Limpar
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {history.map((item) => (
                        <div
                            key={item.id}
                            className={cn(
                                'p-3 rounded-md border transition-colors cursor-pointer',
                                'hover:bg-accent hover:border-accent-foreground/20',
                                selectedRouteId === item.id && 'bg-accent border-primary',
                                'group'
                            )}
                            onClick={() => onSelectRoute?.(item.route)}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                        <p className="text-xs font-medium truncate">
                                            {item.label || 'Rota sem nome'}
                                        </p>
                                    </div>
                                    <p className="text-xs text-muted-foreground truncate mb-1">
                                        {item.route.origin.formatted}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate mb-2">
                                        {item.route.destination.formatted}
                                    </p>
                                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                        <span>{item.route.metrics.distance.toFixed(1)} km</span>
                                        <span>•</span>
                                        <span>{formatDuration(item.route.metrics.duration)}</span>
                                        <span>•</span>
                                        <span>{formatDate(item.createdAt)}</span>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        removeFromHistory(item.id)
                                    }}
                                    aria-label="Remover do histórico"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

