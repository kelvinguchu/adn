import React from 'react'
import Link from 'next/link'
import { getFooterData } from '@/lib/footer-utils'

export async function FooterCategories() {
  const { categories } = await getFooterData()

  return (
    <div className="font-display">
      <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#fd5202]">
        Categories
      </h4>
      <ul className="space-y-2.5 text-sm">
        {[
          ...categories.slice(0, 6).map((category) => (
            <li key={category.slug}>
              <Link
                href={`/categories/${category.slug}`}
                className="font-medium text-white/70 transition-colors hover:text-white"
              >
                {category.name}
              </Link>
            </li>
          )),
          <li key="blockchain-custom">
            <Link
              href="/blockchain"
              className="font-medium text-white/70 transition-colors hover:text-white"
            >
              Blockchain
            </Link>
          </li>,
        ]}
      </ul>
    </div>
  )
}
