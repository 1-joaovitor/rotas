import { useUsers } from '../hooks/user.queries'
import { UserCard } from './UserCard'
import { UserListLoading } from './UserListLoading'
import { UserListError } from './UserListError'
import { UserListEmpty } from './UserListEmpty'

interface UserListProps {
  onUserSelect?: (userId: number) => void
}

export function UserList({ onUserSelect }: UserListProps) {
  const { data: users, isLoading, error, refetch } = useUsers()

  if (isLoading) {
    return <UserListLoading />
  }

  if (error) {
    return <UserListError onRetry={() => refetch()} />
  }

  if (!users || users.length === 0) {
    return <UserListEmpty />
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {users.map((user) => (
        <UserCard
          key={user.id}
          user={user}
          onClick={() => onUserSelect?.(user.id)}
        />
      ))}
    </div>
  )
}

