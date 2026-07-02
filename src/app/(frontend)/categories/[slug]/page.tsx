import type { BlogCategory } from '@/payload-types'
import { getPayload } from 'payload'

import { createCategoryPage } from '@/app/(frontend)/categories/category-page-factory'
import configPromise from '@/payload.config'
import { isBuildSkippingDb } from '@/lib/build-flags'

const { generateMetadata, CategoryPage } = createCategoryPage()

export { generateMetadata }
export default CategoryPage

export const revalidate = 180

export async function generateStaticParams() {
  if (isBuildSkippingDb) {
    return []
  }

  try {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'blogCategories',
      limit: 100,
    })

    return (
      result.docs?.map((category: BlogCategory) => ({
        slug: category.slug,
      })) || []
    )
  } catch (error) {
    console.error('Error generating static params:', error)
    return []
  }
}
