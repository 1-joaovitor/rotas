import type { VehicleType } from '../types'

export interface VehiclePreset {
    type: VehicleType
    label: string
    averageWeight: number
    averageHeight: number
    averageWidth: number
    averageSpeed: number
    averageFuelConsumption: number
    description: string
}

export const vehiclePresets: Record<VehicleType, VehiclePreset> = {
    drive: {
        type: 'drive',
        label: 'Carro (Padrão)',
        averageWeight: 1500,
        averageHeight: 1.5,
        averageWidth: 1.8,
        averageSpeed: 80,
        averageFuelConsumption: 12,
        description: 'Carro de passeio padrão',
    },
    car: {
        type: 'car',
        label: 'Carro',
        averageWeight: 1500,
        averageHeight: 1.5,
        averageWidth: 1.8,
        averageSpeed: 80,
        averageFuelConsumption: 12,
        description: 'Carro de passeio',
    },
    motorcycle: {
        type: 'motorcycle',
        label: 'Moto',
        averageWeight: 200,
        averageHeight: 1.2,
        averageWidth: 0.8,
        averageSpeed: 70,
        averageFuelConsumption: 35,
        description: 'Motocicleta',
    },
    scooter: {
        type: 'scooter',
        label: 'Scooter',
        averageWeight: 120,
        averageHeight: 1.1,
        averageWidth: 0.7,
        averageSpeed: 50,
        averageFuelConsumption: 40,
        description: 'Scooter/Motocicleta leve',
    },
    bicycle: {
        type: 'bicycle',
        label: 'Bicicleta',
        averageWeight: 15,
        averageHeight: 1.0,
        averageWidth: 0.6,
        averageSpeed: 20,
        averageFuelConsumption: 0,
        description: 'Bicicleta',
    },
    truck: {
        type: 'truck',
        label: 'Caminhão Padrão',
        averageWeight: 22000,
        averageHeight: 4.1,
        averageWidth: 2.5,
        averageSpeed: 70,
        averageFuelConsumption: 3,
        description: 'Caminhão padrão (22t, 4.1m)',
    },
    light_truck: {
        type: 'light_truck',
        label: 'Caminhão Leve',
        averageWeight: 3500,
        averageHeight: 3.2,
        averageWidth: 2.0,
        averageSpeed: 75,
        averageFuelConsumption: 8,
        description: 'Caminhão leve (3.5t, 3.2m)',
    },
    medium_truck: {
        type: 'medium_truck',
        label: 'Caminhão Médio',
        averageWeight: 7500,
        averageHeight: 4.1,
        averageWidth: 2.3,
        averageSpeed: 70,
        averageFuelConsumption: 5,
        description: 'Caminhão médio (7.5t, 4.1m)',
    },
    heavy_truck: {
        type: 'heavy_truck',
        label: 'Caminhão Pesado',
        averageWeight: 40000,
        averageHeight: 4.1,
        averageWidth: 2.5,
        averageSpeed: 65,
        averageFuelConsumption: 2.5,
        description: 'Caminhão pesado (40t, 4.1m)',
    },
    truck_dangerous_goods: {
        type: 'truck_dangerous_goods',
        label: 'Caminhão com Mercadorias Perigosas',
        averageWeight: 22000,
        averageHeight: 4.1,
        averageWidth: 2.5,
        averageSpeed: 60,
        averageFuelConsumption: 3,
        description: 'Caminhão com mercadorias perigosas (22t, 4.1m)',
    },
    long_truck: {
        type: 'long_truck',
        label: 'Caminhão Longo',
        averageWeight: 22000,
        averageHeight: 4.1,
        averageWidth: 2.5,
        averageSpeed: 65,
        averageFuelConsumption: 2.8,
        description: 'Caminhão longo (22t, 4.1m, até 34m)',
    },
    bus: {
        type: 'bus',
        label: 'Ônibus',
        averageWeight: 12000,
        averageHeight: 3.5,
        averageWidth: 2.5,
        averageSpeed: 60,
        averageFuelConsumption: 4,
        description: 'Ônibus urbano/intermunicipal',
    },
}

export function getVehiclePreset(type: VehicleType): VehiclePreset {
    return vehiclePresets[type] || vehiclePresets.drive
}

