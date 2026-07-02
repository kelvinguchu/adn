'use server'

import {
  getCountryCategoryPosts,
  getCountryHomePageData,
  type CountryHomePageConfig,
  type CountryHomePageData,
} from '@/lib/country-homepage-actions'
import type { BlogCategory } from '@/payload-types'

export type DjiboutiHomePageData = CountryHomePageData

const DJIBOUTI_KEYWORDS = [
  'djibouti',
  'djiboutian',
  'djibouti city',
  'ali sabieh',
  'tadjoura',
  'obock',
  'dikhil',
  'arta',
  'balbala',
  'yoboki',
  'holhol',
  'mouloud',
  'goda mountains',
  'mabla mountains',
  'bab-el-mandeb',
  'gulf of tadjoura',
  'lake assal',
  'lake abbe',
  'iskaïl omar guelleh',
  'hassan gouled aptidon',
  'abdoulkader kamil mohamed',
  'national assembly of djibouti',
  'port of djibouti',
  'doraleh',
  'doraleh container terminal',
  'djibouti telecom',
  'air djibouti',
  'ethio-djibouti railways',
  'afar',
  'issa',
  'somali',
  'gulf of aden',
  'red sea',
]

const DJIBOUTI_CONFIG: CountryHomePageConfig = {
  keywords: DJIBOUTI_KEYWORDS,
  countryName: 'Djibouti',
}

export async function getDjiboutiHomePageData(): Promise<DjiboutiHomePageData> {
  return getCountryHomePageData(DJIBOUTI_CONFIG)
}

export async function getDjiboutiCategoryPosts(category: BlogCategory) {
  return getCountryCategoryPosts(DJIBOUTI_CONFIG, category)
}
