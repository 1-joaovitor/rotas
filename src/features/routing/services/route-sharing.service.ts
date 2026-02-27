import type { Route } from '../types'

export interface SharedRoute {
    id: string
    route: Route
    driverName?: string
    driverPhone?: string
    vehiclePlate?: string
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
    createdAt: number
    startedAt?: number
    completedAt?: number
    currentPosition?: {
        lat: number
        lon: number
        timestamp: number
        speed?: number
        heading?: number
        accuracy?: number
    }
}

export class RouteSharingService {
    private readonly storageKey = 'shared_routes'
    private readonly currentRouteKey = 'current_route_tracking'

    createSharedRoute(
        route: Route,
        driverName?: string,
        driverPhone?: string,
        vehiclePlate?: string
    ): SharedRoute {
        const sharedRoute: SharedRoute = {
            id: `route_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            route,
            driverName,
            driverPhone,
            vehiclePlate,
            status: 'pending',
            createdAt: Date.now(),
        }

        const routes = this.getAllSharedRoutes()
        routes.push(sharedRoute)
        this.saveSharedRoutes(routes)

        return sharedRoute
    }

    getSharedRoute(id: string): SharedRoute | null {
        const routes = this.getAllSharedRoutes()
        return routes.find((r) => r.id === id) || null
    }

    getAllSharedRoutes(): SharedRoute[] {
        if (typeof window === 'undefined') return []
        const stored = localStorage.getItem(this.storageKey)
        return stored ? JSON.parse(stored) : []
    }

    updateRouteStatus(id: string, status: SharedRoute['status']): void {
        const routes = this.getAllSharedRoutes()
        const route = routes.find((r) => r.id === id)
        if (route) {
            route.status = status
            if (status === 'in_progress' && !route.startedAt) {
                route.startedAt = Date.now()
            }
            if (status === 'completed' && !route.completedAt) {
                route.completedAt = Date.now()
            }
            this.saveSharedRoutes(routes)
        }
    }

    updateRoutePosition(
        id: string,
        position: { lat: number; lon: number; timestamp: number; speed?: number; heading?: number; accuracy?: number }
    ): void {
        const routes = this.getAllSharedRoutes()
        const route = routes.find((r) => r.id === id)
        if (route) {
            route.currentPosition = position
            this.saveSharedRoutes(routes)
        }
    }

    updateSharedRoute(updatedRoute: SharedRoute): void {
        const routes = this.getAllSharedRoutes()
        const index = routes.findIndex((r) => r.id === updatedRoute.id)
        if (index !== -1) {
            routes[index] = updatedRoute
            this.saveSharedRoutes(routes)
        }
    }

    setCurrentTrackingRoute(id: string | null): void {
        if (typeof window === 'undefined') return
        if (id) {
            localStorage.setItem(this.currentRouteKey, id)
        } else {
            localStorage.removeItem(this.currentRouteKey)
        }
    }

    getCurrentTrackingRoute(): string | null {
        if (typeof window === 'undefined') return null
        return localStorage.getItem(this.currentRouteKey)
    }

    deleteSharedRoute(id: string): void {
        const routes = this.getAllSharedRoutes()
        const filtered = routes.filter((r) => r.id !== id)
        this.saveSharedRoutes(filtered)
    }

    private saveSharedRoutes(routes: SharedRoute[]): void {
        if (typeof window === 'undefined') return
        localStorage.setItem(this.storageKey, JSON.stringify(routes))
    }

    getShareLink(id: string): string {
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
        return `${baseUrl}/route/${id}`
    }
}

export const routeSharingService = new RouteSharingService()

