'use client'

import React from 'react'
import Link from 'next/link'
import { BiUser, BiUserPlus, BiLogOut } from 'react-icons/bi'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/contexts/AuthContext'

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

const UserAuth: React.FC = () => {
  const { user, isLoading: authLoading, logout: authLogout } = useAuth()

  if (authLoading) {
    return <Skeleton className="h-5 w-20" />
  }

  if (user) {
    return (
      <div className="flex items-center gap-1 font-display">
        <Link
          href="/account"
          className="flex items-center text-[11px] font-semibold uppercase tracking-wide text-white/85 transition-colors hover:text-white"
        >
          <div className="flex items-center">
            <Avatar className="mr-1.5 h-6 w-6 border border-white/20">
              <AvatarImage
                src={
                  user.profilePicture &&
                  typeof user.profilePicture === 'object' &&
                  user.profilePicture.url
                    ? user.profilePicture.url
                    : undefined
                }
                alt={user.name ?? 'User'}
              />
              <AvatarFallback className="bg-[#fd5202] text-[10px] font-bold text-white">
                {getInitials(user.name, user.email)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden max-w-[100px] truncate sm:inline">
              {user.name ?? user.email?.split('@')[0]}
            </span>
          </div>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={async () => {
            await authLogout()
          }}
          className="-mr-2 h-8 w-8 text-white/50 hover:bg-white/10 hover:text-[#fd5202]"
          aria-label="Logout"
        >
          <BiLogOut className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 font-display">
      <Link
        href="/login"
        className="flex items-center text-[11px] font-semibold uppercase tracking-wide text-white/85 transition-colors hover:text-white"
      >
        <BiUser size={15} className="mr-1" />
        <span className="hidden sm:inline">Login</span>
      </Link>
      <Link
        href="/register"
        className="hidden items-center rounded-[3px] bg-[#fd5202] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#c43d02] sm:flex"
      >
        <BiUserPlus size={15} className="mr-1" />
        <span>Register</span>
      </Link>
    </div>
  )
}

export default UserAuth
