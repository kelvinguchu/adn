import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUpIcon, ArrowDownIcon, TrendingUp } from 'lucide-react'
import { formatCurrency, formatPercentage } from '@/utils/formatters'
import { getTrendingCoins } from '@/lib/market-actions'
import Image from 'next/image'

interface TrendingCoin {
  id: number
  name: string
  symbol: string
  price: number
  percentChange24h: number
  logoUrl: string
}

export async function TrendingCoins() {
  const trendingCoins = await getTrendingCoins()

  if (!trendingCoins || trendingCoins.length === 0) {
    return (
      <Card className="gap-0 rounded-[3px] border-gray-200 py-0 shadow-none">
        <CardHeader className="flex flex-row items-center gap-2.5 border-b-2 border-[#fd5202] bg-[#f4f4f7] px-3 py-2.5">
          <span className="h-4 w-1.5 bg-[#fd5202]" />
          <CardTitle className="flex items-center font-display text-xs font-bold uppercase tracking-wide text-[#1a166b]">
            <TrendingUp className="mr-1.5 h-3.5 w-3.5 text-[#fd5202]" /> Trending
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3">
          <p className="text-muted-foreground text-center text-xs">Could not load trending coins.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="gap-0 overflow-hidden rounded-[3px] border-gray-200 py-0 shadow-none">
      <CardHeader className="flex flex-row items-center gap-2.5 border-b-2 border-[#fd5202] bg-[#f4f4f7] px-3 py-2.5">
        <span className="h-4 w-1.5 bg-[#fd5202]" />
        <CardTitle className="flex items-center font-display text-xs font-bold uppercase tracking-wide text-[#1a166b]">
          <TrendingUp className="mr-1.5 h-3.5 w-3.5 text-[#fd5202]" /> Trending
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1">
          {trendingCoins.map((coin: TrendingCoin) => (
            <div
              key={coin.id}
              className="flex items-center justify-between border-b border-gray-100 px-3 py-2 last:border-0 hover:bg-[#f4f4f7]"
            >
              <div className="flex items-center">
                <Image
                  src={coin.logoUrl}
                  alt={coin.name}
                  width={20}
                  height={20}
                  className="w-5 h-5 mr-2"
                />
                <div>
                  <div className="text-xs font-semibold text-[#1a166b]">{coin.name}</div>
                  <div className="text-[10px] text-gray-500">{coin.symbol}</div>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <div className="font-medium text-xs">{formatCurrency(coin.price)}</div>
                <div
                  className={`text-[10px] flex items-center ${coin.percentChange24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {coin.percentChange24h >= 0 ? (
                    <ArrowUpIcon className="w-2.5 h-2.5 mr-0.5" />
                  ) : (
                    <ArrowDownIcon className="w-2.5 h-2.5 mr-0.5" />
                  )}
                  {formatPercentage(coin.percentChange24h)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
