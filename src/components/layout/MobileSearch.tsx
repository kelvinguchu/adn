'use client'

import React from 'react'
import { SearchInput } from '@/components/common/SearchInput'

interface MobileSearchProps {
  searchOpen: boolean
}

const MobileSearch: React.FC<MobileSearchProps> = ({ searchOpen }) => {
  if (!searchOpen) {
    return null
  }

  return (
    <div className="border-t border-white/10 bg-[#151257] py-2.5 lg:hidden">
      <div className="container mx-auto px-4">
        <SearchInput
          isHeaderSearch={true}
          inputClassName="h-10 rounded-full border-transparent bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-[#fd5202]"
          buttonClassName="h-10 px-4"
          redirectPath="/news"
          autoFocus={true}
          placeholder="Search stories…"
        />
      </div>
    </div>
  )
}

export default MobileSearch
