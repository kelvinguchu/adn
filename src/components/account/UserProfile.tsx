'use client'

import React, { useState, useEffect } from 'react'
import { User as PayloadUser } from '@/payload-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { ShieldCheck } from 'lucide-react'
import { updateUserName } from '@/lib/auth'

interface UserProfileProps {
  user: PayloadUser
  onUpdate: (updatedUser: PayloadUser) => void
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, onUpdate }) => {
  const [name, setName] = useState(user.name ?? '')
  const [isSavingName, setIsSavingName] = useState(false)

  useEffect(() => {
    setName(user.name ?? '')
  }, [user])

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value)
  }

  const handleNameSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsSavingName(true)
    try {
      const result = await updateUserName(name)
      if (!result.success) {
        throw new Error(result.error ?? 'Failed to update name')
      }
      toast.success('Name updated successfully!')
      onUpdate(result.user!)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An unknown error occurred')
    } finally {
      setIsSavingName(false)
    }
  }

  const handleResendVerification = async () => {
    try {
      toast.info('Resend verification email functionality is not yet implemented.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not resend email.')
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
      <Card className="rounded-[3px] border-gray-200 shadow-none">
        <CardContent className="p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 sm:mb-5">
            <span className="h-5 w-1.5 bg-[#fd5202]" />
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
              Personal Information
            </h3>
          </div>
          <form onSubmit={handleNameSubmit} className="space-y-3 sm:space-y-4">
            <div className="space-y-1 sm:space-y-1.5">
              <Label htmlFor="name" className="text-sm font-medium text-[#1a166b]">
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={handleNameChange}
                placeholder="Enter your full name"
                disabled={isSavingName}
                className="rounded-[3px] border-gray-200 bg-white text-sm focus:border-[#fd5202] focus:ring-[#fd5202]/10"
              />
            </div>

            <div className="space-y-1 sm:space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium text-[#1a166b]">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={user.email || ''}
                disabled
                className="cursor-not-allowed rounded-[3px] bg-[#f4f4f7] text-sm text-gray-500"
              />
            </div>

            <div className="pt-1 sm:pt-2">
              <Button
                type="submit"
                disabled={isSavingName || name === (user.name ?? '')}
                className="w-full rounded-[3px] bg-[#fd5202] text-sm transition-colors hover:bg-[#c43d02] sm:w-auto"
              >
                {isSavingName ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-[3px] border-gray-200 shadow-none">
        <CardContent className="p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 sm:mb-5">
            <span className="h-5 w-1.5 bg-[#fd5202]" />
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
              Account Status
            </h3>
          </div>

          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-start space-x-2 sm:space-x-3">
              <div className="mt-0.5">
                <ShieldCheck
                  className={`h-4 w-4 sm:h-5 sm:w-5 ${user.isEmailVerified ? 'text-green-600' : 'text-amber-500'}`}
                />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="mr-0 text-sm font-medium text-[#1a166b]">Email Verification</h4>
                  {user.isEmailVerified ? (
                    <Badge
                      variant="default"
                      className="rounded-[3px] bg-green-100 text-xs text-green-800 hover:bg-green-100"
                    >
                      Verified
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="rounded-[3px] border-amber-200 bg-amber-50 text-xs text-amber-700 hover:bg-amber-50"
                    >
                      Pending
                    </Badge>
                  )}
                </div>

                {!user.isEmailVerified && (
                  <Button
                    variant="link"
                    className="mt-1 h-auto p-0 text-xs text-[#fd5202] hover:text-[#c43d02]"
                    onClick={handleResendVerification}
                  >
                    Resend verification email
                  </Button>
                )}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-3 sm:pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-medium text-[#1a166b]">Subscription Tier</h4>
                </div>
                <Badge
                  variant="outline"
                  className="rounded-[3px] border-gray-200 bg-[#f4f4f7] text-xs capitalize text-gray-600"
                >
                  {user.subscriptionTier || 'Free'}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
