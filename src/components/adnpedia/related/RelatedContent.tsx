import Link from 'next/link'

import type { BlogPost, AdnpediaEntry } from '@/payload-types'

interface RelatedContentProps {
  blogPosts?: BlogPost[]
  entries?: AdnpediaEntry[]
}

export function RelatedContent({ blogPosts, entries }: Readonly<RelatedContentProps>) {
  if ((!blogPosts || blogPosts.length === 0) && (!entries || entries.length === 0)) {
    return null
  }

  return (
    <div className="space-y-8">
      {blogPosts && blogPosts.length > 0 && (
        <div>
          <header className="mb-4 flex items-center gap-3">
            <span className="h-6 w-1.5 bg-[#fd5202]" />
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#1a166b]">
              Related Articles
            </h2>
          </header>
          <ul className="space-y-3">
            {blogPosts.map((post) => (
              <li key={post.id} className="flex items-start gap-3 group">
                <svg
                  className="w-5 h-5 text-[#fd5202] flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <Link
                  href={`/news/${post.slug}`}
                  className="font-medium text-[#1a166b] transition-colors hover:text-[#fd5202] group-hover:underline"
                >
                  {post.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {entries && entries.length > 0 && (
        <div>
          <header className="mb-4 flex items-center gap-3">
            <span className="h-6 w-1.5 bg-[#fd5202]" />
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#1a166b]">
              Related Entries
            </h2>
          </header>
          <ul className="space-y-3">
            {entries.map((entry) => (
              <li key={entry.id} className="flex items-start gap-3 group">
                <svg
                  className="w-5 h-5 text-[#fd5202] flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <Link
                  href={`/ap/${entry.slug}`}
                  className="font-medium text-[#1a166b] transition-colors hover:text-[#fd5202] group-hover:underline"
                >
                  {entry.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
