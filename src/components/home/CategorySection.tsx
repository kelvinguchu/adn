import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { BlogCategory, BlogPost } from '@/payload-types'
import { getPostImageFromLayout } from '@/utils/postUtils'

interface CategorySectionProps {
  categoriesWithPosts: (BlogCategory & { latestPost?: BlogPost })[]
  countryPathPrefix?: string
}

const normalizePrefix = (prefix?: string) => {
  if (!prefix) {
    return ''
  }

  const trimmed = prefix.trim()
  if (!trimmed) {
    return ''
  }

  const withoutLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return withoutLeading.endsWith('/') ? withoutLeading.slice(0, -1) : withoutLeading
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  categoriesWithPosts,
  countryPathPrefix,
}) => {
  if (categoriesWithPosts.length === 0) {
    return (
      <p className="py-8 text-center font-display text-sm font-bold uppercase tracking-widest text-gray-400">
        No categories found.
      </p>
    )
  }

  const prefix = normalizePrefix(countryPathPrefix)
  const buildCategoryHref = (slug: string) => `${prefix}/categories/${slug}`

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:gap-5">
      {categoriesWithPosts.map((category) => {
        const imageUrl = category.latestPost ? getPostImageFromLayout(category.latestPost.layout) : null

        return (
          <Link
            key={category.id}
            href={buildCategoryHref(category.slug)}
            className="group relative block aspect-[4/3] overflow-hidden rounded-[3px]"
            aria-label={`Browse ${category.name}`}
          >
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="h-full w-full bg-[#1a166b]" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#12103f] via-[#12103f]/45 to-[#12103f]/5 transition-colors group-hover:from-[#12103f]/95" />

            <div className="absolute inset-x-0 bottom-0 p-4">
              <span className="mb-1 block h-1 w-8 bg-[#fd5202] transition-all duration-300 group-hover:w-14" />
              <h3 className="font-display text-xl font-extrabold uppercase leading-none tracking-tight text-white transition-colors group-hover:text-[#fd5202] sm:text-2xl">
                {category.name}
              </h3>
              {category.latestPost && (
                <p className="mt-2 line-clamp-1 font-serif text-xs text-white/70 sm:text-sm">
                  {category.latestPost.name}
                </p>
              )}
            </div>
          </Link>
        )
      })}
    </div>
  )
}
