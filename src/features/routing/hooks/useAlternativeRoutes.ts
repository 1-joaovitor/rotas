import { useMutation } from '@tanstack/react-query'
import { routingService } from '../services/routing.service'
import type {
    RouteCalculationParams,
    Route,
    Address,
    VehicleType,
    RouteUnits,
    RouteDetails,
    TrafficModel,
} from '../types'

interface CalculateAlternativeRoutesParams {
    origin: Address
    destination: Address
    vehicleType: VehicleType
    avoidFeatures?: string[]
    waypoints?: Address[]
    vehicleSpecs?: {
        weight?: number
        height?: number
        width?: number
    }
    units?: RouteUnits
    lang?: string
    details?: RouteDetails[]
    traffic?: TrafficModel
    maxSpeed?: number
}

export interface AlternativeRoutes {
    balanced: Route | null
    short: Route | null
    lessManeuvers: Route | null
}

export function useAlternativeRoutes() {
    return useMutation<AlternativeRoutes, Error, CalculateAlternativeRoutesParams>({
        mutationFn: async (params) => {
                const baseParams: Omit<RouteCalculationParams, 'type'> = {
                    origin: {
                        lat: params.origin.coordinates.lat,
                        lon: params.origin.coordinates.lon,
                    },
                    destination: {
                        lat: params.destination.coordinates.lat,
                        lon: params.destination.coordinates.lon,
                    },
                    originAddress: params.origin,
                    destinationAddress: params.destination,
                    waypointAddresses: params.waypoints,
                    mode: params.vehicleType,
                    avoid: params.avoidFeatures,
                    waypoints: params.waypoints?.map((wp) => ({
                        lat: wp.coordinates.lat,
                        lon: wp.coordinates.lon,
                    })),
                    units: params.units,
                    lang: params.lang,
                    details: params.details || ['instruction_details', 'elevation'],
                    traffic: params.traffic,
                    max_speed: params.maxSpeed,
                }

            const [balanced, short, lessManeuvers] = await Promise.allSettled([
                routingService.calculateRoute({ ...baseParams, type: 'balanced' }, params.vehicleSpecs),
                routingService.calculateRoute({ ...baseParams, type: 'short' }, params.vehicleSpecs),
                routingService.calculateRoute({ ...baseParams, type: 'less_maneuvers' }, params.vehicleSpecs),
            ])

            return {
                balanced: balanced.status === 'fulfilled' ? balanced.value : null,
                short: short.status === 'fulfilled' ? short.value : null,
                lessManeuvers: lessManeuvers.status === 'fulfilled' ? lessManeuvers.value : null,
            }
        },
    })
}

