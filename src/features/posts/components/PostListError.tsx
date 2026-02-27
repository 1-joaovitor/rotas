import { Button } from '@/shared/ui/button'

interface PostListErrorProps {
  onRetry: () => void
}

export function PostListError({ onRetry }: PostListErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 gap-4">
      <div className="text-destructive">Erro ao carregar posts</div>
      <Button onClick={onRetry} variant="outline">
        Tentar novamente
      </Button>
    </div>
  )
}

