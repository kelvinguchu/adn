'use server'

import {
  getCountryCategoryPosts,
  getCountryHomePageData,
  type CountryHomePageConfig,
  type CountryHomePageData,
} from '@/lib/country-homepage-actions'
import type { BlogCategory } from '@/payload-types'

export type EthiopiaHomePageData = CountryHomePageData

const ETHIOPIA_KEYWORDS = [
  'ethiopia',
  'ethiopian',
  'addis ababa',
  'bahir dar',
  'mekelle',
  'adama',
  'hawassa',
  'dire dawa',
  'gondar',
  'harar',
  'jimma',
  'arba minch',
  'oromia',
  'amhara',
  'tigray',
  'sidama',
  'afar',
  'somali region',
  'benishangul gumuz',
  'gambella',
  'abiy ahmed',
  'mekdes',
  'ethiopian airlines',
  'grand ethiopian renaissance dam',
  'gerd',
  'blue nile',
  'lake tana',
  'entoto',
  'laalibela',
  'axum',
  'lalibela',
  'injera',
  'amharic',
]

const ETHIOPIA_CONFIG: CountryHomePageConfig = {
  keywords: ETHIOPIA_KEYWORDS,
  countryName: 'Ethiopia',
}

export async function getEthiopiaHomePageData(): Promise<EthiopiaHomePageData> {
  return getCountryHomePageData(ETHIOPIA_CONFIG)
}

export async function getEthiopiaCategoryPosts(category: BlogCategory) {
  return getCountryCategoryPosts(ETHIOPIA_CONFIG, category)
}
