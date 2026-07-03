'use client'

import React, { useState, useCallback, startTransition } from 'react'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'
import { revalidateMarketData } from '@/lib/market-actions'
import { useRouter } from 'next/navigation'

export const RefreshWidget: React.FC = () => {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const router = useRouter()

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      await revalidateMarketData()
      startTransition(() => {
        router.refresh()
      })
    } catch (error) {
      console.error('Error refreshing market data:', error)
    } finally {
      setIsRefreshing(false)
    }
  }, [router])

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Button
        variant="outline"
        size="sm"
        onClick={handleRefresh}
        disabled={isRefreshing}
        className="h-9 rounded-[3px] border-gray-200 bg-white font-display text-xs font-bold uppercase tracking-wide text-[#1a166b] shadow-lg hover:border-[#fd5202] hover:text-[#fd5202]"
      >
        {isRefreshing ? (
          <>
            <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
            Updating...
          </>
        ) : (
          <>
            <RefreshCw className="h-3 w-3 mr-1" />
            Refresh
          </>
        )}
      </Button>
    </div>
  )
}