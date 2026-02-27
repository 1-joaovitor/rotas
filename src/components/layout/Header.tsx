import { useTheme } from '@/contexts/theme.context'
import { HeaderLogo } from './HeaderLogo'
import { HeaderThemeToggle } from './HeaderThemeToggle'

export function Header() {
    const { setTheme, resolvedTheme } = useTheme()

    const toggleTheme = () => {
        setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
    }

    return (
        <header className="border-b">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                <HeaderLogo />
                <HeaderThemeToggle
                    theme={resolvedTheme}
                    onToggle={toggleTheme}
                />
            </div>
        </header>
    )
}

