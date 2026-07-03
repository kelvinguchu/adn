'use client'

import React from 'react'
import { BlogCategory } from '@/payload-types'
import { SearchInput } from '@/components/common/SearchInput'
import CategoryLinks from './CategoryLinks'

interface DesktopNavProps {
  categories: BlogCategory[]
}

const DesktopNav: React.FC<DesktopNavProps> = ({ categories }) => {
  return (
    <div className="flex items-center gap-6">
      <div className="min-w-0 flex-1">
        <CategoryLinks categories={categories} />
      </div>
      <div className="w-56 shrink-0 xl:w-64">
        <SearchInput
          isHeaderSearch={true}
          inputClassName="h-9 rounded-full border-transparent bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-[#fd5202]"
          buttonClassName="h-9 px-3"
          redirectPath="/news"
          placeholder="Search stories…"
        />
      </div>
    </div>
  )
}

export default DesktopNav
