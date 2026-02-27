import { Button } from '@/shared/ui/button'

interface UserListErrorProps {
  onRetry: () => void
}

export function UserListError({ onRetry }: UserListErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 gap-4">
      <div className="text-destructive">Erro ao carregar usuários</div>
      <Button onClick={onRetry} variant="outline">
        Tentar novamente
      </Button>
    </div>
  )
}

