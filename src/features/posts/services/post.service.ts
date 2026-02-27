import { apiClient } from '@/shared/lib/api-client'
import type { Post, CreatePostDto, UpdatePostDto } from '../types'

export class PostService {
    private readonly endpoint = '/posts'

    async getAll(): Promise<Post[]> {
        return apiClient.get<Post[]>(this.endpoint)
    }

    async getById(id: number): Promise<Post> {
        return apiClient.get<Post>(`${this.endpoint}/${id}`)
    }

    async getByUserId(userId: number): Promise<Post[]> {
        return apiClient.get<Post[]>(`${this.endpoint}?userId=${userId}`)
    }

    async create(data: CreatePostDto): Promise<Post> {
        return apiClient.post<Post>(this.endpoint, data)
    }

    async update(id: number, data: UpdatePostDto): Promise<Post> {
        return apiClient.put<Post>(`${this.endpoint}/${id}`, data)
    }

    async delete(id: number): Promise<void> {
        return apiClient.delete<void>(`${this.endpoint}/${id}`)
    }
}

export const postService = new PostService()

