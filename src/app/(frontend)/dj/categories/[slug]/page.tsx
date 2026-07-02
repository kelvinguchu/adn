import { createCategoryPage } from '@/app/(frontend)/categories/category-page-factory'
import { getDjiboutiCategoryPosts } from '@/lib/djibouti-homepage-actions'

const { generateMetadata, CategoryPage } = createCategoryPage({
  countryConfig: {
    countryCode: 'dj',
    countryName: 'Djibouti',
    getPosts: getDjiboutiCategoryPosts,
  },
})

export { generateMetadata }
export default CategoryPage
export { generateStaticParams } from '@/app/(frontend)/categories/[slug]/page'

export const revalidate = 180
