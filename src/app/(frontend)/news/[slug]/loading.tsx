import React from 'react'
import { Loading } from '@/components/global/Loading'

export default function ArticleLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Loading fullScreen message="Loading article content..." />
        </div>
      </div>
    </div>
  )
}
