import { useMutation } from '@tanstack/react-query'
import { routingService } from '../services/routing.service'
import type {
    RouteCalculationParams,
    Route,
    Address,
    VehicleType,
    RouteOptimizationType,
    RouteUnits,
    RouteDetails,
    TrafficModel,
} from '../types'

interface CalculateRouteParams {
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
    routeType?: RouteOptimizationType
    units?: RouteUnits
    lang?: string
    details?: RouteDetails[]
    traffic?: TrafficModel
    maxSpeed?: number
}

export function useRoute() {
    return useMutation<Route, Error, CalculateRouteParams>({
        mutationFn: async (params) => {
            const routeParams: RouteCalculationParams = {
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
                type: params.routeType,
                units: params.units,
                lang: params.lang,
                details: params.details || ['instruction_details', 'elevation'],
                traffic: params.traffic,
                max_speed: params.maxSpeed,
            }

            return routingService.calculateRoute(routeParams, params.vehicleSpecs)
        },
    })
}

