'use client'

import React, { useState, useRef } from 'react'
import { User as PayloadUser, Media } from '@/payload-types'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { toast } from 'sonner'
import { UploadCloud, Mail, Calendar } from 'lucide-react'
import { updateUserProfilePicture } from '@/lib/auth'

interface UserBioProps {
  user: PayloadUser
  onUpdate: (updatedUser: PayloadUser) => void
}

const getInitials = (name?: string | null, email?: string | null): string => {
  if (name) {
    const parts = name.split(' ')
    if (parts.length > 1) {
      return `${parts[0][0]}${parts.at(-1)?.[0] ?? ''}`.toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }
  if (email) {
    return email.substring(0, 2).toUpperCase()
  }
  return 'U'
}

export const UserBio: React.FC<UserBioProps> = ({ user, onUpdate }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isUploadingPicture, setIsUploadingPicture] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.[0]) {
      const file = event.target.files[0]
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handlePictureUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select an image file first.')
      return
    }
    setIsUploadingPicture(true)
    const formData = new FormData()
    formData.append('file', selectedFile)

    try {
      const mediaResponse = await fetch('/api/media', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!mediaResponse.ok) {
        const errorData = await mediaResponse.json()
        throw new Error(errorData.errors?.[0]?.message ?? 'Failed to upload image')
      }
      const newMedia = (await mediaResponse.json()).doc as Media

      const result = await updateUserProfilePicture(newMedia.id)

      if (!result.success) {
        await fetch(`/api/media/${newMedia.id}`, {
          method: 'DELETE',
          credentials: 'include',
        })
        throw new Error(result.error ?? 'Failed to update profile picture')
      }

      toast.success('Profile picture updated successfully!')
      onUpdate(result.user!)
      setSelectedFile(null)
      setPreviewUrl(null)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An unknown error occurred')
    } finally {
      setIsUploadingPicture(false)
    }
  }

  let currentProfilePicUrl: string | undefined = previewUrl ?? undefined
  if (
    !previewUrl &&
    user.profilePicture &&
    typeof user.profilePicture === 'object' &&
    user.profilePicture.url
  ) {
    currentProfilePicUrl = user.profilePicture.url
  }

  const joinDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Unknown'

  return (
    <div className="overflow-hidden rounded-[3px] border border-gray-200 bg-white">
      <div className="relative h-24 bg-[#1a166b] sm:h-28">
        <span
          aria-hidden
          className="pointer-events-none absolute right-4 top-3 select-none font-display text-3xl font-black uppercase tracking-tight text-white/[0.06]"
        >
          Account
        </span>
        <div className="absolute bottom-0 left-0 h-1 w-full bg-[#fd5202]" />
      </div>
      <div className="relative px-4 pb-5 sm:px-6 sm:pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="relative -mt-10 mb-2 sm:-mt-12 sm:mb-3">
            <Avatar className="h-20 w-20 border-4 border-white shadow-md sm:h-24 sm:w-24">
              <AvatarImage
                src={currentProfilePicUrl}
                alt={user.name ?? 'User profile picture'}
                className="object-cover"
              />
              <AvatarFallback className="bg-[#fd5202] text-xl font-bold text-white sm:text-2xl">
                {getInitials(user.name, user.email)}
              </AvatarFallback>
            </Avatar>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/png, image/jpeg, image/gif, image/webp"
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="truncate font-serif text-xl font-bold tracking-tight text-[#1a166b] sm:text-2xl">
              {user.name || user.email?.split('@')[0]}
            </h1>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-4">
              <div className="flex items-center text-xs text-gray-500 sm:text-sm">
                <Mail className="mr-1.5 h-3.5 w-3.5 flex-shrink-0 text-[#fd5202] sm:mr-2 sm:h-4 sm:w-4" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center text-xs text-gray-500 sm:text-sm">
                <Calendar className="mr-1.5 h-3.5 w-3.5 flex-shrink-0 text-[#fd5202] sm:mr-2 sm:h-4 sm:w-4" />
                <span className="truncate">Member since {joinDate}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:ml-auto sm:mt-0 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingPicture}
              className="w-full rounded-[3px] border-gray-200 text-xs hover:border-[#fd5202] hover:text-[#fd5202] sm:w-auto sm:text-sm"
            >
              <UploadCloud className="mr-1.5 h-3.5 w-3.5 sm:mr-2 sm:h-4 sm:w-4" />
              Change Photo
            </Button>
            {selectedFile && (
              <Button
                type="button"
                size="sm"
                onClick={handlePictureUpload}
                disabled={isUploadingPicture || !previewUrl}
                className="w-full rounded-[3px] bg-[#fd5202] text-xs hover:bg-[#c43d02] sm:w-auto sm:text-sm"
              >
                {isUploadingPicture ? 'Uploading...' : 'Upload'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
