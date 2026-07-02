import { createCategoryPage } from '@/app/(frontend)/categories/category-page-factory'
import { getKenyaCategoryPosts } from '@/lib/kenya-homepage-actions'

const { generateMetadata, CategoryPage } = createCategoryPage({
  countryConfig: {
    countryCode: 'ke',
    countryName: 'Kenya',
    getPosts: getKenyaCategoryPosts,
  },
})

export { generateMetadata }
export default CategoryPage
export { generateStaticParams } from '@/app/(frontend)/categories/[slug]/page'

export const revalidate = 180
