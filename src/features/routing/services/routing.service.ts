import type {
    RouteCalculationParams,
    GeoapifyRouteResponse,
    Route,
    RouteMetrics,
    RouteSegment,
    Address,
} from '../types'

export class RoutingService {
    private readonly baseURL = 'https://api.geoapify.com/v1'
    private readonly apiKey = import.meta.env.VITE_GEOAPIFY_API_KEY || ''

    async calculateRoute(
        params: RouteCalculationParams,
        vehicleSpecs?: {
            weight?: number
            height?: number
            width?: number
        }
    ): Promise<Route> {
        if (!this.apiKey) {
            throw new Error('Geoapify API key is not configured')
        }

        const searchParams = new URLSearchParams({
            waypoints: this.buildWaypoints(params),
            mode: params.mode,
            apiKey: this.apiKey,
        })

        if (params.type) {
            searchParams.append('type', params.type)
        }

        if (params.units) {
            searchParams.append('units', params.units)
        }

        if (params.lang) {
            searchParams.append('lang', params.lang)
        }

        if (params.avoid && params.avoid.length > 0) {
            searchParams.append('avoid', params.avoid.join('|'))
        }

        if (params.details && params.details.length > 0) {
            searchParams.append('details', params.details.join(','))
        }

        if (params.traffic) {
            searchParams.append('traffic', params.traffic)
        }

        if (params.max_speed) {
            searchParams.append('max_speed', params.max_speed.toString())
        }

        if (params.format) {
            searchParams.append('format', params.format)
        }

        if (vehicleSpecs?.weight) {
            searchParams.append('weight', vehicleSpecs.weight.toString())
        }

        if (vehicleSpecs?.height) {
            searchParams.append('height', vehicleSpecs.height.toString())
        }

        if (vehicleSpecs?.width) {
            searchParams.append('width', vehicleSpecs.width.toString())
        }

        const url = `${this.baseURL}/routing?${searchParams.toString()}`

        const response = await fetch(url)

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(
                errorData.message ||
                `Geoapify API error: ${response.status} ${response.statusText}`
            )
        }

        const data = await response.json() as GeoapifyRouteResponse

        return this.adaptRouteResponse(data, params)
    }

    private buildWaypoints(params: RouteCalculationParams): string {
        const waypoints: string[] = []

        waypoints.push(`${params.origin.lat},${params.origin.lon}`)

        if (params.waypoints && params.waypoints.length > 0) {
            params.waypoints.forEach((waypoint) => {
                waypoints.push(`${waypoint.lat},${waypoint.lon}`)
            })
        }

        waypoints.push(`${params.destination.lat},${params.destination.lon}`)

        return waypoints.join('|')
    }

    private adaptRouteResponse(
        response: GeoapifyRouteResponse,
        params: RouteCalculationParams
    ): Route {
        if (!response.features || response.features.length === 0) {
            throw new Error('No route found')
        }

        const feature = response.features[0]
        const properties = feature.properties

        const distance = properties.distance
        const duration = properties.time
        const distanceUnit = properties.distance_units === 'meters' ? 'km' : 'miles'

        const metrics: RouteMetrics = {
            distance: distanceUnit === 'km'
                ? Math.round((distance / 1000) * 100) / 100
                : Math.round((distance / 1609.34) * 100) / 100,
            distanceUnit: distanceUnit,
            duration: duration,
            durationUnit: 'seconds',
        }

        const allCoordinates: number[][] = []
        const segments: RouteSegment[] = []

        properties.legs.forEach((leg, legIndex) => {
            const legGeometry = feature.geometry.coordinates[legIndex] || []

            leg.steps.forEach((step) => {
                if (step.from_index === step.to_index) {
                    return
                }

                const stepGeometry = legGeometry.slice(step.from_index, step.to_index + 1)
                const stepCoordinates = stepGeometry.map((coord: number[]) => ({
                    lat: coord[1],
                    lon: coord[0],
                }))

                segments.push({
                    distance: distanceUnit === 'km'
                        ? Math.round((step.distance / 1000) * 100) / 100
                        : Math.round((step.distance / 1609.34) * 100) / 100,
                    duration: step.time,
                    instruction: step.instruction?.text,
                    instructionType: step.instruction?.type,
                    transitionInstruction: step.instruction?.transition_instruction,
                    preTransitionInstruction: step.instruction?.pre_transition_instruction,
                    postTransitionInstruction: step.instruction?.post_transition_instruction,
                    toll: step.toll,
                    ferry: step.ferry,
                    tunnel: step.tunnel,
                    bridge: step.bridge,
                    roundabout: step.roundabout,
                    elevation: step.elevation,
                    maxElevation: step.max_elevation,
                    minElevation: step.min_elevation,
                    elevationGain: step.elevation_gain,
                    coordinates: stepCoordinates,
                })

                allCoordinates.push(...stepGeometry)
            })
        })

        const flatCoordinates = feature.geometry.coordinates.flat()

        const origin: Address = params.originAddress || {
            id: `origin-${params.origin.lat}-${params.origin.lon}`,
            formatted: `${params.origin.lat}, ${params.origin.lon}`,
            coordinates: {
                lat: params.origin.lat,
                lon: params.origin.lon,
            },
        }

        const destination: Address = params.destinationAddress || {
            id: `destination-${params.destination.lat}-${params.destination.lon}`,
            formatted: `${params.destination.lat}, ${params.destination.lon}`,
            coordinates: {
                lat: params.destination.lat,
                lon: params.destination.lon,
            },
        }

        const allElevation: number[] = []
        const allElevationRange: Array<[number, number]> = []

        properties.legs.forEach((leg) => {
            if (leg.elevation) {
                allElevation.push(...leg.elevation)
            }
            if (leg.elevation_range) {
                allElevationRange.push(...leg.elevation_range)
            }
        })

        const route: Route = {
            id: `route-${Date.now()}`,
            origin,
            destination,
            metrics,
            segments,
            geometry: {
                type: 'LineString',
                coordinates: allCoordinates.length > 0
                    ? allCoordinates
                    : flatCoordinates,
            },
            waypoints: params.waypoints?.map((wp, index) => {
                const waypointAddress = params.waypointAddresses?.[index]
                return waypointAddress || {
                    id: `waypoint-${index}-${wp.lat}-${wp.lon}`,
                    formatted: `${wp.lat}, ${wp.lon}`,
                    coordinates: {
                        lat: wp.lat,
                        lon: wp.lon,
                    },
                }
            }),
            elevation: allElevation.length > 0 ? allElevation : undefined,
            elevationRange: allElevationRange.length > 0 ? allElevationRange : undefined,
        }

        return route
    }
}

export const routingService = new RoutingService()

