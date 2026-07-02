import type { Metadata } from 'next'

import type { AdnpediaEntry } from '@/payload-types'
import siteConfig, { sharedMetadata } from '@/app/shared-metadata'
import { getMediaUrl, getMediaAlt } from '@/utils/media'
import { lexicalToPlainText } from '../utils/lexical'

const buildCanonicalUrl = (slug: string) => {
  return new URL(`/adnpedia/${slug}`, siteConfig.url).toString()
}

const buildImages = (entry: Pick<AdnpediaEntry, 'primaryImage'>) => {
  const imageUrl = getMediaUrl(entry.primaryImage)

  if (!imageUrl) {
    return [
      {
        url: `${siteConfig.url}/logo.png`,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ]
  }

  return [
    {
      url: imageUrl.startsWith('http') ? imageUrl : `${siteConfig.url}${imageUrl}`,
      width: 1200,
      height: 630,
      alt: getMediaAlt(entry.primaryImage, 'Profile image'),
    },
  ]
}

type MetadataInput = Pick<
  AdnpediaEntry,
  'slug' | 'name' | 'entryType' | 'primaryImage' | 'profileFacts' | 'publishedDate'
>

const buildDescription = (entry: MetadataInput) => {
  if (!entry.profileFacts || entry.profileFacts.length === 0) {
    return `${entry.name} profile on ADNpedia.`
  }

  const firstFact = entry.profileFacts[0]
  if (!firstFact?.value) {
    return `${entry.name} profile on ADNpedia.`
  }

  const factText = lexicalToPlainText(firstFact.value)

  if (!factText) {
    return `${entry.name} profile on ADNpedia.`
  }

  return `${entry.name} — ${factText}`
}

export const buildAdnpediaMetadata = (entry: MetadataInput): Metadata => {
  const canonical = buildCanonicalUrl(entry.slug)
  const description = buildDescription(entry)

  const baseMetadata: Metadata = {
    ...sharedMetadata,
    title: `${entry.name} | ADNpedia`,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      ...sharedMetadata.openGraph,
      title: `${entry.name} | ADNpedia`,
      description,
      url: canonical,
      type: entry.entryType === 'person' ? 'profile' : 'article',
      images: buildImages(entry),
    },
    twitter: {
      ...sharedMetadata.twitter,
      card: 'summary_large_image',
      title: `${entry.name} | ADNpedia`,
      description,
      images: buildImages(entry).map((img) => img.url),
    },
  }

  return baseMetadata
}

export const buildStructuredData = (entry: MetadataInput) => {
  const base = {
    '@context': 'https://schema.org',
    name: entry.name,
    description: buildDescription(entry),
    url: buildCanonicalUrl(entry.slug),
  }

  if (entry.entryType === 'person') {
    return {
      ...base,
      '@type': 'Person',
      image: getMediaUrl(entry.primaryImage) ?? undefined,
    }
  }

  return {
    ...base,
    '@type': 'Organization',
    logo: getMediaUrl(entry.primaryImage) ?? undefined,
  }
}
