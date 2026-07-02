import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { UserCircle, Megaphone } from 'lucide-react'
import { AudioTrigger } from '@/components/audio/AudioTrigger'
import type { AudioTrack } from '@/contexts/AudioPlayerContext'
import { BlogPost } from '@/payload-types'
import { getPostAuthorName, getPostAuthorRole, getReporterUrl } from '@/utils/postUtils'
import { normalizeExternalUrl } from '@/utils/externalUrl'

const getAuthorProfilePictureUrl = (post: BlogPost): string | null => {
  const { author } = post

  if (!author || typeof author !== 'object') {
    return null
  }

  const profilePicture = (author as { profilePicture?: { url?: string | null } | null })
    .profilePicture

  if (profilePicture && typeof profilePicture === 'object' && 'url' in profilePicture) {
    const { url } = profilePicture as { url?: string | null }
    return url ?? null
  }

  return null
}

interface ArticleMetaProps {
  post: BlogPost
}

export const ArticleMeta: React.FC<ArticleMetaProps> = ({ post }) => {
  const isSponsored = (post as { isSponsored?: boolean }).isSponsored
  const sponsorName = (post as { sponsorName?: string }).sponsorName
  const sponsorUrl = normalizeExternalUrl((post as { sponsorUrl?: string }).sponsorUrl)

  if (isSponsored && sponsorName) {
    return (
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex-shrink-0">
          <div className="rounded-full bg-amber-100 p-1.5">
            <Megaphone className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <span className="font-medium text-gray-900 text-sm sm:text-base leading-relaxed break-words">
            Sponsored by{' '}
            {sponsorUrl ? (
              <a
                href={sponsorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-600 hover:text-amber-700 transition-colors underline decoration-1 underline-offset-2"
              >
                {sponsorName}
              </a>
            ) : (
              <span className="text-amber-600">{sponsorName}</span>
            )}
          </span>
        </div>
      </div>
    )
  }

  const audioTrack: AudioTrack | undefined = post.audioUrl
    ? {
        id: post.id,
        title: post.name,
        src: post.audioUrl,
        articleSlug: post.slug,
      }
    : undefined

  const profilePictureUrl = getAuthorProfilePictureUrl(post)

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
      {audioTrack ? (
        <div className="flex-shrink-0 order-2 sm:order-1">
          <AudioTrigger
            track={audioTrack}
            variant="button"
            size="sm"
            className="flex-shrink-0 text-xs cursor-pointer px-2 py-1 sm:text-sm sm:px-3 sm:py-2"
          >
            Listen
          </AudioTrigger>
        </div>
      ) : null}

      <div className="flex items-start gap-2 sm:gap-3 flex-1 order-1 sm:order-2">
        <div className="flex-shrink-0">
          {profilePictureUrl ? (
            <div className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden">
              <Image
                src={profilePictureUrl}
                alt={`${getPostAuthorName(post)} profile picture`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 24px, 28px"
              />
            </div>
          ) : (
            <UserCircle className="h-6 w-6 sm:h-7 sm:w-7 text-[#fd5202]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <span className="font-medium text-gray-900 text-sm sm:text-base leading-relaxed break-words">
            By{' '}
            <Link
              href={getReporterUrl(post)}
              className="text-[#fd5202] hover:text-[#d64402] transition-colors underline decoration-1 underline-offset-2"
            >
              {getPostAuthorName(post)}
            </Link>{' '}
            - {getPostAuthorRole(post)}
          </span>
        </div>
      </div>
    </div>
  )
}

export default ArticleMeta
