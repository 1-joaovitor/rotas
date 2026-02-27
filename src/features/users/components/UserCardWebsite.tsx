export function UserCardWebsite({ website }: { website: string }) {
  return (
    <div className="text-sm text-muted-foreground mt-2">
      <span className="font-medium">Website:</span>{' '}
      <a 
        href={`https://${website}`} 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-primary hover:underline"
      >
        {website}
      </a>
    </div>
  )
}

