export function UserCardPhone({ phone }: { phone: string }) {
  return (
    <div className="text-sm text-muted-foreground mt-2">
      <span className="font-medium">Telefone:</span> {phone}
    </div>
  )
}

