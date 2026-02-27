import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { useCreatePost, useUpdatePost } from '../hooks/post.queries'
import { useToast } from '@/shared/hooks/use-toast'
import { PostFormTitleField } from './PostFormTitleField'
import { PostFormBodyField } from './PostFormBodyField'
import { PostFormActions } from './PostFormActions'
import type { Post, CreatePostDto } from '../types'

const postSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório'),
  body: z.string().min(1, 'Conteúdo é obrigatório'),
  userId: z.number().min(1, 'ID do usuário é obrigatório'),
})

type PostFormData = z.infer<typeof postSchema>

interface PostFormProps {
  post?: Post
  userId: number
  onSuccess?: () => void
  onCancel?: () => void
}

export function PostForm({ post, userId, onSuccess, onCancel }: PostFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  const createPost = useCreatePost()
  const updatePost = useUpdatePost()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: post?.title || '',
      body: post?.body || '',
      userId,
    },
  })

  const onSubmit = async (data: PostFormData) => {
    setIsSubmitting(true)
    try {
      if (post) {
        await updatePost.mutateAsync({
          id: post.id,
          data: { title: data.title, body: data.body },
        })
        toast({
          title: 'Sucesso',
          description: 'Post atualizado com sucesso!',
        })
      } else {
        await createPost.mutateAsync(data as CreatePostDto)
        toast({
          title: 'Sucesso',
          description: 'Post criado com sucesso!',
        })
        reset()
      }
      onSuccess?.()
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Ocorreu um erro ao salvar o post.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{post ? 'Editar Post' : 'Criar Novo Post'}</CardTitle>
        <CardDescription>
          {post ? 'Atualize as informações do post' : 'Preencha os dados para criar um novo post'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <PostFormTitleField
            register={register}
            error={errors.title}
          />
          <PostFormBodyField
            register={register}
            error={errors.body}
          />
          <PostFormActions
            isSubmitting={isSubmitting}
            onCancel={onCancel}
            isEditMode={!!post}
          />
        </form>
      </CardContent>
    </Card>
  )
}

