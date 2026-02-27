export function UserCardEmail({ email }: { email: string }) {
  return (
    <div className="text-sm text-muted-foreground">
      <span className="font-medium">Email:</span> {email}
    </div>
  )
}

