import { Label } from '@/shared/ui/label'
import type { UseFormRegister } from 'react-hook-form'

type PostFormData = {
  title: string
  body: string
  userId: number
}

interface PostFormBodyFieldProps {
  register: UseFormRegister<PostFormData>
  error?: { message?: string }
}

export function PostFormBodyField({ register, error }: PostFormBodyFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="body">Conteúdo</Label>
      <textarea
        id="body"
        {...register('body')}
        placeholder="Digite o conteúdo do post"
        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        rows={4}
      />
      {error && (
        <p className="text-sm text-destructive">{error.message}</p>
      )}
    </div>
  )
}

