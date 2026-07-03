'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { ListFilter } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface NewsSortOption {
  value: string
  label: string
  href: string
}

interface NewsSortProps {
  value: string
  options: NewsSortOption[]
}

export const NewsSort: React.FC<NewsSortProps> = ({ value, options }) => {
  const router = useRouter()
  const current = options.find((option) => option.value === value) ?? options[0]

  const handleChange = (nextValue: string) => {
    const option = options.find((candidate) => candidate.value === nextValue)
    if (option) {
      router.push(option.href)
    }
  }

  return (
    <Select value={current?.value} onValueChange={handleChange}>
      <SelectTrigger className="h-10 w-[132px] shrink-0 rounded-[3px] border-gray-200 bg-white text-sm sm:w-40">
        <ListFilter className="mr-1.5 h-4 w-4 shrink-0 text-gray-400" />
        <SelectValue placeholder="Sort by" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
