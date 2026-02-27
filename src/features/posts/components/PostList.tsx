import { usePosts } from '../hooks/post.queries'
import { PostCard } from './PostCard'
import { PostListLoading } from './PostListLoading'
import { PostListError } from './PostListError'
import { PostListEmpty } from './PostListEmpty'
import type { Post } from '../types'

interface PostListProps {
  onPostEdit?: (post: Post) => void
  onPostDelete?: (postId: number) => void
  showActions?: boolean
}

export function PostList({ onPostEdit, onPostDelete, showActions = false }: PostListProps) {
  const { data: posts, isLoading, error, refetch } = usePosts()

  if (isLoading) {
    return <PostListLoading />
  }

  if (error) {
    return <PostListError onRetry={() => refetch()} />
  }

  if (!posts || posts.length === 0) {
    return <PostListEmpty />
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onEdit={onPostEdit}
          onDelete={onPostDelete}
          showActions={showActions}
        />
      ))}
    </div>
  )
}

