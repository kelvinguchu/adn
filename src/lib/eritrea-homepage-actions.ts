'use server'

import {
  getCountryCategoryPosts,
  getCountryHomePageData,
  type CountryHomePageConfig,
  type CountryHomePageData,
} from '@/lib/country-homepage-actions'
import type { BlogCategory } from '@/payload-types'

export type EritreaHomePageData = CountryHomePageData

const ERITREA_KEYWORDS = [
  'eritrea',
  'eritrean',
  'asmara',
  'massawa',
  'keren',
  'assab',
  'tessenei',
  'barentu',
  'dekemhare',
  'gash-barka',
  'anseba',
  'debub',
  'northern red sea',
  'southern red sea',
  'sahel',
  'bidaya',
  'zoba',
  'isaias afwerki',
  'eritrea defense forces',
  'eritrea national service',
  'massawa port',
  'red sea',
  'dahlak archipelago',
  'meri',
  'tigrinya',
  'saho',
  'afar',
]

const ERITREA_CONFIG: CountryHomePageConfig = {
  keywords: ERITREA_KEYWORDS,
  countryName: 'Eritrea',
}

export async function getEritreaHomePageData(): Promise<EritreaHomePageData> {
  return getCountryHomePageData(ERITREA_CONFIG)
}

export async function getEritreaCategoryPosts(category: BlogCategory) {
  return getCountryCategoryPosts(ERITREA_CONFIG, category)
}
