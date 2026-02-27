import type { GeoapifyAutocompleteResponse, AutocompleteSuggestion, AutocompleteParams } from '../types'

export class GeocodingService {
    private readonly baseURL = 'https://api.geoapify.com/v1'
    private readonly apiKey = import.meta.env.VITE_GEOAPIFY_API_KEY || ''

    async autocomplete(params: AutocompleteParams): Promise<AutocompleteSuggestion[]> {
        if (!this.apiKey) {
            throw new Error('Geoapify API key is not configured')
        }

        const searchParams = new URLSearchParams({
            text: params.text,
            apiKey: this.apiKey,
            limit: params.limit?.toString() || '10',
            ...(params.country && { filter: `countrycode:${params.country}` }),
        })

        const url = `${this.baseURL}/geocode/autocomplete?${searchParams.toString()}`

        const response = await fetch(url)

        if (!response.ok) {
            throw new Error(`Geoapify API error: ${response.status} ${response.statusText}`)
        }

        const data = await response.json() as GeoapifyAutocompleteResponse

        return this.adaptAutocompleteResponse(data)
    }

    private adaptAutocompleteResponse(
        response: GeoapifyAutocompleteResponse
    ): AutocompleteSuggestion[] {
        return response.features.map((feature, index) => {
            const addressLine1 = feature.properties.address_line1 || feature.properties.street || ''
            const houseNumberMatch = addressLine1.match(/^(\d+[A-Za-z]?)\s+/)
            const houseNumber = houseNumberMatch 
                ? houseNumberMatch[1] 
                : (feature.properties.housenumber || undefined)
            const street = houseNumber && addressLine1 
                ? addressLine1.replace(/^\d+[A-Za-z]?\s+/, '').trim() 
                : (addressLine1 || feature.properties.street || undefined)

            return {
                id: `${feature.properties.lat}-${feature.properties.lon}-${index}`,
                formatted: feature.properties.formatted,
                address: {
                    street: street || undefined,
                    houseNumber: houseNumber || undefined,
                    city: feature.properties.city,
                    state: feature.properties.state,
                    country: feature.properties.country,
                    postalCode: feature.properties.postcode,
                },
                coordinates: {
                    lat: feature.properties.lat,
                    lon: feature.properties.lon,
                },
            }
        })
    }
}

export const geocodingService = new GeocodingService()

