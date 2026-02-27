import { useState, useEffect, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { geocodingService } from '../services/geocoding.service'
import type { AutocompleteSuggestion } from '../types'

interface UseAddressAutocompleteOptions {
    minLength?: number
    debounceMs?: number
    country?: string
    limit?: number
    enabled?: boolean
}

export function useAddressAutocomplete(
    searchText: string,
    options: UseAddressAutocompleteOptions = {}
) {
    const {
        minLength = 3,
        debounceMs = 300,
        country = 'br',
        limit = 10,
        enabled = true,
    } = options

    const [debouncedText, setDebouncedText] = useState('')

    useEffect(() => {
        if (searchText.length < minLength) {
            setDebouncedText('')
            return
        }

        const timer = setTimeout(() => {
            setDebouncedText(searchText)
        }, debounceMs)

        return () => clearTimeout(timer)
    }, [searchText, minLength, debounceMs])

    const shouldFetch = useMemo(() => {
        return enabled && debouncedText.length >= minLength
    }, [enabled, debouncedText, minLength])

    const query = useQuery<AutocompleteSuggestion[]>({
        queryKey: ['address-autocomplete', debouncedText, country, limit],
        queryFn: () =>
            geocodingService.autocomplete({
                text: debouncedText,
                country,
                limit,
            }),
        enabled: shouldFetch,
        staleTime: 1000 * 60 * 5,
        retry: 1,
    })

    return {
        ...query,
        suggestions: query.data || [],
        isSearching: query.isLoading && shouldFetch,
        hasResults: (query.data?.length || 0) > 0,
    }
}

