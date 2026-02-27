import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { UserCardEmail } from './UserCardEmail'
import { UserCardPhone } from './UserCardPhone'
import { UserCardWebsite } from './UserCardWebsite'
import type { User } from '../types'

interface UserCardProps {
  user: User
  onClick?: () => void
}

export function UserCard({ user, onClick }: UserCardProps) {
  return (
    <Card 
      className="cursor-pointer transition-all hover:shadow-lg"
      onClick={onClick}
    >
      <CardHeader>
        <CardTitle>{user.name}</CardTitle>
        <CardDescription>@{user.username}</CardDescription>
      </CardHeader>
      <CardContent>
        <UserCardEmail email={user.email} />
        {user.phone && <UserCardPhone phone={user.phone} />}
        {user.website && <UserCardWebsite website={user.website} />}
      </CardContent>
    </Card>
  )
}

