'use server'

import {
  getCountryCategoryPosts,
  getCountryHomePageData,
  type CountryHomePageConfig,
  type CountryHomePageData,
} from '@/lib/country-homepage-actions'
import type { BlogCategory } from '@/payload-types'

export type SomaliaHomePageData = CountryHomePageData

const SOMALIA_KEYWORDS = [
  'somalia',
  'somali',
  'mogadishu',
  'hargeisa',
  'garowe',
  'kismayo',
  'baidoa',
  'puntland',
  'jubaland',
  'galmudug',
  'hirshabelle',
  'banadir',
  'somaliland',
  'hiran',
  'galkayo',
  'bosaso',
  'barawe',
  'afgooye',
  'villa somalia',
  'somali shilling',
  'hassan sheikh mohamud',
  'hamza abdi barre',
  'african union transition mission',
  'atmis',
  'horn of africa',
  'jubba river',
  'shebelle river',
  'al shabaab',
]

const SOMALIA_CONFIG: CountryHomePageConfig = {
  keywords: SOMALIA_KEYWORDS,
  countryName: 'Somalia',
}

export async function getSomaliaHomePageData(): Promise<SomaliaHomePageData> {
  return getCountryHomePageData(SOMALIA_CONFIG)
}

export async function getSomaliaCategoryPosts(category: BlogCategory) {
  return getCountryCategoryPosts(SOMALIA_CONFIG, category)
}
