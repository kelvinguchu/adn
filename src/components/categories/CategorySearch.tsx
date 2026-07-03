'use client'

import React, { useState, FormEvent, useRef, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface CategorySearchProps {
  placeholder?: string
  className?: string
  inputClassName?: string
  categorySlug: string
  onSearchChange?: (searchTerm: string) => void
}

export const CategorySearch: React.FC<CategorySearchProps> = ({
  placeholder = 'Search this category…',
  className = '',
  inputClassName = '',
  categorySlug,
  onSearchChange,
}) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const inputRef = useRef<HTMLInputElement>(null)

  const [inputValue, setInputValue] = useState('')

  useEffect(() => {
    const urlSearch = searchParams.get('search') || ''
    setInputValue(urlSearch)
  }, [searchParams])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const handleClearSearch = () => {
    setInputValue('')
    if (inputRef.current) {
      inputRef.current.focus()
    }
    performSearch('')
  }

  const performSearch = (searchTerm?: string) => {
    const term = searchTerm !== undefined ? searchTerm : inputValue.trim()

    const params = new URLSearchParams(searchParams.toString())

    if (term) {
      params.set('search', term)
    } else {
      params.delete('search')
    }

    params.delete('page')

    const url = `/categories/${categorySlug}?${params.toString()}`
    router.push(url)

    if (onSearchChange) {
      onSearchChange(term)
    }
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    performSearch()
  }

  return (
    <form onSubmit={handleFormSubmit} className={className}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          ref={inputRef}
          name="search"
          type="text"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          className={`pl-9 pr-9 ${inputClassName}`}
        />
        {inputValue && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#fd5202]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </form>
  )
}
