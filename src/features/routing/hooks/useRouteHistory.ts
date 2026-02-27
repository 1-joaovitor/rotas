import { useState, useEffect } from 'react'
import { routeHistoryService, type RouteHistoryItem } from '../services/route-history.service'

export function useRouteHistory() {
    const [history, setHistory] = useState<RouteHistoryItem[]>([])

    useEffect(() => {
        setHistory(routeHistoryService.getAll())
    }, [])

    const addToHistory = (route: RouteHistoryItem['route'], label?: string) => {
        routeHistoryService.add(route, label)
        setHistory(routeHistoryService.getAll())
    }

    const removeFromHistory = (id: string) => {
        routeHistoryService.remove(id)
        setHistory(routeHistoryService.getAll())
    }

    const clearHistory = () => {
        routeHistoryService.clear()
        setHistory([])
    }

    return {
        history,
        addToHistory,
        removeFromHistory,
        clearHistory,
    }
}

