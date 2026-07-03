import React from 'react'
import { ArrowUpIcon, ArrowDownIcon, TrendingUp, Activity, DollarSign, Bitcoin } from 'lucide-react'
import { formatCurrency, formatPercentage, formatNumber } from '@/utils/formatters'
import { getGlobalMarketData } from '@/lib/market-actions'

export async function MarketStats({ className }: { className?: string }) {
  const stats = await getGlobalMarketData()

  if (!stats) {
    return (
      <div className={`text-red-500 text-xs ${className}`}>
        Failed to load market data. Please try again later.
      </div>
    )
  }

  const statsList = [
    {
      title: 'Market Cap',
      value: formatCurrency(stats.totalMarketCap, 0),
      change: stats.marketCapChange,
      icon: <Activity className="h-3.5 w-3.5 text-[#fd5202]" />,
    },
    {
      title: '24h Vol',
      value: formatCurrency(stats.totalVolume, 0),
      icon: <DollarSign className="h-3.5 w-3.5 text-[#fd5202]" />,
    },
    {
      title: 'BTC Dom',
      value: formatPercentage(stats.btcDominance),
      icon: <Bitcoin className="h-3.5 w-3.5 text-[#fd5202]" />,
    },
    {
      title: 'Cryptos',
      value: formatNumber(stats.activeCryptocurrencies ?? 0),
      icon: <TrendingUp className="h-3.5 w-3.5 text-[#fd5202]" />,
    },
  ]

  return (
    <div
      className={`rounded-[3px] border border-gray-200 border-l-[3px] border-l-[#fd5202] bg-white px-3 py-2 text-xs ${className}`}
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-2 gap-y-1.5">
        {statsList.map((stat, index) => (
          <div key={index} className="flex items-center">
            {stat.icon}
            <span className="ml-1 font-display font-bold uppercase tracking-wide text-gray-400">
              {stat.title}:
            </span>
            <span className="ml-1 font-semibold text-[#1a166b]">{stat.value}</span>
            {stat.change !== undefined && (
              <span
                className={`flex items-center ml-1 ${stat.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stat.change >= 0 ? (
                  <ArrowUpIcon className="w-2.5 h-2.5" />
                ) : (
                  <ArrowDownIcon className="w-2.5 h-2.5" />
                )}
                <span className="text-[10px]">{formatPercentage(Math.abs(stat.change))}</span>
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}