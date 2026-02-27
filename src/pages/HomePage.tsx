import { useState } from 'react'
import { Container } from '@/components/layout/Container'
import { HomePageHeader } from './components/HomePageHeader'
import { HomePageUsersSection } from './components/HomePageUsersSection'
import { HomePagePostsSection } from './components/HomePagePostsSection'

export function HomePage() {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [showPostForm, setShowPostForm] = useState(false)

  return (
    <Container>
      <div className="space-y-8">
        <HomePageHeader
          onShowForm={() => setShowPostForm(true)}
          showForm={showPostForm}
        />

        <div className="grid gap-8 lg:grid-cols-2">
          <HomePageUsersSection
            onUserSelect={setSelectedUserId}
            selectedUserId={selectedUserId}
            onClearSelection={() => setSelectedUserId(null)}
          />

          <HomePagePostsSection
            userId={selectedUserId}
            showForm={showPostForm}
            onCloseForm={() => setShowPostForm(false)}
            onPostCreated={() => setShowPostForm(false)}
          />
        </div>
      </div>
    </Container>
  )
}
