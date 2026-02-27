export interface Address {
    id: string
    formatted: string
    street?: string
    number?: string
    city?: string
    state?: string
    country?: string
    postalCode?: string
    coordinates: {
        lat: number
        lon: number
    }
}

export interface RouteRequest {
    origin: Address
    destination: Address
    vehicleType: VehicleType
    avoidFeatures?: AvoidFeature[]
    avoidCountries?: string[]
}

export type VehicleType =
    | 'drive'
    | 'car'
    | 'motorcycle'
    | 'scooter'
    | 'bicycle'
    | 'truck'
    | 'light_truck'
    | 'medium_truck'
    | 'heavy_truck'
    | 'truck_dangerous_goods'
    | 'long_truck'
    | 'bus'

export type RouteOptimizationType = 'balanced' | 'short' | 'less_maneuvers'

export type RouteUnits = 'metric' | 'imperial'

export type RouteDetails = 'instruction_details' | 'route_details' | 'elevation'

export type TrafficModel = 'free_flow' | 'approximated'

export type AvoidFeature = 'tolls' | 'ferries' | 'highways'

export interface RouteMetrics {
    distance: number
    distanceUnit: 'km' | 'miles'
    duration: number
    durationUnit: 'seconds' | 'minutes' | 'hours'
    fuelCost?: number
    tollCost?: number
}

export interface RouteSegment {
    distance: number
    duration: number
    instruction?: string
    instructionType?: string
    transitionInstruction?: string
    preTransitionInstruction?: string
    postTransitionInstruction?: string
    toll?: boolean
    ferry?: boolean
    tunnel?: boolean
    bridge?: boolean
    roundabout?: boolean
    elevation?: number
    maxElevation?: number
    minElevation?: number
    elevationGain?: number
    coordinates: {
        lat: number
        lon: number
    }[]
}

export interface Route {
    id: string
    origin: Address
    destination: Address
    metrics: RouteMetrics
    segments: RouteSegment[]
    geometry: {
        type: 'LineString'
        coordinates: number[][]
    }
    waypoints?: Address[]
    elevation?: number[]
    elevationRange?: Array<[number, number]>
}

export interface AutocompleteSuggestion {
    id: string
    formatted: string
    address: {
        street?: string
        houseNumber?: string
        city?: string
        state?: string
        country?: string
        postalCode?: string
    }
    coordinates: {
        lat: number
        lon: number
    }
}

export interface GeoapifyRouteResponse {
    type: 'FeatureCollection'
    features: Array<{
        type: 'Feature'
        geometry: {
            type: 'MultiLineString'
            coordinates: number[][][]
        }
        properties: {
            mode: string
            waypoints: Array<{
                location: [number, number]
                original_index: number
            }>
            units: 'metric' | 'imperial'
            distance: number
            distance_units: 'meters' | 'miles'
            time: number
            legs: Array<{
                distance: number
                time: number
                steps: Array<{
                    from_index: number
                    to_index: number
                    distance: number
                    time: number
                    instruction?: {
                        text: string
                        type?: string
                        transition_instruction?: string
                        pre_transition_instruction?: string
                        post_transition_instruction?: string
                    }
                    toll?: boolean
                    ferry?: boolean
                    tunnel?: boolean
                    bridge?: boolean
                    roundabout?: boolean
                    speed?: number
                    speed_limit?: number
                    truck_speed_limit?: number
                    surface?: string
                    road_class?: string
                    name?: string
                    elevation?: number
                    max_elevation?: number
                    min_elevation?: number
                    elevation_gain?: number
                }>
                elevation?: number[]
                elevation_range?: Array<[number, number]>
                country_codes?: string[]
            }>
            toll?: boolean
            ferry?: boolean
        }
    }>
}

export interface GeoapifyAutocompleteResponse {
    type: string
    features: Array<{
        type: string
        properties: {
            formatted: string
            address_line1?: string
            address_line2?: string
            housenumber?: string
            street?: string
            city?: string
            state?: string
            country?: string
            postcode?: string
            lat: number
            lon: number
        }
        geometry: {
            type: string
            coordinates: [number, number]
        }
    }>
}

export interface RouteCalculationParams {
    origin: {
        lat: number
        lon: number
    }
    destination: {
        lat: number
        lon: number
    }
    originAddress?: Address
    destinationAddress?: Address
    waypointAddresses?: Address[]
    mode: VehicleType
    waypoints?: Array<{
        lat: number
        lon: number
    }>
    type?: RouteOptimizationType
    units?: RouteUnits
    lang?: string
    avoid?: string[]
    details?: RouteDetails[]
    traffic?: TrafficModel
    max_speed?: number
    format?: 'geojson' | 'json' | 'xml'
}

export interface AutocompleteParams {
    text: string
    limit?: number
    country?: string
    filter?: string
}

