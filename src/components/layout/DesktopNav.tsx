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
    <div className="py-2 border-b border-gray-100 hidden lg:block">
      <div className="container mx-auto px-2">
        <div className="grid grid-cols-12 gap-2 items-center">
          <div className="col-span-3 relative z-20 bg-white">
            <SearchInput
              isHeaderSearch={true}
              inputClassName="h-9 rounded-full text-sm border-gray-200 focus-visible:ring-[#2aaac6] bg-white"
              buttonClassName="h-9 px-3"
              redirectPath="/news"
              placeholder="Search articles..."
            />
          </div>
          <div className="col-span-9 relative z-10 bg-white">
            <CategoryLinks categories={categories} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default DesktopNav
