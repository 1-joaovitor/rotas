import { Button } from '@/shared/ui/button'

interface PostFormActionsProps {
  isSubmitting: boolean
  onCancel?: () => void
  isEditMode: boolean
}

export function PostFormActions({ isSubmitting, onCancel, isEditMode }: PostFormActionsProps) {
  return (
    <div className="flex gap-2 justify-end">
      {onCancel && (
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Salvando...' : isEditMode ? 'Atualizar' : 'Criar'}
      </Button>
    </div>
  )
}

