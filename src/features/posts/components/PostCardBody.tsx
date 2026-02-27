export function PostCardBody({ body }: { body: string }) {
  return (
    <p className="text-sm text-muted-foreground line-clamp-3">
      {body}
    </p>
  )
}

