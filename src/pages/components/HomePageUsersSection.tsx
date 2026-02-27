import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { UserList } from '@/features/users/components/UserList'
import { X } from 'lucide-react'

interface HomePageUsersSectionProps {
  onUserSelect: (userId: number) => void
  selectedUserId: number | null
  onClearSelection: () => void
}

export function HomePageUsersSection({
  onUserSelect,
  selectedUserId,
  onClearSelection,
}: HomePageUsersSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Usuários</CardTitle>
        <CardDescription>
          Selecione um usuário para ver seus posts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <UserList onUserSelect={onUserSelect} />
        {selectedUserId && (
          <div className="mt-4 p-4 bg-muted rounded-md">
            <p className="text-sm">
              Usuário selecionado: <strong>#{selectedUserId}</strong>
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
              className="mt-2"
            >
              <X className="mr-2 h-4 w-4" />
              Limpar seleção
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

