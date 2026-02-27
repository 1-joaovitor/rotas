import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface RouteErrorProps {
    error: Error | string
    onRetry?: () => void
    title?: string
}

export function RouteError({ error, onRetry, title = 'Erro ao calcular rota' }: RouteErrorProps) {
    const errorMessage = error instanceof Error ? error.message : error

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    {title}
                </CardTitle>
                <CardDescription>
                    Não foi possível calcular a rota
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                    <p className="text-sm text-destructive font-medium">{errorMessage}</p>
                </div>
                {onRetry && (
                    <Button onClick={onRetry} variant="outline" className="w-full">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Tentar novamente
                    </Button>
                )}
            </CardContent>
        </Card>
    )
}

