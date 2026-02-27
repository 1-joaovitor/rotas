import { MapContainer, TileLayer, MapContainerProps } from 'react-leaflet'
import { ReactNode } from 'react'
import L from 'leaflet'

interface MapProviderProps extends Omit<MapContainerProps, 'children'> {
    children: ReactNode
    center?: [number, number]
    zoom?: number
}

const DEFAULT_CENTER: [number, number] = [-14.235, -51.9253]
const DEFAULT_ZOOM = 5

export function MapProvider({
    children,
    center = DEFAULT_CENTER,
    zoom = DEFAULT_ZOOM,
    ...props
}: MapProviderProps) {
    const apiKey = import.meta.env.VITE_GEOAPIFY_API_KEY || ''

    if (!apiKey) {
        console.warn('Geoapify API key not found. Map tiles may not work correctly.')
    }

    let isRetina = false
    if (typeof window !== 'undefined' && L && L.Browser) {
        isRetina = L.Browser.retina || false
    }

    const baseUrl = `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${apiKey}`
    const retinaUrl = `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}@2x.png?apiKey=${apiKey}`

    const attribution = 'Powered by <a href="https://www.geoapify.com/" target="_blank">Geoapify</a> | <a href="https://openmaptiles.org/" target="_blank">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a> contributors'

    return (
        <MapContainer
            center={center}
            zoom={zoom}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom={true}
            maxZoom={20}
            {...props}
        >
            <TileLayer
                attribution={attribution}
                url={isRetina ? retinaUrl : baseUrl}
                maxZoom={20}
            />
            {children}
        </MapContainer>
    )
}

