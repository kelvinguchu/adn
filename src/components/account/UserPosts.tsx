'use client'

import React from 'react'
import Link from 'next/link'
import { User as PayloadUser, BlogPost } from '@/payload-types'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { BookmarkIcon, ThumbsUp } from 'lucide-react'

interface UserPostsProps {
  user: PayloadUser
}

const isPopulatedPost = (post: string | BlogPost): post is BlogPost => {
  return typeof post === 'object' && post !== null && 'id' in post
}

export const UserPosts: React.FC<UserPostsProps> = ({ user }) => {
  const favoritedPosts = (user.favoritedPosts || []).filter(isPopulatedPost)
  const likedPosts = (user.likedPosts || []).filter(isPopulatedPost)

  return (
    <div className="space-y-4 sm:space-y-6">
      <Tabs defaultValue="favorites" className="w-full">
        <TabsList className="mb-3 inline-flex h-9 w-full gap-1 overflow-x-auto rounded-[3px] border border-gray-200 bg-white p-1 sm:mb-4 sm:h-10 sm:w-auto">
          <TabsTrigger
            value="favorites"
            className="h-7 flex-nowrap rounded-[2px] px-2 font-display text-xs font-bold uppercase tracking-wide text-gray-500 data-[state=active]:bg-[#1a166b] data-[state=active]:text-white data-[state=active]:shadow-none sm:h-8 sm:px-3"
          >
            <BookmarkIcon className="mr-1 h-3.5 w-3.5 flex-shrink-0 sm:mr-2 sm:h-4 sm:w-4" />
            <span className="whitespace-nowrap text-xs sm:text-sm">
              Favorites ({favoritedPosts.length})
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="liked"
            className="h-7 flex-nowrap rounded-[2px] px-2 font-display text-xs font-bold uppercase tracking-wide text-gray-500 data-[state=active]:bg-[#1a166b] data-[state=active]:text-white data-[state=active]:shadow-none sm:h-8 sm:px-3"
          >
            <ThumbsUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="whitespace-nowrap text-xs sm:text-sm">
              Liked Posts ({likedPosts.length})
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="favorites" className="mt-0">
          {favoritedPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {favoritedPosts.map((post) => (
                <PostCard key={post.id} post={post} type="favorite" />
              ))}
            </div>
          ) : (
            <EmptyState type="favorites" message="You haven't favorited any posts yet." />
          )}
        </TabsContent>

        <TabsContent value="liked" className="mt-0">
          {likedPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {likedPosts.map((post) => (
                <PostCard key={post.id} post={post} type="liked" />
              ))}
            </div>
          ) : (
            <EmptyState type="likes" message="You haven't liked any posts yet." />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

interface PostCardProps {
  post: BlogPost
  type: 'favorite' | 'liked'
}

const PostCard: React.FC<PostCardProps> = ({ post, type }) => {
  const formattedDate = post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'No date'

  return (
    <Card className="group rounded-[3px] border-l-[3px] border-l-[#fd5202] border-gray-200 shadow-none transition-shadow hover:shadow-[0_2px_10px_rgba(26,22,107,0.07)]">
      <CardContent className="p-3 sm:p-4">
        <Link href={`/news/${post.slug}`} className="block">
          <div className="flex items-start">
            {type === 'favorite' ? (
              <BookmarkIcon className="mr-2 mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#fd5202] sm:mr-3 sm:mt-1 sm:h-4 sm:w-4" />
            ) : (
              <ThumbsUp className="mr-2 mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#1a166b] sm:mr-3 sm:mt-1 sm:h-4 sm:w-4" />
            )}
            <div>
              <h3 className="font-serif text-sm font-bold leading-tight text-[#1a166b] transition-colors group-hover:text-[#fd5202] sm:text-base">
                {post.name}
              </h3>
              <p className="mt-0.5 text-xs text-gray-500 sm:mt-1">{formattedDate}</p>
            </div>
          </div>
        </Link>
      </CardContent>
    </Card>
  )
}

interface EmptyStateProps {
  type: 'favorites' | 'likes'
  message: string
}

const EmptyState: React.FC<EmptyStateProps> = ({ type, message }) => {
  return (
    <div className="rounded-[3px] border border-gray-200 bg-white p-6 text-center sm:p-8">
      {type === 'favorites' ? (
        <BookmarkIcon className="mx-auto mb-2 h-6 w-6 text-gray-300 sm:mb-3 sm:h-8 sm:w-8" />
      ) : (
        <ThumbsUp className="mx-auto mb-2 h-6 w-6 text-gray-300 sm:mb-3 sm:h-8 sm:w-8" />
      )}
      <p className="text-sm text-gray-500">{message}</p>
      <div className="mt-3 sm:mt-4">
        <Link
          href="/news"
          className="font-display text-xs font-bold uppercase tracking-wide text-[#fd5202] hover:text-[#c43d02]"
        >
          Browse articles to {type === 'favorites' ? 'favorite' : 'like'}
        </Link>
      </div>
    </div>
  )
}
