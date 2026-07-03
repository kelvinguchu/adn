'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { BlogPost } from '@/payload-types'
import { NewsCard } from '@/components/news/NewsCard'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ArrowRight, ListFilter } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CategorySearch } from './CategorySearch'

const POSTS_PER_PAGE = 20

interface CategoryPostsListProps {
  categorySlug: string
  categoryName: string
}

const fetchCategoryPosts = async (context: { queryKey: readonly unknown[] }) => {
  const [_key, categorySlug, page, term, sort] = context.queryKey as [
    string,
    string,
    number,
    string,
    string,
  ]

  const queryParams = new URLSearchParams({
    limit: String(POSTS_PER_PAGE),
    page: String(page),
    sort: sort,
    depth: '1',
  })

  queryParams.append('where[categories.slug][equals]', categorySlug)
  queryParams.append('where[status][equals]', 'published')
  queryParams.append('where[isSponsored][not_equals]', 'true')

  if (term && term.trim()) {
    queryParams.append('where[name][like]', term.trim())
  }

  const apiUrl = `/api/blogPosts?${queryParams.toString()}`

  try {
    const response = await fetch(apiUrl)
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || 'Failed to fetch posts')
    }

    const data = await response.json()
    return data
  } catch (error) {
    throw error
  }
}

export const CategoryPostsList: React.FC<CategoryPostsListProps> = ({
  categorySlug,
  categoryName,
}) => {
  const searchParams = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState('-createdAt')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const urlSearch = searchParams.get('search') || ''
    setSearchTerm(urlSearch)

    if (urlSearch !== searchTerm) {
      setCurrentPage(1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['categoryPosts', categorySlug, currentPage, searchTerm, sortBy],
    queryFn: fetchCategoryPosts,
    staleTime: 1000 * 60,
  })

  useEffect(() => {
    refetch()
  }, [searchTerm, refetch])

  const totalPages: number = data?.totalPages || 1

  const posts = useMemo(() => {
    const allPosts: BlogPost[] = data?.docs || []

    if (!searchTerm || !searchTerm.trim()) {
      return allPosts
    }

    const term = searchTerm.trim().toLowerCase()
    const filtered = allPosts.filter((post) => post.name?.toLowerCase().includes(term))
    return filtered
  }, [data?.docs, searchTerm])

  const handleSortChange = (value: string) => {
    setSortBy(value)
    setCurrentPage(1)
  }

  const handleSearchChange = (newSearchTerm: string) => {
    setSearchTerm(newSearchTerm)
    setCurrentPage(1)
  }

  const goToPreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goToNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-red-500">Error loading news: {error?.message || 'Unknown error'}</p>
      </div>
    )
  }

  return (
    <div>
      <section className="border-b border-gray-200 bg-white">
        <div className="container mx-auto flex flex-col gap-4 px-4 py-6 md:flex-row md:items-end md:justify-between md:gap-6 md:py-7">
          <div className="flex items-center gap-3">
            <span className="h-9 w-1.5 shrink-0 bg-[#fd5202]" />
            <div>
              <span className="block font-display text-[10px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
                Category
              </span>
              <h1 className="font-display text-2xl font-extrabold uppercase leading-none tracking-tight text-[#1a166b] sm:text-3xl">
                {categoryName}
              </h1>
            </div>
          </div>

          <div className="flex w-full items-center gap-2 md:w-auto">
            <CategorySearch
              inputClassName="h-10 w-full rounded-[3px] border-gray-200 bg-white text-sm focus-visible:ring-1 focus-visible:ring-[#fd5202]"
              className="min-w-0 flex-1 md:w-64 md:flex-none"
              categorySlug={categorySlug}
              onSearchChange={handleSearchChange}
            />
            <Select value={sortBy} onValueChange={handleSortChange}>
              <SelectTrigger className="h-10 w-[132px] shrink-0 rounded-[3px] border-gray-200 bg-white text-sm sm:w-40">
                <ListFilter className="mr-1.5 h-4 w-4 shrink-0 text-gray-400" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="-createdAt">Newest First</SelectItem>
                <SelectItem value="createdAt">Oldest First</SelectItem>
                <SelectItem value="name">Alphabetical (A-Z)</SelectItem>
                <SelectItem value="-name">Alphabetical (Z-A)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-6 sm:py-8 md:py-10">
        {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {Array.from({ length: POSTS_PER_PAGE > 12 ? 12 : POSTS_PER_PAGE }).map((_, i) => (
            <Skeleton key={i} className="aspect-[16/10] rounded-[3px]" />
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {posts.map((post) => (
            <NewsCard key={post.id} post={post} showCategories={false} />
          ))}
        </div>
      ) : (
        <div className="text-center py-6 sm:py-8 md:py-10">
          <p className="text-lg sm:text-xl text-gray-500">No articles found in this category.</p>
          {searchTerm && (
            <p className="text-sm text-gray-400 mt-2">
              Try adjusting your search or filter criteria.
            </p>
          )}
        </div>
      )}

      {totalPages > 1 && !isLoading && posts.length > 0 && (
        <div className="mt-8 sm:mt-10 md:mt-12 flex justify-center items-center gap-2 sm:gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousPage}
            disabled={currentPage === 1}
            className="h-9 w-9 sm:h-10 sm:w-10 p-0 rounded-[3px] border-gray-200 hover:border-[#fd5202] hover:bg-white hover:text-[#fd5202]"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <span className="font-display text-xs font-bold uppercase tracking-wide text-[#1a166b]">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextPage}
            disabled={currentPage === totalPages}
            className="h-9 w-9 sm:h-10 sm:w-10 p-0 rounded-[3px] border-gray-200 hover:border-[#fd5202] hover:bg-white hover:text-[#fd5202]"
          >
            <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      )}
      </div>
    </div>
  )
}
