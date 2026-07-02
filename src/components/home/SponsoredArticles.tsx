'use client'

import React from 'react'
import { BlogPost } from '@/payload-types'
import { Megaphone, Phone, Mail } from 'lucide-react'
import { SponsoredArticleCard } from './SponsoredArticleCard'

interface SponsoredArticlesProps {
  posts: BlogPost[]
}

const SponsoredEmptyState: React.FC = () => {
  return (
    <div className="rounded-xl bg-gradient-to-br from-amber-50 via-white to-amber-50 border border-amber-100 p-8 sm:p-12 text-center">
      <div className="flex justify-center mb-4">
        <div className="rounded-full bg-amber-100 p-3">
          <Megaphone className="h-6 w-6 text-amber-600" />
        </div>
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-sm text-gray-500 mb-6">
        <span className="flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 text-amber-500" />
          +252000000000
        </span>
        <span className="flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5 text-amber-500" />
          Info@adntvnews.com
        </span>
      </div>
      <a
        href="mailto:Info@adntvnews.com?subject=Sponsored Article Inquiry"
        className="inline-flex items-center px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm transition-colors"
      >
        Contact Us for Sponsorship
      </a>
    </div>
  )
}

export const SponsoredArticles: React.FC<SponsoredArticlesProps> = ({ posts }) => {
  return (
    <div className="my-8 sm:my-12">
      <div className="flex items-center gap-2 mb-4 sm:mb-6">
        <Megaphone className="h-5 w-5 text-amber-500" strokeWidth={2.5} />
        <h2 className="font-sans text-xl sm:text-2xl font-bold text-gray-900">Sponsored Content</h2>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
          {posts.slice(0, 10).map((post) => (
            <SponsoredArticleCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <SponsoredEmptyState />
      )}
    </div>
  )
}
