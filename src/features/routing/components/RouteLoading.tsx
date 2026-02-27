import { Card, CardContent } from '@/shared/ui/card'
import { Loader2 } from 'lucide-react'

interface RouteLoadingProps {
    message?: string
}

export function RouteLoading({ message = 'Calculando rota...' }: RouteLoadingProps) {
    return (
        <Card>
            <CardContent className="flex flex-col items-center justify-center h-[600px]">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground font-medium">{message}</p>
                <p className="text-sm text-muted-foreground mt-2">
                    Isso pode levar alguns segundos
                </p>
            </CardContent>
        </Card>
    )
}

