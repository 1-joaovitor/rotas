import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import type { UseFormRegister } from 'react-hook-form'

type PostFormData = {
  title: string
  body: string
  userId: number
}

interface PostFormTitleFieldProps {
  register: UseFormRegister<PostFormData>
  error?: { message?: string }
}

export function PostFormTitleField({ register, error }: PostFormTitleFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="title">Título</Label>
      <Input
        id="title"
        {...register('title')}
        placeholder="Digite o título do post"
      />
      {error && (
        <p className="text-sm text-destructive">{error.message}</p>
      )}
    </div>
  )
}

