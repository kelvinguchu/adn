import React from 'react'
import Link from 'next/link'
import { ListFilter, ArrowLeft } from 'lucide-react'
import { BlogPost } from '@/payload-types'
import { cn } from '@/lib/utils'
import { NewsCard } from './NewsCard'
import { SearchInput } from '@/components/common/SearchInput'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationLink,
  PaginationEllipsis,
} from '@/components/ui/pagination'
import { fetchNewsList } from '@/lib/news-list-actions'

interface NewsListProps {
  searchParams?: {
    search?: string
    page?: string
    sort?: string
    reporter?: string
  }
}

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'createdAt', label: 'Oldest First' },
  { value: 'name', label: 'Alphabetical (A-Z)' },
  { value: '-name', label: 'Alphabetical (Z-A)' },
]

const appendParams = (query: URLSearchParams, params?: NewsListProps['searchParams']) => {
  if (!params) {
    return
  }

  for (const [key, rawValue] of Object.entries(params)) {
    if (!rawValue) {
      continue
    }

    if (Array.isArray(rawValue)) {
      for (const value of rawValue) {
        if (value) {
          query.append(key, value)
        }
      }
    } else {
      query.set(key, rawValue)
    }
  }
}

const applyUpdates = (query: URLSearchParams, updates: Record<string, string | null>) => {
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === '') {
      query.delete(key)
    } else {
      query.set(key, value)
    }
  }
}

const createUrl = (
  params: NewsListProps['searchParams'],
  updates: Record<string, string | null>,
) => {
  const query = new URLSearchParams()

  appendParams(query, params)
  applyUpdates(query, updates)

  const search = query.toString()
  return search ? `/news?${search}` : '/news'
}

const getVisiblePageNumbers = (currentPage: number, totalPages: number) => {
  const delta = 2
  const pages: Array<number | '...'> = []

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) {
      pages.push(i)
    }
    return pages
  }

  const start = Math.max(2, currentPage - delta)
  const end = Math.min(totalPages - 1, currentPage + delta)

  pages.push(1)

  if (start > 2) {
    pages.push('...')
  }

  for (let i = start; i <= end; i += 1) {
    pages.push(i)
  }

  if (end < totalPages - 1) {
    pages.push('...')
  }

  pages.push(totalPages)

  return pages
}

export const NewsList: React.FC<NewsListProps> = async ({ searchParams = {} }) => {
  const page = Number.parseInt(searchParams.page || '1', 10)
  const searchTerm = searchParams.search || ''
  const sortBy = searchParams.sort || '-createdAt'
  const reporterName = searchParams.reporter || ''

  const data = await fetchNewsList({
    page,
    searchTerm,
    sortBy,
    reporterName,
  })

  const posts: BlogPost[] = data.docs || []
  const totalPages = data.totalPages ?? 1
  const currentPage = data.page ?? page

  const pages = getVisiblePageNumbers(currentPage, totalPages)

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12">
      {reporterName && (
        <div className="mb-4">
          <Link
            href="/news"
            className="inline-flex items-center text-[#fd5202] hover:text-[#d64402] transition-colors text-sm font-medium"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to All News
          </Link>
        </div>
      )}

      <div className="mb-6 sm:mb-8 md:mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold text-gray-900 mb-1 sm:mb-2">
            {reporterName ? `Articles by ${reporterName}` : 'Latest News'}
          </h1>
          <p className="text-gray-600 text-sm sm:text-base md:text-lg">
            {reporterName
              ? `Browse all articles written by ${reporterName}.`
              : 'Stay updated with our most recent articles and insights.'}
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-4 md:w-auto">
          <SearchInput
            inputClassName="h-9 sm:h-10 w-full bg-white shadow-sm text-sm"
            className="w-full sm:flex-grow"
            redirectPath="/news"
          />

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="flex items-center text-xs uppercase tracking-wide text-gray-500 sm:text-sm">
              <ListFilter className="mr-2 h-4 w-4" /> Sort
            </div>
            <div className="flex flex-wrap gap-2">
              {SORT_OPTIONS.map((option) => {
                const isActive =
                  option.value === sortBy || (!searchParams.sort && option.value === '-createdAt')
                const href = createUrl(searchParams, {
                  sort: option.value === '-createdAt' ? null : option.value,
                  page: null,
                })

                return (
                  <Link
                    key={option.value}
                    href={href}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm',
                      isActive
                        ? 'border-[#fd5202] bg-[#fd5202] text-white shadow-sm'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-[#fd5202] hover:text-[#fd5202]',
                    )}
                  >
                    {option.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {posts.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 md:mt-10 md:grid-cols-3 md:gap-8 xl:grid-cols-4">
          {posts.map((post) => (
            <NewsCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="mt-6 py-6 text-center sm:mt-8 sm:py-8 md:mt-10 md:py-10">
          <p className="text-lg sm:text-xl text-gray-500">No articles found.</p>
          {searchTerm && (
            <p className="mt-2 text-sm text-gray-400">
              Try adjusting your search or filter criteria.
            </p>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination className="mt-8 sm:mt-10 md:mt-12">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={
                  currentPage > 1
                    ? createUrl(searchParams, {
                        page: currentPage - 1 <= 1 ? null : String(currentPage - 1),
                      })
                    : '#'
                }
                className={cn(
                  currentPage === 1 && 'pointer-events-none opacity-50',
                  'hover:bg-[#fd5202]/10 hover:text-[#fd5202]',
                )}
              />
            </PaginationItem>

            {pages.map((entry, index) => (
              <PaginationItem key={`${entry}-${index}`}>
                {entry === '...' ? (
                  <PaginationEllipsis />
                ) : (
                  <PaginationLink
                    href={createUrl(searchParams, { page: entry <= 1 ? null : String(entry) })}
                    isActive={entry === currentPage}
                    className={cn(
                      entry === currentPage
                        ? 'bg-[#fd5202] text-white'
                        : 'hover:bg-[#fd5202]/10 hover:text-[#fd5202]',
                    )}
                  >
                    {entry}
                  </PaginationLink>
                )}
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext
                href={
                  currentPage < totalPages
                    ? createUrl(searchParams, {
                        page: currentPage + 1 === 1 ? null : String(currentPage + 1),
                      })
                    : '#'
                }
                className={cn(
                  currentPage === totalPages && 'pointer-events-none opacity-50',
                  'hover:bg-[#fd5202]/10 hover:text-[#fd5202]',
                )}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}
