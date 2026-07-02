import { createCategoryPage } from '@/app/(frontend)/categories/category-page-factory'
import { getEritreaCategoryPosts } from '@/lib/eritrea-homepage-actions'

const { generateMetadata, CategoryPage } = createCategoryPage({
  countryConfig: {
    countryCode: 'er',
    countryName: 'Eritrea',
    getPosts: getEritreaCategoryPosts,
  },
})

export { generateMetadata }
export default CategoryPage
export { generateStaticParams } from '@/app/(frontend)/categories/[slug]/page'

export const revalidate = 180
