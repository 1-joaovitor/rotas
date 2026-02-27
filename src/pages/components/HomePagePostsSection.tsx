import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { PostList } from '@/features/posts/components/PostList'
import { PostForm } from '@/features/posts/components/PostForm'
import { usePostsByUser } from '@/features/posts/hooks/post.queries'

interface HomePagePostsSectionProps {
  userId: number | null
  showForm: boolean
  onCloseForm: () => void
  onPostCreated: () => void
}

export function HomePagePostsSection({
  userId,
  showForm,
  onCloseForm,
  onPostCreated,
}: HomePagePostsSectionProps) {
  const { data: posts } = usePostsByUser(userId || 0)

  if (showForm) {
    return (
      <Card>
        <CardContent className="pt-6">
          <PostForm
            userId={userId || 1}
            onSuccess={onPostCreated}
            onCancel={onCloseForm}
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {userId ? `Posts do Usuário #${userId}` : 'Todos os Posts'}
        </CardTitle>
        <CardDescription>
          {userId
            ? `Mostrando ${posts?.length || 0} posts deste usuário`
            : 'Lista de todos os posts disponíveis'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {userId ? (
          <div className="space-y-4">
            {posts?.map((post) => (
              <div key={post.id} className="p-4 border rounded-md">
                <h4 className="font-semibold">{post.title}</h4>
                <p className="text-sm text-muted-foreground mt-2">{post.body}</p>
              </div>
            ))}
            {(!posts || posts.length === 0) && (
              <p className="text-muted-foreground text-center py-8">
                Nenhum post encontrado para este usuário
              </p>
            )}
          </div>
        ) : (
          <PostList showActions={false} />
        )}
      </CardContent>
    </Card>
  )
}

