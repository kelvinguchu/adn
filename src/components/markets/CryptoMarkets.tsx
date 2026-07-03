import React, { Suspense } from 'react'
import { MarketStats } from './MarketStats'
import { TrendingCoins } from './TrendingCoins'
import { MarketTable } from './MarketTable'
import { RefreshWidget } from './RefreshWidget'
import { getCryptoListings } from '@/lib/market-actions'
import { Skeleton } from '@/components/ui/skeleton'

const MarketTableSkeleton = () => (
  <div className="rounded-[3px] border border-gray-200 bg-white p-4">
    <div className="animate-pulse">
      <div className="mb-4 h-8 w-1/2 rounded-[3px] bg-gray-200"></div>
      {Array.from({ length: 10 }).map((_, index) => (
        <div key={index} className="mb-2 h-16 rounded-[3px] bg-gray-100"></div>
      ))}
    </div>
  </div>
)

export async function CryptoMarkets({ page, sortBy, searchTerm }: { page: number, sortBy: string, searchTerm: string }) {
  const limit = 20

  const initialTableData = await getCryptoListings({
    limit,
    start: (page - 1) * limit + 1,
    sortBy,
    searchTerm,
  })

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12">
      <div className="mb-6 sm:mb-8 md:mb-10">
        <span className="mb-3 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
          <span className="h-2 w-2 bg-[#fd5202]" />
          Markets
        </span>
        <h1 className="mb-2 font-serif text-3xl font-black leading-tight tracking-tight text-[#1a166b] sm:text-4xl">
          Cryptocurrency Markets
        </h1>
        <p className="text-lg text-gray-600">
          Track real-time prices and market data for the top cryptocurrencies
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-10 w-full" />}>
        <MarketStats />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8 mt-6">
        <div className="lg:col-span-1">
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <TrendingCoins />
          </Suspense>
        </div>

        <div className="lg:col-span-3">
          <Suspense fallback={<MarketTableSkeleton />}>
            <MarketTable initialData={initialTableData} />
          </Suspense>
        </div>
      </div>

      <RefreshWidget />
    </div>
  )
}