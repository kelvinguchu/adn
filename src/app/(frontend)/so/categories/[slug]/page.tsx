import { createCategoryPage } from '@/app/(frontend)/categories/category-page-factory'
import { getSomaliaCategoryPosts } from '@/lib/somalia-homepage-actions'

const { generateMetadata, CategoryPage } = createCategoryPage({
  countryConfig: {
    countryCode: 'so',
    countryName: 'Somalia',
    getPosts: getSomaliaCategoryPosts,
  },
})

export { generateMetadata }
export default CategoryPage
export { generateStaticParams } from '@/app/(frontend)/categories/[slug]/page'

export const revalidate = 180
