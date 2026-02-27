import { useEffect, useRef } from 'react'
import { Marker, useMap } from 'react-leaflet'
import L from 'leaflet'

export interface TrackingPosition {
    lat: number
    lon: number
    heading?: number
}

interface RouteTrackingProps {
    position: TrackingPosition | null
    isActive: boolean
}

const createVehicleIcon = (heading?: number) => {
    const rotation = heading !== undefined ? heading : 0
    return L.divIcon({
        className: 'vehicle-marker',
        html: `
            <div style="
                width: 40px;
                height: 40px;
                transform: rotate(${rotation}deg);
                position: relative;
            ">
                <div style="
                    width: 0;
                    height: 0;
                    border-left: 12px solid transparent;
                    border-right: 12px solid transparent;
                    border-bottom: 24px solid #3b82f6;
                    position: absolute;
                    top: 0;
                    left: 50%;
                    transform: translateX(-50%);
                    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
                "></div>
                <div style="
                    width: 16px;
                    height: 16px;
                    background-color: #1e40af;
                    border-radius: 50%;
                    position: absolute;
                    top: 18px;
                    left: 50%;
                    transform: translateX(-50%);
                    border: 2px solid white;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                "></div>
            </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
    })
}

function VehicleMarker({
    position,
    heading,
}: {
    position: TrackingPosition
    heading?: number
}) {
    const map = useMap()
    const markerRef = useRef<L.Marker | null>(null)

    useEffect(() => {
        if (markerRef.current) {
            markerRef.current.setLatLng([position.lat, position.lon])
            markerRef.current.setIcon(createVehicleIcon(heading))
        }
    }, [position.lat, position.lon, heading])

    useEffect(() => {
        if (map && position) {
            map.setView([position.lat, position.lon], map.getZoom(), {
                animate: true,
                duration: 0.5,
            })
        }
    }, [map, position.lat, position.lon])

    if (!position) return null

    return (
        <Marker
            position={[position.lat, position.lon]}
            icon={createVehicleIcon(heading)}
            ref={(ref) => {
                if (ref) {
                    markerRef.current = ref
                }
            }}
        />
    )
}

export function RouteTracking({
    position,
    isActive,
}: RouteTrackingProps) {
    if (!isActive || !position) {
        return null
    }

    return <VehicleMarker position={position} heading={position.heading} />
}

