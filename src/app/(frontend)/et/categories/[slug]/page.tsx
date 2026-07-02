import { createCategoryPage } from '@/app/(frontend)/categories/category-page-factory'
import { getEthiopiaCategoryPosts } from '@/lib/ethiopia-homepage-actions'

const { generateMetadata, CategoryPage } = createCategoryPage({
  countryConfig: {
    countryCode: 'et',
    countryName: 'Ethiopia',
    getPosts: getEthiopiaCategoryPosts,
  },
})

export { generateMetadata }
export default CategoryPage
export { generateStaticParams } from '@/app/(frontend)/categories/[slug]/page'

export const revalidate = 180
