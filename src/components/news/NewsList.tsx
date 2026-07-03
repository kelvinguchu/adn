import React from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { BlogPost } from '@/payload-types'
import { cn } from '@/lib/utils'
import { NewsCard } from './NewsCard'
import { NewsSort } from './NewsSort'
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

  const sortOptions = SORT_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
    href: createUrl(searchParams, {
      sort: option.value === '-createdAt' ? null : option.value,
      page: null,
    }),
  }))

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

      <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between md:gap-6">
        <div className="flex items-center gap-3">
          <span className="h-9 w-1.5 shrink-0 bg-[#fd5202]" />
          <div>
            <span className="block font-display text-[10px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
              {reporterName ? 'Reporter' : 'News'}
            </span>
            <h1 className="font-display text-2xl font-extrabold uppercase leading-none tracking-tight text-[#1a166b] sm:text-3xl">
              {reporterName ? `Articles by ${reporterName}` : 'Latest News'}
            </h1>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 md:w-auto">
          <SearchInput
            hideButton
            inputClassName="h-10 w-full rounded-[3px] border-gray-200 bg-white text-sm focus-visible:ring-1 focus-visible:ring-[#fd5202]"
            className="min-w-0 flex-1 md:w-64 md:flex-none"
            redirectPath="/news"
          />
          <NewsSort value={sortBy} options={sortOptions} />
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
