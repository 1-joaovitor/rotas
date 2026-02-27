import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Share2, Copy, Check, X } from 'lucide-react'
import { useRouteSharing } from '../hooks/useRouteSharing'
import { routeSharingService } from '../services/route-sharing.service'
import { useToast } from '@/shared/hooks/use-toast'
import type { Route } from '../types'
import { cn } from '@/shared/lib/utils'

interface RouteShareDialogProps {
    route: Route
    onClose: () => void
    onShare?: (route: Route, driverName?: string, driverPhone?: string, vehiclePlate?: string) => void
}

export function RouteShareDialog({ route, onClose, onShare }: RouteShareDialogProps) {
    const [driverName, setDriverName] = useState('')
    const [driverPhone, setDriverPhone] = useState('')
    const [vehiclePlate, setVehiclePlate] = useState('')
    const [shareLink, setShareLink] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)
    const { createSharedRoute } = useRouteSharing()
    const { toast } = useToast()

    const handleShare = () => {
        if (onShare) {
            onShare(route, driverName || undefined, driverPhone || undefined, vehiclePlate || undefined)
            onClose()
        } else {
            const sharedRoute = createSharedRoute(
                route,
                driverName || undefined,
                driverPhone || undefined,
                vehiclePlate || undefined
            )

            const link = routeSharingService.getShareLink(sharedRoute.id)
            setShareLink(link)

            toast({
                title: 'Rota compartilhada!',
                description: 'Link gerado com sucesso. Envie para o motorista.',
            })
        }
    }

    const handleCopy = async () => {
        if (shareLink) {
            try {
                await navigator.clipboard.writeText(shareLink)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
                toast({
                    title: 'Link copiado!',
                    description: 'Link copiado para a área de transferência',
                })
            } catch (err) {
                toast({
                    title: 'Erro ao copiar',
                    description: 'Não foi possível copiar o link',
                    variant: 'destructive',
                })
            }
        }
    }

    return (
        <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-sm max-w-2xl w-full">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg pb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Share2 className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-white text-xl">Compartilhar Rota</CardTitle>
                            <CardDescription className="text-blue-100 text-sm mt-1">
                                Envie esta rota para um motorista
                            </CardDescription>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className="text-white hover:bg-white/20"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
                {!shareLink ? (
                    <>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="driverName">Nome do Motorista (Opcional)</Label>
                                <Input
                                    id="driverName"
                                    value={driverName}
                                    onChange={(e) => setDriverName(e.target.value)}
                                    placeholder="Ex: João Silva"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="driverPhone">Telefone do Motorista (Opcional)</Label>
                                <Input
                                    id="driverPhone"
                                    value={driverPhone}
                                    onChange={(e) => setDriverPhone(e.target.value)}
                                    placeholder="Ex: (11) 99999-9999"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="vehiclePlate">Placa do Veículo (Opcional)</Label>
                                <Input
                                    id="vehiclePlate"
                                    value={vehiclePlate}
                                    onChange={(e) => setVehiclePlate(e.target.value)}
                                    placeholder="Ex: ABC-1234"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 pt-4">
                            <Button
                                onClick={handleShare}
                                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                            >
                                <Share2 className="h-4 w-4 mr-2" />
                                Gerar Link de Compartilhamento
                            </Button>
                            <Button variant="outline" onClick={onClose}>
                                Cancelar
                            </Button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                            <Label className="text-sm font-semibold text-slate-700 mb-2 block">
                                Link de Compartilhamento
                            </Label>
                            <div className="flex gap-2">
                                <Input
                                    value={shareLink}
                                    readOnly
                                    className="font-mono text-sm"
                                />
                                <Button
                                    onClick={handleCopy}
                                    variant="outline"
                                    className={cn(
                                        "flex-shrink-0",
                                        copied && "bg-green-50 border-green-300"
                                    )}
                                >
                                    {copied ? (
                                        <Check className="h-4 w-4 text-green-600" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                            <p className="text-xs text-slate-500 mt-2">
                                Envie este link para o motorista. Ele poderá acessar a rota e iniciar o rastreamento.
                            </p>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <Button
                                onClick={onClose}
                                className="flex-1"
                            >
                                Fechar
                            </Button>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    )
}

