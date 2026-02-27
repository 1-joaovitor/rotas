import { useState, useEffect, useCallback } from 'react'
import {
    routeSharingService,
    type SharedRoute,
} from '../services/route-sharing.service'

export function useRouteSharing() {
    const [sharedRoutes, setSharedRoutes] = useState<SharedRoute[]>([])

    useEffect(() => {
        setSharedRoutes(routeSharingService.getAllSharedRoutes())
    }, [])

    const createSharedRoute = useCallback(
        (
            route: SharedRoute['route'],
            driverName?: string,
            driverPhone?: string,
            vehiclePlate?: string
        ) => {
            const newRoute = routeSharingService.createSharedRoute(
                route,
                driverName,
                driverPhone,
                vehiclePlate
            )
            setSharedRoutes(routeSharingService.getAllSharedRoutes())
            return newRoute
        },
        []
    )

    const updateRouteStatus = useCallback(
        (id: string, status: SharedRoute['status']) => {
            routeSharingService.updateRouteStatus(id, status)
            setSharedRoutes(routeSharingService.getAllSharedRoutes())
        },
        []
    )

    const updateRoutePosition = useCallback(
        (id: string, position: { lat: number; lon: number; timestamp: number; speed?: number; heading?: number; accuracy?: number }) => {
            routeSharingService.updateRoutePosition(id, position)
            setSharedRoutes(routeSharingService.getAllSharedRoutes())
        },
        []
    )

    const deleteRoute = useCallback((id: string) => {
        routeSharingService.deleteSharedRoute(id)
        setSharedRoutes(routeSharingService.getAllSharedRoutes())
    }, [])

    const refreshRoutes = useCallback(() => {
        setSharedRoutes(routeSharingService.getAllSharedRoutes())
    }, [])

    return {
        sharedRoutes,
        createSharedRoute,
        updateRouteStatus,
        updateRoutePosition,
        deleteRoute,
        refreshRoutes,
    }
}

