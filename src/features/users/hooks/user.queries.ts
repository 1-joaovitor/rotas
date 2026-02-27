import { useQuery } from '@tanstack/react-query'
import { userService } from '../services/user.service'
import type { User } from '../types'

export const userQueryKeys = {
  all: ['users'] as const,
  lists: () => [...userQueryKeys.all, 'list'] as const,
  list: (filters: string) => [...userQueryKeys.lists(), { filters }] as const,
  details: () => [...userQueryKeys.all, 'detail'] as const,
  detail: (id: number) => [...userQueryKeys.details(), id] as const,
}

export function useUsers() {
  return useQuery<User[]>({
    queryKey: userQueryKeys.lists(),
    queryFn: () => userService.getAll(),
    staleTime: 1000 * 60 * 5,
  })
}

export function useUser(id: number) {
  return useQuery<User>({
    queryKey: userQueryKeys.detail(id),
    queryFn: () => userService.getById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}

