import { Button } from '@/shared/ui/button'
import { Plus } from 'lucide-react'

interface HomePageHeaderProps {
  onShowForm: () => void
  showForm: boolean
}

export function HomePageHeader({ onShowForm, showForm }: HomePageHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Gerencie usuários e posts
        </p>
      </div>
      {!showForm && (
        <Button onClick={onShowForm}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Post
        </Button>
      )}
    </div>
  )
}

