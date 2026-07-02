import React from 'react'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { BlogCategory } from '@/payload-types'
import { isBuildSkippingDb } from '@/lib/build-flags'
import Header from './Header'

const HEADER_CACHE_TTL_SECONDS = 600

const fetchCategories = async (): Promise<BlogCategory[]> => {
  if (isBuildSkippingDb) {
    return []
  }

  try {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'blogCategories',
      limit: 50,
      sort: 'name',
      depth: 0,
    })

    return result.docs || []
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

const getCategoriesCached = unstable_cache(fetchCategories, ['header-categories'], {
  revalidate: HEADER_CACHE_TTL_SECONDS,
})

const HeaderServer: React.FC = async () => {
  const categories = await getCategoriesCached()

  return <Header initialCategories={categories} />
}

export default HeaderServer
