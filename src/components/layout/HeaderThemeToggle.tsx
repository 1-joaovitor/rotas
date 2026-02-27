import { Button } from '@/shared/ui/button'
import { Moon, Sun } from 'lucide-react'

interface HeaderThemeToggleProps {
    theme: 'light' | 'dark'
    onToggle: () => void
}

export function HeaderThemeToggle({ theme, onToggle }: HeaderThemeToggleProps) {
    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            aria-label="Alternar tema"
        >
            {theme === 'dark' ? (
                <Sun className="h-5 w-5" />
            ) : (
                <Moon className="h-5 w-5" />
            )}
        </Button>
    )
}

