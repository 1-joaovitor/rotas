import { useState, useEffect, useRef, useCallback } from 'react'

export interface Position {
    lat: number
    lon: number
    accuracy: number
    timestamp: number
    speed?: number
    heading?: number
}

export interface TrackingOptions {
    enableHighAccuracy?: boolean
    timeout?: number
    maximumAge?: number
    updateInterval?: number
}

export interface UseRealTimeTrackingReturn {
    position: Position | null
    isTracking: boolean
    error: GeolocationPositionError | null
    startTracking: () => void
    stopTracking: () => void
    distanceFromRoute?: number
}

export function useRealTimeTracking(
    route: { geometry: { coordinates: number[][] } } | null,
    options: TrackingOptions = {}
): UseRealTimeTrackingReturn {
    const [position, setPosition] = useState<Position | null>(null)
    const [isTracking, setIsTracking] = useState(false)
    const [error, setError] = useState<GeolocationPositionError | null>(null)
    const watchIdRef = useRef<number | null>(null)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)

    const {
        enableHighAccuracy = true,
        timeout = 10000,
        maximumAge = 0,
        updateInterval = 1000,
    } = options

    const calculateDistanceFromRoute = useCallback(
        (lat: number, lon: number): number => {
            if (!route || !route.geometry.coordinates.length) return 0

            let minDistance = Infinity

            route.geometry.coordinates.forEach((coord) => {
                const [coordLon, coordLat] = coord
                const distance = haversineDistance(lat, lon, coordLat, coordLon)
                if (distance < minDistance) {
                    minDistance = distance
                }
            })

            return minDistance
        },
        [route]
    )

    const startTracking = useCallback(() => {
        if (!navigator.geolocation) {
            setError({
                code: 0,
                message: 'Geolocalização não suportada pelo navegador',
                PERMISSION_DENIED: 1,
                POSITION_UNAVAILABLE: 2,
                TIMEOUT: 3,
            } as GeolocationPositionError)
            return
        }

        setIsTracking(true)
        setError(null)

        const watchOptions: PositionOptions = {
            enableHighAccuracy,
            timeout,
            maximumAge,
        }

        watchIdRef.current = navigator.geolocation.watchPosition(
            (geoPosition) => {
                const newPosition: Position = {
                    lat: geoPosition.coords.latitude,
                    lon: geoPosition.coords.longitude,
                    accuracy: geoPosition.coords.accuracy || 0,
                    timestamp: geoPosition.timestamp,
                    speed: geoPosition.coords.speed || undefined,
                    heading: geoPosition.coords.heading || undefined,
                }

                setPosition(newPosition)
            },
            (err) => {
                setError(err)
                setIsTracking(false)
                if (watchIdRef.current !== null) {
                    navigator.geolocation.clearWatch(watchIdRef.current)
                    watchIdRef.current = null
                }
            },
            watchOptions
        )
    }, [enableHighAccuracy, timeout, maximumAge])

    const stopTracking = useCallback(() => {
        if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current)
            watchIdRef.current = null
        }
        if (intervalRef.current !== null) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
        }
        setIsTracking(false)
    }, [])

    useEffect(() => {
        return () => {
            stopTracking()
        }
    }, [stopTracking])

    const distanceFromRoute = position
        ? calculateDistanceFromRoute(position.lat, position.lon)
        : undefined

    return {
        position,
        isTracking,
        error,
        startTracking,
        stopTracking,
        distanceFromRoute,
    }
}

function haversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 6371000
    const dLat = toRad(lat2 - lat1)
    const dLon = toRad(lon2 - lon1)
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
}

function toRad(degrees: number): number {
    return (degrees * Math.PI) / 180
}

