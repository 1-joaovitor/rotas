import type { Route } from '../types'

const STORAGE_KEY = 'truck-route-history'
const MAX_HISTORY_ITEMS = 10

export interface RouteHistoryItem {
    id: string
    route: Route
    createdAt: number
    label?: string
}

export class RouteHistoryService {
    private getHistory(): RouteHistoryItem[] {
        if (typeof window === 'undefined') return []

        try {
            const stored = localStorage.getItem(STORAGE_KEY)
            if (!stored) return []
            return JSON.parse(stored) as RouteHistoryItem[]
        } catch {
            return []
        }
    }

    private saveHistory(history: RouteHistoryItem[]): void {
        if (typeof window === 'undefined') return

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
        } catch {
            console.error('Failed to save route history')
        }
    }

    getAll(): RouteHistoryItem[] {
        return this.getHistory()
    }

    add(route: Route, label?: string): void {
        const history = this.getHistory()
        const newItem: RouteHistoryItem = {
            id: `route-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
            route,
            createdAt: Date.now(),
            label,
        }

        const updatedHistory = [newItem, ...history].slice(0, MAX_HISTORY_ITEMS)
        this.saveHistory(updatedHistory)
    }

    remove(id: string): void {
        const history = this.getHistory()
        const updatedHistory = history.filter((item) => item.id !== id)
        this.saveHistory(updatedHistory)
    }

    clear(): void {
        this.saveHistory([])
    }

    getById(id: string): RouteHistoryItem | null {
        const history = this.getHistory()
        return history.find((item) => item.id === id) || null
    }
}

export const routeHistoryService = new RouteHistoryService()

