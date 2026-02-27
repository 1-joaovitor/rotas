import { useEffect, useMemo, useState } from 'react'
import { useMap } from 'react-leaflet'
import { Polyline, Marker, Popup } from 'react-leaflet'
import { MapProvider } from '@/shared/map'
import { Card, CardContent } from '@/shared/ui/card'
import { RouteTracking, type TrackingPosition } from './RouteTracking'
import { AddressModal } from './AddressModal'
import { cn } from '@/shared/lib/utils'
import type { Route, Address } from '../types'
import L from 'leaflet'

if (typeof window !== 'undefined') {
    delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    })
}

interface RouteMapProps {
    route: Route | null
    alternativeRoutes?: {
        balanced: Route | null
        short: Route | null
        lessManeuvers: Route | null
    } | null
    formPoints?: {
        origin?: Address
        destination?: Address
        waypoints?: Address[]
    }
    isTracking?: boolean
    trackingPosition?: TrackingPosition | null
    className?: string
}

const createIcon = (color: string) => {
    return L.divIcon({
        className: 'custom-marker',
        html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          transform: rotate(45deg);
          color: white;
          font-size: 16px;
          font-weight: bold;
        ">📍</div>
      </div>
    `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
    })
}

const originIcon = createIcon('#22c55e')
const destinationIcon = createIcon('#ef4444')
const DEFAULT_CENTER: [number, number] = [-14.235, -51.9253]
const DEFAULT_ZOOM = 5

function MapBounds({
    route,
    alternativeRoutes,
    formPoints
}: {
    route: Route | null
    alternativeRoutes?: {
        balanced: Route | null
        short: Route | null
        lessManeuvers: Route | null
    } | null
    formPoints?: {
        origin?: Address
        destination?: Address
        waypoints?: Address[]
    }
}) {
    const map = useMap()

    useEffect(() => {
        if (!map) return

        try {
            const points: [number, number][] = []

            if (alternativeRoutes) {
                const allRoutes = [alternativeRoutes.balanced, alternativeRoutes.short, alternativeRoutes.lessManeuvers].filter(Boolean) as Route[]
                allRoutes.forEach((r) => {
                    const coordinates = r.geometry.coordinates.map((coord) => [
                        coord[1],
                        coord[0],
                    ]) as [number, number][]
                    points.push(...coordinates)
                })
                if (allRoutes.length > 0) {
                    const firstRoute = allRoutes[0]
                    points.push(
                        [firstRoute.origin.coordinates.lat, firstRoute.origin.coordinates.lon],
                        [firstRoute.destination.coordinates.lat, firstRoute.destination.coordinates.lon]
                    )
                }
            } else if (route) {
                const coordinates = route.geometry.coordinates.map((coord) => [
                    coord[1],
                    coord[0],
                ]) as [number, number][]

                const origin: [number, number] = [
                    route.origin.coordinates.lat,
                    route.origin.coordinates.lon,
                ]

                const destination: [number, number] = [
                    route.destination.coordinates.lat,
                    route.destination.coordinates.lon,
                ]

                const waypoints: [number, number][] = route.waypoints
                    ? route.waypoints.map((wp) => [wp.coordinates.lat, wp.coordinates.lon])
                    : []

                points.push(...[origin, ...waypoints, ...coordinates, destination])
            } else if (formPoints) {
                if (formPoints.origin) {
                    points.push([
                        formPoints.origin.coordinates.lat,
                        formPoints.origin.coordinates.lon,
                    ])
                }

                if (formPoints.waypoints) {
                    formPoints.waypoints.forEach((wp) => {
                        if (wp && wp.coordinates.lat && wp.coordinates.lon) {
                            points.push([wp.coordinates.lat, wp.coordinates.lon])
                        }
                    })
                }

                if (formPoints.destination) {
                    points.push([
                        formPoints.destination.coordinates.lat,
                        formPoints.destination.coordinates.lon,
                    ])
                }
            }

            if (points.length > 0) {
                const bounds = L.latLngBounds(points)
                map.fitBounds(bounds, {
                    padding: [50, 50],
                    maxZoom: 15,
                })
            }
        } catch (error) {
            console.error('Error fitting map bounds:', error)
        }
    }, [map, route, alternativeRoutes, formPoints])

    return null
}

function RoutePolyline({ route, color = '#3b82f6', weight = 5, opacity = 0.8, dashArray }: { route: Route; color?: string; weight?: number; opacity?: number; dashArray?: string }) {
    const coordinates = useMemo(() => {
        return route.geometry.coordinates.map((coord) => [
            coord[1],
            coord[0],
        ]) as [number, number][]
    }, [route.geometry.coordinates])

    return (
        <Polyline
            positions={coordinates}
            pathOptions={{
                color,
                weight,
                opacity,
                dashArray,
            }}
        />
    )
}

function AlternativeRoutesPolylines({
    alternativeRoutes,
    selectedRouteId,
}: {
    alternativeRoutes: {
        balanced: Route | null
        short: Route | null
        lessManeuvers: Route | null
    }
    selectedRouteId: string | null
}) {
    const routes = [
        { route: alternativeRoutes.balanced, color: '#3b82f6' },
        { route: alternativeRoutes.short, color: '#22c55e' },
        { route: alternativeRoutes.lessManeuvers, color: '#a855f7' },
    ].filter((item) => item.route !== null)

    return (
        <>
            {routes.map(({ route, color }) => {
                if (!route) return null
                const isSelected = selectedRouteId === route.id
                return (
                    <RoutePolyline
                        key={route.id}
                        route={route}
                        color={color}
                        weight={isSelected ? 6 : 4}
                        opacity={isSelected ? 1 : 0.5}
                        dashArray={isSelected ? undefined : '10, 5'}
                    />
                )
            })}
        </>
    )
}

const waypointIcon = createIcon('#f59e0b')

function RouteMarkers({
    route,
    formPoints
}: {
    route: Route | null
    formPoints?: {
        origin?: Address
        destination?: Address
        waypoints?: Address[]
    }
}) {
    const [selectedAddress, setSelectedAddress] = useState<{
        address: Address
        label: string
        type: 'origin' | 'waypoint' | 'destination'
    } | null>(null)

    const formatAddress = (addr: Address): string => {
        const parts: string[] = []
        if (addr.street) {
            parts.push(addr.street)
            if (addr.number) {
                parts[parts.length - 1] += `, ${addr.number}`
            }
        }
        if (addr.city) parts.push(addr.city)
        if (addr.state) parts.push(addr.state)
        return parts.length > 0 ? parts.join(', ') : addr.formatted
    }
    if (route) {
        const origin: [number, number] = [
            route.origin.coordinates.lat,
            route.origin.coordinates.lon,
        ]

        const destination: [number, number] = [
            route.destination.coordinates.lat,
            route.destination.coordinates.lon,
        ]

        return (
            <>
                {selectedAddress && (
                    <AddressModal
                        address={selectedAddress.address}
                        label={selectedAddress.label}
                        type={selectedAddress.type}
                        onClose={() => setSelectedAddress(null)}
                    />
                )}
                <Marker 
                    position={origin} 
                    icon={originIcon}
                    eventHandlers={{
                        click: () => {
                            setSelectedAddress({
                                address: route.origin,
                                label: 'Origem',
                                type: 'origin',
                            })
                        },
                    }}
                >
                    <Popup>
                        <div className="text-sm">
                            <p className="font-semibold text-green-600 mb-1">Origem</p>
                            <p className="text-muted-foreground mb-2">
                                {formatAddress(route.origin)}
                            </p>
                            <button
                                onClick={() => {
                                    setSelectedAddress({
                                        address: route.origin,
                                        label: 'Origem',
                                        type: 'origin',
                                    })
                                }}
                                className="text-xs text-blue-600 hover:text-blue-700 underline"
                            >
                                Ver endereço completo
                            </button>
                        </div>
                    </Popup>
                </Marker>
                {route.waypoints && route.waypoints.length > 0 && (
                    <>
                        {route.waypoints.map((waypoint, index) => (
                            <Marker
                                key={waypoint.id || `waypoint-${index}`}
                                position={[waypoint.coordinates.lat, waypoint.coordinates.lon]}
                                icon={waypointIcon}
                                eventHandlers={{
                                    click: () => {
                                        setSelectedAddress({
                                            address: waypoint,
                                            label: `Parada ${index + 1}`,
                                            type: 'waypoint',
                                        })
                                    },
                                }}
                            >
                                <Popup>
                                    <div className="text-sm">
                                        <p className="font-semibold text-amber-600 mb-1">Parada {index + 1}</p>
                                        <p className="text-muted-foreground mb-2">
                                            {formatAddress(waypoint)}
                                        </p>
                                        <button
                                            onClick={() => {
                                                setSelectedAddress({
                                                    address: waypoint,
                                                    label: `Parada ${index + 1}`,
                                                    type: 'waypoint',
                                                })
                                            }}
                                            className="text-xs text-blue-600 hover:text-blue-700 underline"
                                        >
                                            Ver endereço completo
                                        </button>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </>
                )}
                <Marker 
                    position={destination} 
                    icon={destinationIcon}
                    eventHandlers={{
                        click: () => {
                            setSelectedAddress({
                                address: route.destination,
                                label: 'Destino',
                                type: 'destination',
                            })
                        },
                    }}
                >
                    <Popup>
                        <div className="text-sm">
                            <p className="font-semibold text-red-600 mb-1">Destino</p>
                            <p className="text-muted-foreground mb-2">
                                {formatAddress(route.destination)}
                            </p>
                            <button
                                onClick={() => {
                                    setSelectedAddress({
                                        address: route.destination,
                                        label: 'Destino',
                                        type: 'destination',
                                    })
                                }}
                                className="text-xs text-blue-600 hover:text-blue-700 underline"
                            >
                                Ver endereço completo
                            </button>
                        </div>
                    </Popup>
                </Marker>
            </>
        )
    }

    if (formPoints) {
        return (
            <>
                {selectedAddress && (
                    <AddressModal
                        address={selectedAddress.address}
                        label={selectedAddress.label}
                        type={selectedAddress.type}
                        onClose={() => setSelectedAddress(null)}
                    />
                )}
                {formPoints.origin && formPoints.origin.coordinates.lat && formPoints.origin.coordinates.lon && (
                    <Marker
                        position={[
                            formPoints.origin.coordinates.lat,
                            formPoints.origin.coordinates.lon,
                        ]}
                        icon={originIcon}
                        eventHandlers={{
                            click: () => {
                                setSelectedAddress({
                                    address: formPoints.origin!,
                                    label: 'Origem',
                                    type: 'origin',
                                })
                            },
                        }}
                    >
                        <Popup>
                            <div className="text-sm">
                                <p className="font-semibold text-green-600 mb-1">Origem</p>
                                <p className="text-muted-foreground mb-2">
                                    {formatAddress(formPoints.origin)}
                                </p>
                                <button
                                    onClick={() => {
                                        setSelectedAddress({
                                            address: formPoints.origin!,
                                            label: 'Origem',
                                            type: 'origin',
                                        })
                                    }}
                                    className="text-xs text-blue-600 hover:text-blue-700 underline"
                                >
                                    Ver endereço completo
                                </button>
                            </div>
                        </Popup>
                    </Marker>
                )}
                {formPoints.waypoints && formPoints.waypoints.length > 0 && (
                    <>
                        {formPoints.waypoints.map((waypoint, index) => {
                            if (!waypoint || !waypoint.coordinates.lat || !waypoint.coordinates.lon) {
                                return null
                            }
                            return (
                                <Marker
                                    key={waypoint.id || `form-waypoint-${index}`}
                                    position={[waypoint.coordinates.lat, waypoint.coordinates.lon]}
                                    icon={waypointIcon}
                                    eventHandlers={{
                                        click: () => {
                                            setSelectedAddress({
                                                address: waypoint,
                                                label: `Parada ${index + 1}`,
                                                type: 'waypoint',
                                            })
                                        },
                                    }}
                                >
                                    <Popup>
                                        <div className="text-sm">
                                            <p className="font-semibold text-amber-600 mb-1">Parada {index + 1}</p>
                                            <p className="text-muted-foreground mb-2">
                                                {formatAddress(waypoint)}
                                            </p>
                                            <button
                                                onClick={() => {
                                                    setSelectedAddress({
                                                        address: waypoint,
                                                        label: `Parada ${index + 1}`,
                                                        type: 'waypoint',
                                                    })
                                                }}
                                                className="text-xs text-blue-600 hover:text-blue-700 underline"
                                            >
                                                Ver endereço completo
                                            </button>
                                        </div>
                                    </Popup>
                                </Marker>
                            )
                        })}
                    </>
                )}
                {formPoints.destination && formPoints.destination.coordinates.lat && formPoints.destination.coordinates.lon && (
                    <Marker
                        position={[
                            formPoints.destination.coordinates.lat,
                            formPoints.destination.coordinates.lon,
                        ]}
                        icon={destinationIcon}
                        eventHandlers={{
                            click: () => {
                                setSelectedAddress({
                                    address: formPoints.destination!,
                                    label: 'Destino',
                                    type: 'destination',
                                })
                            },
                        }}
                    >
                        <Popup>
                            <div className="text-sm">
                                <p className="font-semibold text-red-600 mb-1">Destino</p>
                                <p className="text-muted-foreground mb-2">
                                    {formatAddress(formPoints.destination)}
                                </p>
                                <button
                                    onClick={() => {
                                        setSelectedAddress({
                                            address: formPoints.destination!,
                                            label: 'Destino',
                                            type: 'destination',
                                        })
                                    }}
                                    className="text-xs text-blue-600 hover:text-blue-700 underline"
                                >
                                    Ver endereço completo
                                </button>
                            </div>
                        </Popup>
                    </Marker>
                )}
            </>
        )
    }

    return null
}

export function RouteMap({ route, alternativeRoutes, formPoints, isTracking, trackingPosition, className }: RouteMapProps) {
    const center: [number, number] = useMemo(() => {
        if (route) {
            return [route.origin.coordinates.lat, route.origin.coordinates.lon]
        }
        if (formPoints?.origin && formPoints.origin.coordinates.lat && formPoints.origin.coordinates.lon) {
            return [formPoints.origin.coordinates.lat, formPoints.origin.coordinates.lon]
        }
        return DEFAULT_CENTER
    }, [route, formPoints])

    const zoom = route ? 10 : DEFAULT_ZOOM

    return (
        <Card className={cn("border-0 shadow-lg bg-white/80 backdrop-blur-sm", className)}>
            <CardContent className="p-0 h-[600px] lg:h-[calc(100vh-12rem)] relative overflow-hidden rounded-lg">
                <div style={{ height: '100%', width: '100%' }}>
                    <MapProvider center={center} zoom={zoom} key={route?.id || alternativeRoutes ? 'alternatives' : 'default'}>
                        <MapBounds route={route} alternativeRoutes={alternativeRoutes} formPoints={formPoints} />
                        {alternativeRoutes ? (
                            <>
                                <AlternativeRoutesPolylines
                                    alternativeRoutes={alternativeRoutes}
                                    selectedRouteId={route?.id || null}
                                />
                                <RouteMarkers route={route || alternativeRoutes.balanced || alternativeRoutes.short || alternativeRoutes.lessManeuvers} formPoints={formPoints} />
                            </>
                        ) : (
                            <>
                                {route && <RoutePolyline route={route} />}
                                <RouteMarkers route={route} formPoints={formPoints} />
                            </>
                        )}
                        {route && isTracking && trackingPosition && (
                            <RouteTracking
                                position={trackingPosition}
                                isActive={isTracking || false}
                            />
                        )}
                    </MapProvider>
                </div>
            </CardContent>
        </Card>
    )
}
