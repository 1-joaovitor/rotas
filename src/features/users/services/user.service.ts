import { apiClient } from '@/shared/lib/api-client'
import type { User } from '../types'

export class UserService {
  private readonly endpoint = '/users'

  async getAll(): Promise<User[]> {
    return apiClient.get<User[]>(this.endpoint)
  }

  async getById(id: number): Promise<User> {
    return apiClient.get<User>(`${this.endpoint}/${id}`)
  }
}

export const userService = new UserService()

