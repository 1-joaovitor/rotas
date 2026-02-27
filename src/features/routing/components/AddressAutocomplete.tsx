import { useState, useRef, useEffect } from 'react'
import { Input } from '@/shared/ui/input'
import { useAddressAutocomplete } from '../hooks/useAddressAutocomplete'
import type { AutocompleteSuggestion, Address } from '../types'
import { Loader2, MapPin } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface AddressAutocompleteProps {
    value?: Address | null
    onChange: (address: Address | null) => void
    placeholder?: string
    label?: string
    error?: string
    disabled?: boolean
    className?: string
}

export function AddressAutocomplete({
    value,
    onChange,
    placeholder = 'Digite um endereço...',
    label,
    error,
    disabled = false,
    className,
}: AddressAutocompleteProps) {
    const [inputValue, setInputValue] = useState(value?.formatted || '')
    const [numberValue, setNumberValue] = useState(value?.number || '')
    const [isOpen, setIsOpen] = useState(false)
    const [highlightedIndex, setHighlightedIndex] = useState(-1)
    const containerRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const listRef = useRef<HTMLUListElement>(null)

    const { suggestions, isSearching, hasResults } = useAddressAutocomplete(inputValue, {
        minLength: 3,
        debounceMs: 300,
        country: 'br',
        limit: 10,
        enabled: isOpen && inputValue.length >= 3,
    })

    useEffect(() => {
        if (value) {
            setInputValue(value.formatted)
        }
    }, [value])

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value
        setInputValue(newValue)
        setIsOpen(true)
        setHighlightedIndex(-1)

        if (!newValue) {
            onChange(null)
        }
    }

    const handleSelectSuggestion = (suggestion: AutocompleteSuggestion) => {
        const address: Address = {
            id: suggestion.id,
            formatted: suggestion.formatted,
            street: suggestion.address.street,
            number: suggestion.address.houseNumber || numberValue,
            city: suggestion.address.city,
            state: suggestion.address.state,
            country: suggestion.address.country,
            postalCode: suggestion.address.postalCode,
            coordinates: suggestion.coordinates,
        }

        setInputValue(suggestion.formatted)
        setNumberValue(suggestion.address.houseNumber || '')
        onChange(address)
        setIsOpen(false)
    }

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newNumber = e.target.value
        setNumberValue(newNumber)

        if (value) {
            const parts: string[] = []
            if (value.street) {
                parts.push(value.street)
                if (newNumber) {
                    parts[parts.length - 1] += `, ${newNumber}`
                }
            }
            if (value.city) parts.push(value.city)
            if (value.state) parts.push(value.state)

            const updatedAddress: Address = {
                ...value,
                number: newNumber,
                formatted: parts.length > 0 ? parts.join(', ') : value.formatted,
            }
            onChange(updatedAddress)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen || !hasResults) return

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault()
                setHighlightedIndex((prev) =>
                    prev < suggestions.length - 1 ? prev + 1 : prev
                )
                break
            case 'ArrowUp':
                e.preventDefault()
                setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1))
                break
            case 'Enter':
                e.preventDefault()
                if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
                    handleSelectSuggestion(suggestions[highlightedIndex])
                }
                break
            case 'Escape':
                setIsOpen(false)
                break
        }
    }

    useEffect(() => {
        if (highlightedIndex >= 0 && listRef.current) {
            const item = listRef.current.children[highlightedIndex] as HTMLElement
            if (item) {
                item.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
            }
        }
    }, [highlightedIndex])

    return (
        <div ref={containerRef} className={cn('relative w-full', className)}>
            {label && (
                <label className="block text-sm font-medium mb-2">{label}</label>
            )}
            <div className="relative">
                <Input
                    ref={inputRef}
                    value={inputValue}
                    onChange={handleInputChange}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={cn(error && 'border-destructive')}
                />
                {isSearching && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                )}
            </div>

            {error && (
                <p className="text-sm text-destructive mt-1">{error}</p>
            )}

            {value && (
                <div className="mt-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                        Número (Opcional)
                    </label>
                    <Input
                        value={numberValue}
                        onChange={handleNumberChange}
                        placeholder="Ex: 123"
                        disabled={disabled}
                        className="h-9 text-sm"
                    />
                </div>
            )}

            {isOpen && inputValue.length >= 3 && (
                <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-auto">
                    {isSearching && !hasResults ? (
                        <div className="p-4 text-center text-sm text-muted-foreground">
                            Buscando endereços...
                        </div>
                    ) : hasResults ? (
                        <ul ref={listRef} className="py-1">
                            {suggestions.map((suggestion, index) => (
                                <li
                                    key={suggestion.id}
                                    onClick={() => handleSelectSuggestion(suggestion)}
                                    onMouseEnter={() => setHighlightedIndex(index)}
                                    className={cn(
                                        'px-4 py-2 cursor-pointer flex items-start gap-2',
                                        'hover:bg-accent hover:text-accent-foreground',
                                        'transition-colors',
                                        highlightedIndex === index && 'bg-accent text-accent-foreground'
                                    )}
                                >
                                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium truncate">
                                            {suggestion.formatted}
                                        </div>
                                        {suggestion.address.city && (
                                            <div className="text-xs text-muted-foreground truncate">
                                                {[suggestion.address.city, suggestion.address.state]
                                                    .filter(Boolean)
                                                    .join(', ')}
                                            </div>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : inputValue.length >= 3 && !isSearching ? (
                        <div className="p-4 text-center text-sm text-muted-foreground">
                            Nenhum endereço encontrado
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    )
}

