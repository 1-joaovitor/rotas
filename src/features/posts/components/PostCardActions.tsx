import { Button } from '@/shared/ui/button'
import type { Post } from '../types'

interface PostCardActionsProps {
  post: Post
  onEdit?: (post: Post) => void
  onDelete?: (postId: number) => void
}

export function PostCardActions({ post, onEdit, onDelete }: PostCardActionsProps) {
  return (
    <div className="flex gap-2 mt-4">
      {onEdit && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(post)}
        >
          Editar
        </Button>
      )}
      {onDelete && (
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(post.id)}
        >
          Deletar
        </Button>
      )}
    </div>
  )
}

