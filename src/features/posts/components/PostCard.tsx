import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { PostCardBody } from './PostCardBody'
import { PostCardActions } from './PostCardActions'
import type { Post } from '../types'

interface PostCardProps {
  post: Post
  onEdit?: (post: Post) => void
  onDelete?: (postId: number) => void
  showActions?: boolean
}

export function PostCard({ post, onEdit, onDelete, showActions = false }: PostCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="line-clamp-2">{post.title}</CardTitle>
        <CardDescription>Post #{post.id}</CardDescription>
      </CardHeader>
      <CardContent>
        <PostCardBody body={post.body} />
        {showActions && (
          <PostCardActions
            post={post}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        )}
      </CardContent>
    </Card>
  )
}

