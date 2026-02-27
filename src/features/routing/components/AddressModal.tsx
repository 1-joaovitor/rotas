import { X, MapPin, Navigation } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { Address } from '../types'
import { cn } from '@/shared/lib/utils'

interface AddressModalProps {
    address: Address
    label: string
    type: 'origin' | 'waypoint' | 'destination'
    onClose: () => void
}

export function AddressModal({ address, label, type, onClose }: AddressModalProps) {
    const formatFullAddress = (addr: Address): string => {
        const parts: string[] = []
        
        if (addr.street) {
            parts.push(addr.street)
            if (addr.number) {
                parts[parts.length - 1] += `, ${addr.number}`
            }
        }
        
        if (addr.city) {
            parts.push(addr.city)
        }
        
        if (addr.state) {
            parts.push(addr.state)
        }
        
        if (addr.postalCode) {
            parts.push(`CEP: ${addr.postalCode}`)
        }
        
        if (addr.country && addr.country !== 'BR') {
            parts.push(addr.country)
        }
        
        return parts.length > 0 ? parts.join(', ') : addr.formatted
    }

    const getTypeColor = () => {
        switch (type) {
            case 'origin':
                return 'text-green-600 bg-green-50 border-green-200'
            case 'destination':
                return 'text-red-600 bg-red-50 border-red-200'
            case 'waypoint':
                return 'text-amber-600 bg-amber-50 border-amber-200'
        }
    }

    const getTypeIconColor = () => {
        switch (type) {
            case 'origin':
                return 'text-green-600'
            case 'destination':
                return 'text-red-600'
            case 'waypoint':
                return 'text-amber-600'
        }
    }

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={onClose}>
            <div 
                className={cn(
                    "bg-white rounded-lg shadow-xl border-2 max-w-md w-full mx-4 overflow-hidden",
                    type === 'origin' && 'border-green-200',
                    type === 'destination' && 'border-red-200',
                    type === 'waypoint' && 'border-amber-200'
                )}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={cn(
                    "px-6 py-4 border-b-2 flex items-center justify-between",
                    type === 'origin' && 'bg-green-50 border-green-200',
                    type === 'destination' && 'bg-red-50 border-red-200',
                    type === 'waypoint' && 'bg-amber-50 border-amber-200'
                )}>
                    <div className="flex items-center gap-3">
                        <div className={cn(
                            "p-2 rounded-lg",
                            type === 'origin' && 'bg-green-100',
                            type === 'destination' && 'bg-red-100',
                            type === 'waypoint' && 'bg-amber-100'
                        )}>
                            <MapPin className={cn("h-5 w-5", getTypeIconColor())} />
                        </div>
                        <div>
                            <h3 className={cn(
                                "font-bold text-lg",
                                type === 'origin' && 'text-green-700',
                                type === 'destination' && 'text-red-700',
                                type === 'waypoint' && 'text-amber-700'
                            )}>
                                {label}
                            </h3>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="h-8 w-8"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
                
                <div className="p-6 space-y-4">
                    <div className="space-y-2">
                        <div className="flex items-start gap-3">
                            <Navigation className="h-5 w-5 text-slate-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                                    Endereço Completo
                                </p>
                                <p className="text-base font-medium text-slate-900 leading-relaxed">
                                    {formatFullAddress(address) || address.formatted || 'Endereço não disponível'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 space-y-3">
                        <div className="flex items-start gap-3">
                            <div className="w-24 flex-shrink-0">
                                <p className="text-xs font-semibold text-slate-500">Rua</p>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-slate-700 font-medium">
                                    {address.street 
                                        ? address.street
                                        : (address.formatted?.split(',')[0]?.trim() || 'Não informado')}
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                            <div className="w-24 flex-shrink-0">
                                <p className="text-xs font-semibold text-slate-500">Número</p>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-slate-700 font-medium">
                                    {address.number || 'Não informado'}
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                            <div className="w-24 flex-shrink-0">
                                <p className="text-xs font-semibold text-slate-500">Cidade/Estado</p>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-slate-700 font-medium">
                                    {[address.city, address.state].filter(Boolean).join(', ') || 
                                     (address.formatted?.split(',').slice(1).join(', ').trim() || 'Não informado')}
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                            <div className="w-24 flex-shrink-0">
                                <p className="text-xs font-semibold text-slate-500">CEP</p>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-slate-700 font-medium">
                                    {address.postalCode || 'Não informado'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200">
                        <div className="flex items-start gap-3">
                            <div className="w-20 flex-shrink-0">
                                <p className="text-xs font-semibold text-slate-500">Coordenadas</p>
                            </div>
                            <div className="flex-1">
                                <p className="text-xs font-mono text-slate-600">
                                    {address.coordinates.lat.toFixed(6)}, {address.coordinates.lon.toFixed(6)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

