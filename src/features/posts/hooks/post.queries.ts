import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { postService } from '../services/post.service'
import type { Post, CreatePostDto, UpdatePostDto } from '../types'

export const postQueryKeys = {
  all: ['posts'] as const,
  lists: () => [...postQueryKeys.all, 'list'] as const,
  list: (filters: string) => [...postQueryKeys.lists(), { filters }] as const,
  details: () => [...postQueryKeys.all, 'detail'] as const,
  detail: (id: number) => [...postQueryKeys.details(), id] as const,
  byUser: (userId: number) => [...postQueryKeys.all, 'user', userId] as const,
}

export function usePosts() {
  return useQuery<Post[]>({
    queryKey: postQueryKeys.lists(),
    queryFn: () => postService.getAll(),
    staleTime: 1000 * 60 * 5,
  })
}

export function usePost(id: number) {
  return useQuery<Post>({
    queryKey: postQueryKeys.detail(id),
    queryFn: () => postService.getById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}

export function usePostsByUser(userId: number) {
  return useQuery<Post[]>({
    queryKey: postQueryKeys.byUser(userId),
    queryFn: () => postService.getByUserId(userId),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreatePostDto) => postService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postQueryKeys.lists() })
    },
  })
}

export function useUpdatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePostDto }) =>
      postService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: postQueryKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: postQueryKeys.lists() })
    },
  })
}

export function useDeletePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => postService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postQueryKeys.lists() })
    },
  })
}

