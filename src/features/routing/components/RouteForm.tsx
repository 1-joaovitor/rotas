import { useEffect, useRef } from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { routeFormSchema, type RouteFormData } from '../schema'
import { AddressAutocomplete } from './AddressAutocomplete'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Label } from '@/shared/ui/label'
import { Plus, Trash2, MapPin, Navigation, Truck, Settings2, Route as RouteIcon } from 'lucide-react'
import { getVehiclePreset } from '../data/vehicle-presets'
import type { Address, VehicleType } from '../types'
import { cn } from '@/shared/lib/utils'

interface RouteFormProps {
    onSubmit: (data: RouteFormData) => void
    isLoading?: boolean
    defaultValues?: Partial<RouteFormData>
    onFormChange?: (data: Partial<RouteFormData>) => void
}

export function RouteForm({ onSubmit, isLoading = false, defaultValues, onFormChange }: RouteFormProps) {
    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
    } = useForm<RouteFormData>({
        resolver: zodResolver(routeFormSchema),
        defaultValues: {
            origin: defaultValues?.origin,
            waypoints: defaultValues?.waypoints || [],
            destination: defaultValues?.destination,
            vehicleType: defaultValues?.vehicleType || 'drive',
            vehicleSpecs: defaultValues?.vehicleSpecs || (() => {
                const preset = getVehiclePreset(defaultValues?.vehicleType || 'drive')
                return {
                    weight: preset.averageWeight,
                    height: preset.averageHeight,
                    width: preset.averageWidth,
                }
            })(),
            avoidFeatures: defaultValues?.avoidFeatures || [],
            routeType: defaultValues?.routeType || 'balanced',
            maxSpeed: defaultValues?.maxSpeed || (() => {
                const preset = getVehiclePreset(defaultValues?.vehicleType || 'drive')
                return preset.averageSpeed
            })(),
        },
    })

    const origin = watch('origin')
    const destination = watch('destination')
    const waypoints = watch('waypoints')
    const vehicleType = watch('vehicleType')

    const prevValuesRef = useRef<{
        origin?: Address
        destination?: Address
        waypoints?: Address[]
    }>({})

    useEffect(() => {
        if (!onFormChange) return

        const prev = prevValuesRef.current
        const hasChanged =
            prev.origin?.id !== origin?.id ||
            prev.destination?.id !== destination?.id ||
            prev.waypoints?.length !== waypoints?.length ||
            waypoints?.some((wp, index) => wp?.id !== prev.waypoints?.[index]?.id)

        if (hasChanged) {
            prevValuesRef.current = { origin, destination, waypoints }
            onFormChange({
                origin,
                destination,
                waypoints,
            })
        }
    }, [origin, destination, waypoints, onFormChange])

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'waypoints',
    })

    useEffect(() => {
        if (vehicleType) {
            const preset = getVehiclePreset(vehicleType as VehicleType)
            setValue('vehicleSpecs.weight', preset.averageWeight, { shouldValidate: false })
            setValue('vehicleSpecs.height', preset.averageHeight, { shouldValidate: false })
            setValue('vehicleSpecs.width', preset.averageWidth, { shouldValidate: false })
            setValue('maxSpeed', preset.averageSpeed, { shouldValidate: false })
        }
    }, [vehicleType, setValue])

    //const vehicleType = watch('vehicleType')

    const handleOriginChange = (address: Address | null) => {
        if (address) {
            setValue('origin', address, { shouldValidate: true })
        }
    }

    const handleDestinationChange = (address: Address | null) => {
        if (address) {
            setValue('destination', address, { shouldValidate: true })
        }
    }

    const handleWaypointChange = (index: number, address: Address | null) => {
        if (address) {
            setValue(`waypoints.${index}`, address, { shouldValidate: true })
        }
    }

    const addWaypoint = () => {
        append({
            id: '',
            formatted: '',
            coordinates: { lat: 0, lon: 0 },
        })
    }

    const removeWaypoint = (index: number) => {
        remove(index)
    }

    return (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                        <Navigation className="h-5 w-5" />
                    </div>
                    <div>
                        <CardTitle className="text-white text-xl">Planejar Rota</CardTitle>
                        <CardDescription className="text-blue-100 text-sm mt-1">
                            Defina origem, paradas intermediárias e destino
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="origin" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-green-600" />
                                Origem *
                            </Label>
                            <AddressAutocomplete
                                value={watch('origin')}
                                onChange={handleOriginChange}
                                placeholder="Digite o endereço de origem"
                                error={errors.origin?.message}
                            />
                        </div>

                        {fields.length > 0 && (
                            <div className="space-y-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
                                <Label className="text-sm font-semibold text-slate-700">Paradas Intermediárias</Label>
                                {fields.map((field, index) => (
                                    <div key={field.id} className="flex gap-2 items-start bg-white p-3 rounded-lg border border-amber-200">
                                        <div className="flex-1 space-y-2">
                                            <Label htmlFor={`waypoint-${index}`} className="text-xs font-medium text-slate-600">
                                                Parada {index + 1}
                                            </Label>
                                            <AddressAutocomplete
                                                value={watch(`waypoints.${index}`)}
                                                onChange={(address) => handleWaypointChange(index, address)}
                                                placeholder={`Digite o endereço da parada ${index + 1}`}
                                                error={errors.waypoints?.[index]?.message}
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeWaypoint(index)}
                                            className="mt-7 text-red-600 hover:text-red-700 hover:bg-red-50"
                                            aria-label={`Remover parada ${index + 1}`}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addWaypoint}
                                className="w-full border-dashed border-2 hover:border-solid hover:bg-amber-50"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Adicionar Parada Intermediária
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="destination" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-red-600" />
                                Destino *
                            </Label>
                            <AddressAutocomplete
                                value={watch('destination')}
                                onChange={handleDestinationChange}
                                placeholder="Digite o endereço de destino"
                                error={errors.destination?.message}
                            />
                        </div>
                    </div>

                    <div className="space-y-5 pt-6 border-t border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Truck className="h-4 w-4 text-blue-600" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-700">Configurações do Veículo</h3>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="vehicleType" className="text-sm font-semibold text-slate-700">Tipo de Veículo *</Label>
                            <select
                                id="vehicleType"
                                {...register('vehicleType')}
                                className={cn(
                                    'flex h-11 w-full rounded-lg border-2 border-slate-200 bg-white px-4 py-2 text-sm',
                                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500',
                                    'disabled:cursor-not-allowed disabled:opacity-50 transition-all',
                                    errors.vehicleType && 'border-red-500'
                                )}
                                disabled={isLoading}
                            >
                                <optgroup label="Veículos Leves">
                                    <option value="drive">Carro (Padrão)</option>
                                    <option value="car">Carro</option>
                                    <option value="motorcycle">Moto</option>
                                    <option value="scooter">Scooter</option>
                                    <option value="bicycle">Bicicleta</option>
                                </optgroup>
                                <optgroup label="Caminhões">
                                    <option value="truck">Caminhão Padrão (22t, 4.1m)</option>
                                    <option value="light_truck">Caminhão Leve (3.5t, 3.2m)</option>
                                    <option value="medium_truck">Caminhão Médio (7.5t, 4.1m)</option>
                                    <option value="heavy_truck">Caminhão Pesado (40t, 4.1m)</option>
                                    <option value="truck_dangerous_goods">Caminhão com Mercadorias Perigosas (22t, 4.1m)</option>
                                    <option value="long_truck">Caminhão Longo (22t, 4.1m, até 34m)</option>
                                </optgroup>
                                <optgroup label="Outros">
                                    <option value="bus">Ônibus</option>
                                </optgroup>
                            </select>
                            {errors.vehicleType && (
                                <p className="text-sm text-destructive">
                                    {errors.vehicleType.message}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="weight" className="text-xs font-medium text-slate-600">
                                    Peso (kg)
                                    <span className="text-xs text-slate-400 ml-1 font-normal">(Média)</span>
                                </Label>
                                <input
                                    id="weight"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    {...register('vehicleSpecs.weight', { valueAsNumber: true })}
                                    className={cn(
                                        'flex h-10 w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-sm',
                                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500',
                                        'disabled:cursor-not-allowed disabled:opacity-50 transition-all'
                                    )}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="height" className="text-xs font-medium text-slate-600">
                                    Altura (m)
                                    <span className="text-xs text-slate-400 ml-1 font-normal">(Média)</span>
                                </Label>
                                <input
                                    id="height"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    {...register('vehicleSpecs.height', { valueAsNumber: true })}
                                    className={cn(
                                        'flex h-10 w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-sm',
                                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500',
                                        'disabled:cursor-not-allowed disabled:opacity-50 transition-all'
                                    )}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="width" className="text-xs font-medium text-slate-600">
                                    Largura (m)
                                    <span className="text-xs text-slate-400 ml-1 font-normal">(Média)</span>
                                </Label>
                                <input
                                    id="width"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    {...register('vehicleSpecs.width', { valueAsNumber: true })}
                                    className={cn(
                                        'flex h-10 w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-sm',
                                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500',
                                        'disabled:cursor-not-allowed disabled:opacity-50 transition-all'
                                    )}
                                />
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            Valores pré-preenchidos com médias do tipo de veículo selecionado. Podem ser editados conforme necessário.
                        </p>
                    </div>

                    <div className="space-y-5 pt-6 border-t border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <RouteIcon className="h-4 w-4 text-purple-600" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-700">Otimização de Rota</h3>
                        </div>
                        <div className="space-y-4">
                            <Controller
                                name="calculateAlternatives"
                                control={control}
                                defaultValue={false}
                                render={({ field }) => (
                                    <div className="flex items-center space-x-2 p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                                        <input
                                            type="checkbox"
                                            id="calculateAlternatives"
                                            checked={field.value}
                                            onChange={(e) => {
                                                field.onChange(e.target.checked)
                                                if (e.target.checked) {
                                                    setValue('routeType', 'balanced')
                                                }
                                            }}
                                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            disabled={isLoading}
                                        />
                                        <Label htmlFor="calculateAlternatives" className="text-sm font-medium text-slate-700 cursor-pointer flex-1">
                                            Calcular rotas alternativas
                                        </Label>
                                    </div>
                                )}
                            />
                            {!watch('calculateAlternatives') && (
                                <div className="space-y-2">
                                    <Label htmlFor="routeType" className="text-sm font-semibold text-slate-700">Tipo de Otimização</Label>
                                    <select
                                        id="routeType"
                                        {...register('routeType')}
                                        className={cn(
                                            'flex h-11 w-full rounded-lg border-2 border-slate-200 bg-white px-4 py-2 text-sm',
                                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500',
                                            'disabled:cursor-not-allowed disabled:opacity-50 transition-all'
                                        )}
                                        disabled={isLoading}
                                    >
                                        <option value="balanced">Balanceada (Padrão)</option>
                                        <option value="short">Mais Curta</option>
                                        <option value="less_maneuvers">Menos Manobras</option>
                                    </select>
                                </div>
                            )}
                            {watch('calculateAlternatives') && (
                                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <p className="text-xs text-blue-800">
                                        <strong>ℹ️ Informação:</strong> Serão calculadas 3 rotas diferentes (Balanceada, Mais Curta, Menos Manobras) para você escolher a melhor opção, especialmente útil quando há trânsito conhecido ou preferências específicas.
                                    </p>
                                </div>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="maxSpeed" className="text-sm font-semibold text-slate-700">
                                Velocidade Média (km/h)
                                <span className="text-xs text-slate-500 ml-2 font-normal">
                                    (Baseada no tipo de veículo)
                                </span>
                            </Label>
                            <input
                                id="maxSpeed"
                                type="number"
                                step="1"
                                min="10"
                                max="252"
                                {...register('maxSpeed', { valueAsNumber: true })}
                                placeholder="Velocidade média estimada"
                                className={cn(
                                    'flex h-11 w-full rounded-lg border-2 border-slate-200 bg-white px-4 py-2 text-sm',
                                    'placeholder:text-slate-400',
                                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500',
                                    'disabled:cursor-not-allowed disabled:opacity-50 transition-all'
                                )}
                                disabled={isLoading}
                            />
                            <p className="text-xs text-slate-500">
                                Velocidade média estimada para este tipo de veículo. Pode ser editada conforme necessário.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5 pt-6 border-t border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <Settings2 className="h-4 w-4 text-orange-600" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-700">Filtros de Rota</h3>
                        </div>
                        <div className="space-y-3">
                            {(['tolls', 'ferries', 'highways'] as const).map((feature) => {
                                const featureLabels = {
                                    tolls: 'Evitar Pedágios',
                                    ferries: 'Evitar Balsas',
                                    highways: 'Evitar Rodovias',
                                }
                                return (
                                    <Controller
                                        key={feature}
                                        name="avoidFeatures"
                                        control={control}
                                        render={({ field }) => {
                                            const isChecked = field.value?.includes(feature) || false
                                            return (
                                                <div className="flex items-center space-x-2">
                                                    <input
                                                        type="checkbox"
                                                        id={`avoid${feature}`}
                                                        checked={isChecked}
                                                        onChange={(e) => {
                                                            const current = field.value || []
                                                            if (e.target.checked) {
                                                                field.onChange([...current, feature])
                                                            } else {
                                                                field.onChange(current.filter((f) => f !== feature))
                                                            }
                                                        }}
                                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                        disabled={isLoading}
                                                    />
                                                    <Label htmlFor={`avoid${feature}`} className="text-sm font-medium text-slate-700 cursor-pointer">
                                                        {featureLabels[feature]}
                                                    </Label>
                                                </div>
                                            )
                                        }}
                                    />
                                )
                            })}
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-6 border-t border-slate-200">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-8 py-6 h-auto shadow-lg hover:shadow-xl transition-all"
                        >
                            {isLoading ? (
                                <>
                                    <span className="mr-2">Calculando...</span>
                                </>
                            ) : (
                                <>
                                    <Navigation className="mr-2 h-4 w-4" />
                                    Calcular Rota
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}

