import siteConfig from '@/app/shared-metadata'

interface ImageStructuredDataProps {
  image: {
    filename?: string | null
    alt?: string | null
    caption?: string | null
    width?: number | null
    height?: number | null
    createdAt?: string
    updatedAt?: string
  }
  pageUrl: string
  siteName?: string
}

export default function ImageStructuredData({
  image,
  pageUrl,
  siteName = 'Dawan Africa',
}: Readonly<ImageStructuredDataProps>) {
  if (!image.filename) {
    return null
  }

  const imageUrl = `${siteConfig.url}/api/media/file/${encodeURIComponent(image.filename)}`

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    contentUrl: imageUrl,
    url: pageUrl,
    name: image.alt || image.caption || image.filename || 'Image',
    description: image.caption || image.alt || `Image from ${siteName}`,
    creditText: image.caption || image.alt || siteName,
    width: image.width,
    height: image.height,
    datePublished: image.createdAt,
    dateModified: image.updatedAt,
    author: {
      '@type': 'Organization',
      name: siteName,
    },
    creator: {
      '@type': 'Organization',
      name: siteName,
    },
    publisher: {
      '@type': 'Organization',
      name: siteName,
      logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.url}/logo.png`,
      },
    },
    copyrightNotice: `© ${new Date().getFullYear()} ${siteName}`,
    license: 'https://creativecommons.org/licenses/by/4.0/',
    acquireLicensePage: `${siteConfig.url}/about`,
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  )
}
