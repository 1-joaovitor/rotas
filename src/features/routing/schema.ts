import { z } from 'zod'

export const addressSchema = z.object({
  id: z.string().min(1),
  formatted: z.string().min(1),
  street: z.string().optional(),
  number: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
  }),
})

export const routeRequestSchema = z.object({
  origin: addressSchema,
  destination: addressSchema,
  vehicleType: z.enum([
    'drive',
    'car',
    'motorcycle',
    'scooter',
    'bicycle',
    'truck',
    'light_truck',
    'medium_truck',
    'heavy_truck',
    'truck_dangerous_goods',
    'long_truck',
    'bus',
  ]),
  avoidFeatures: z.array(
    z.enum(['tolls', 'ferries', 'highways'])
  ).optional(),
  avoidCountries: z.array(z.string()).optional(),
})

export const routeFormSchema = z.object({
  origin: addressSchema,
  waypoints: z.array(addressSchema).optional(),
  destination: addressSchema,
  vehicleType: z.enum([
    'drive',
    'car',
    'motorcycle',
    'scooter',
    'bicycle',
    'truck',
    'light_truck',
    'medium_truck',
    'heavy_truck',
    'truck_dangerous_goods',
    'long_truck',
    'bus',
  ]),
  vehicleSpecs: z.object({
    weight: z.number().positive().optional(),
    height: z.number().positive().optional(),
    width: z.number().positive().optional(),
  }).optional(),
  avoidFeatures: z.array(
    z.enum(['tolls', 'ferries', 'highways'])
  ).optional(),
  routeType: z.enum(['balanced', 'short', 'less_maneuvers']).optional(),
  maxSpeed: z.number().min(10).max(252).optional(),
  calculateAlternatives: z.boolean().optional(),
}).refine((data) => {
  const totalPoints = 1 + (data.waypoints?.length || 0) + 1
  return totalPoints >= 2
}, {
  message: 'É necessário pelo menos origem e destino',
  path: ['destination'],
})

export type RouteFormData = z.infer<typeof routeFormSchema>

export const autocompleteParamsSchema = z.object({
  text: z.string().min(1, 'Endereço é obrigatório'),
  limit: z.number().int().min(1).max(20).optional(),
  country: z.string().length(2).optional(),
  filter: z.string().optional(),
})

export const routeCalculationParamsSchema = z.object({
  origin: z.object({
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
  }),
  destination: z.object({
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
  }),
  mode: z.enum([
    'drive',
    'car',
    'motorcycle',
    'scooter',
    'bicycle',
    'truck',
    'light_truck',
    'medium_truck',
    'heavy_truck',
    'truck_dangerous_goods',
    'long_truck',
    'bus',
  ]),
  waypoints: z.array(
    z.object({
      lat: z.number().min(-90).max(90),
      lon: z.number().min(-180).max(180),
    })
  ).optional(),
  type: z.enum(['balanced', 'short', 'less_maneuvers']).optional(),
  units: z.enum(['metric', 'imperial']).optional(),
  lang: z.string().optional(),
  avoid: z.array(z.string()).optional(),
  details: z.array(z.enum(['instruction_details', 'route_details', 'elevation'])).optional(),
  traffic: z.enum(['free_flow', 'approximated']).optional(),
  max_speed: z.number().min(10).max(252).optional(),
  format: z.enum(['geojson', 'json', 'xml']).optional(),
})

