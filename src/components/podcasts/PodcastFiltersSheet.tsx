'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Filter, X, SlidersHorizontal } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'

interface PodcastFiltersSheetProps {
  categories: { id: string; name: string }[]
  series: { id: string; name: string }[]
  searchTerm: string
  setSearchTerm: (term: string) => void
  selectedCategory: string
  setSelectedCategory: (category: string) => void
  selectedSeries: string
  setSelectedSeries: (series: string) => void
  sortBy: 'newest' | 'oldest' | 'duration' | 'popularity'
  setSortBy: (sort: 'newest' | 'oldest' | 'duration' | 'popularity') => void
  clearFilters: () => void
  hasActiveFilters: boolean
}

export const PodcastFiltersSheet: React.FC<PodcastFiltersSheetProps> = ({
  categories,
  series,
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  selectedSeries,
  setSelectedSeries,
  sortBy,
  setSortBy,
  clearFilters,
  hasActiveFilters,
}) => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          className="fixed bottom-4 left-4 z-50 bg-white rounded-[3px] shadow-2xl border border-gray-200 transition-all duration-300 w-16 h-16 flex items-center justify-center group hover:scale-105 cursor-pointer"
          aria-label="Filter Podcasts"
        >
          <div className="w-12 h-12 flex items-center justify-center bg-[#fd5202] group-hover:bg-[#c43d02] text-white rounded-[2px] transition-colors">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[95vw] min-w-[95vw] sm:w-[400px] sm:min-w-[400px] p-0 bg-white"
      >
        <SheetHeader>
          <VisuallyHidden>
            <SheetTitle>Filter Podcasts</SheetTitle>
          </VisuallyHidden>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {/* Simple Header */}
          <div className="bg-[#1a166b] p-4 border-b-2 border-[#fd5202]">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-[#fd5202]" />
              <h2 className="font-display text-base font-bold uppercase tracking-wide text-white">
                Filters
              </h2>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 bg-white overflow-y-auto">
            <div className="p-4 space-y-4">
              {/* Category Filter */}
              <div className="space-y-2">
                <label htmlFor="category-select" className="text-sm font-medium text-[#1a166b]">Category</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger id="category-select" className="h-10 rounded-[3px]">
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Series Filter */}
              <div className="space-y-2">
                <label htmlFor="series-select" className="text-sm font-medium text-[#1a166b]">Series</label>
                <Select value={selectedSeries} onValueChange={setSelectedSeries}>
                  <SelectTrigger id="series-select" className="h-10 rounded-[3px]">
                    <SelectValue placeholder="All series" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All series</SelectItem>
                    {series.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sort Filter */}
              <div className="space-y-2">
                <label htmlFor="sort-select" className="text-sm font-medium text-[#1a166b]">Sort by</label>
                <Select
                  value={sortBy}
                  onValueChange={(value) =>
                    setSortBy(value as 'newest' | 'oldest' | 'duration' | 'popularity')
                  }
                >
                  <SelectTrigger id="sort-select" className="h-10 rounded-[3px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest first</SelectItem>
                    <SelectItem value="oldest">Oldest first</SelectItem>
                    <SelectItem value="duration">Longest first</SelectItem>
                    <SelectItem value="popularity">Most popular</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Active Filters */}
              {hasActiveFilters && (
                <div className="space-y-2 pt-4 border-t border-gray-200">
                  <div className="font-display text-xs font-bold uppercase tracking-wide text-[#1a166b]">
                    Active Filters
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {searchTerm && (
                      <Badge variant="secondary" className="text-xs">
                        Search: &quot;{searchTerm}&quot;
                        <button
                          onClick={() => setSearchTerm('')}
                          className="ml-1 hover:text-slate-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    )}
                    {selectedCategory !== 'all' && (
                      <Badge variant="secondary" className="text-xs">
                        {categories.find((c) => c.id === selectedCategory)?.name}
                        <button
                          onClick={() => setSelectedCategory('all')}
                          className="ml-1 hover:text-slate-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    )}
                    {selectedSeries !== 'all' && (
                      <Badge variant="secondary" className="text-xs">
                        {series.find((s) => s.id === selectedSeries)?.name}
                        <button
                          onClick={() => setSelectedSeries('all')}
                          className="ml-1 hover:text-slate-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    )}
                  </div>

                  <Button
                    onClick={clearFilters}
                    variant="outline"
                    size="sm"
                    className="w-full mt-3 rounded-[3px] border-gray-200 hover:border-[#fd5202] hover:text-[#fd5202]"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear All
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
