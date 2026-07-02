import type { BlogPost } from '@/payload-types'
import type { CountryHomePageData } from '@/lib/country-homepage-actions'
import { getSomaliaHomePageData } from '@/lib/somalia-homepage-actions'
import { getKenyaHomePageData } from '@/lib/kenya-homepage-actions'
import { getDjiboutiHomePageData } from '@/lib/djibouti-homepage-actions'
import { getEthiopiaHomePageData } from '@/lib/ethiopia-homepage-actions'
import { getEritreaHomePageData } from '@/lib/eritrea-homepage-actions'

export interface CountryHomePageDescriptor {
  /**
   * Lowercase slug used in dynamic `/[country]` routes (e.g. "somalia").
   */
  slug: string
  /**
   * Two-letter routable segment (e.g. "so") kept for future lookups.
   */
  shortCode: string
  /**
   * Human readable country label.
   */
  countryName: string
  /**
   * Normalized country tag coming from `BlogPost.countryTags`.
   */
  countryTag: string
  /**
   * Lazily fetches the cached homepage payload for the country.
   */
  getData: () => Promise<CountryHomePageData>
}

const COUNTRY_HOMEPAGE_DESCRIPTORS = {
  somalia: {
    slug: 'somalia',
    shortCode: 'so',
    countryName: 'Somalia',
    countryTag: 'Somalia',
    getData: getSomaliaHomePageData,
  },
  kenya: {
    slug: 'kenya',
    shortCode: 'ke',
    countryName: 'Kenya',
    countryTag: 'Kenya',
    getData: getKenyaHomePageData,
  },
  djibouti: {
    slug: 'djibouti',
    shortCode: 'dj',
    countryName: 'Djibouti',
    countryTag: 'Djibouti',
    getData: getDjiboutiHomePageData,
  },
  ethiopia: {
    slug: 'ethiopia',
    shortCode: 'et',
    countryName: 'Ethiopia',
    countryTag: 'Ethiopia',
    getData: getEthiopiaHomePageData,
  },
  eritrea: {
    slug: 'eritrea',
    shortCode: 'er',
    countryName: 'Eritrea',
    countryTag: 'Eritrea',
    getData: getEritreaHomePageData,
  },
} as const satisfies Record<string, CountryHomePageDescriptor>

export type CountryHomePageSlug = keyof typeof COUNTRY_HOMEPAGE_DESCRIPTORS

const COUNTRY_DESCRIPTORS_BY_TAG = new Map<string, CountryHomePageDescriptor>()

for (const descriptor of Object.values(COUNTRY_HOMEPAGE_DESCRIPTORS)) {
  COUNTRY_DESCRIPTORS_BY_TAG.set(descriptor.countryTag.toLowerCase(), descriptor)
}

export const countryHomePageDescriptors: Record<CountryHomePageSlug, CountryHomePageDescriptor> =
  COUNTRY_HOMEPAGE_DESCRIPTORS

export const supportedCountrySlugs = Object.keys(
  COUNTRY_HOMEPAGE_DESCRIPTORS,
) as CountryHomePageSlug[]

export function isCountryHomePageSlug(candidate: string): candidate is CountryHomePageSlug {
  return Object.hasOwn(COUNTRY_HOMEPAGE_DESCRIPTORS, candidate)
}

export function getCountryDescriptorBySlug(slug: string): CountryHomePageDescriptor | null {
  const normalized = slug.toLowerCase()
  return isCountryHomePageSlug(normalized) ? COUNTRY_HOMEPAGE_DESCRIPTORS[normalized] : null
}

export function findCountryDescriptorByTag(
  tag: string | null | undefined,
): CountryHomePageDescriptor | null {
  if (!tag) {
    return null
  }
  return COUNTRY_DESCRIPTORS_BY_TAG.get(tag.toLowerCase()) ?? null
}

export interface CountryContentContext {
  countryName: string
  hubPath: string
}

export function buildCountryContext(descriptor: CountryHomePageDescriptor): CountryContentContext {
  return {
    countryName: descriptor.countryName,
    hubPath: `/${descriptor.slug}`,
  }
}

export function resolveCountryDescriptorFromTags(
  tags: Array<string | null | undefined> | null | undefined,
): CountryHomePageDescriptor | null {
  if (!tags || tags.length === 0) {
    return null
  }

  const prioritizedTags = tags
    .map((tag) => (typeof tag === 'string' ? tag.trim() : ''))
    .filter((tag) => tag && tag.toLowerCase() !== 'international')

  for (const tag of prioritizedTags) {
    const descriptor = findCountryDescriptorByTag(tag)
    if (descriptor) {
      return descriptor
    }
  }

  return null
}

export function dedupeCountryPosts(
  posts: BlogPost[],
  { excludePostId }: { excludePostId?: string } = {},
): BlogPost[] {
  const uniquePosts = new Map<string, BlogPost>()

  for (const post of posts) {
    if (!post?.id) {
      continue
    }

    if (excludePostId && post.id === excludePostId) {
      continue
    }

    if (!uniquePosts.has(post.id)) {
      uniquePosts.set(post.id, post)
    }
  }

  return Array.from(uniquePosts.values())
}

export function collectUniqueCountryPosts(data: CountryHomePageData): BlogPost[] {
  const uniquePosts = new Map<string, BlogPost>()

  const addPost = (post: BlogPost | null | undefined) => {
    if (!post?.id || uniquePosts.has(post.id)) {
      return
    }
    uniquePosts.set(post.id, post)
  }

  addPost(data.latestPost)

  for (const post of data.heroPosts) addPost(post)
  for (const post of data.trendingPosts) addPost(post)
  for (const post of data.editorsPicks) addPost(post)
  for (const post of data.recentNews) addPost(post)
  for (const category of data.categoriesWithPosts) addPost(category.latestPost)

  return Array.from(uniquePosts.values())
}
