'use client'

import React, { useState, useEffect } from 'react'
import { User as PayloadUser } from '@/payload-types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { BellIcon, LogOut } from 'lucide-react'
import { PushNotificationManager } from '@/components/notifications/PushNotificationManager'
import { Skeleton } from '@/components/ui/skeleton'

interface UserSettingsProps {
  user: PayloadUser
}

export const UserSettings: React.FC<UserSettingsProps> = ({ user }) => {
  const [isEmailSubscribed, setIsEmailSubscribed] = useState<boolean | null>(null)
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false)

  useEffect(() => {
    const checkSubscriptionStatus = async () => {
      if (!user.email) return
      try {
        const response = await fetch('/api/newsletter/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: user.email, source: 'settings-check' }),
        })

        if (!response.ok && response.status !== 409) {
          throw new Error('Could not check subscription status')
        }

        const data = await response.json()
        setIsEmailSubscribed(data.message?.includes('already subscribed'))
      } catch {
        setIsEmailSubscribed(false)
      }
    }

    checkSubscriptionStatus()
  }, [user.email])

  const handleLogout = async () => {
    try {
      await fetch('/api/users/logout', { method: 'POST' })
      globalThis.location.href = '/'
    } catch {
      toast.error('An error occurred during logout.')
    }
  }

  const handleEmailNotificationToggle = async (enabled: boolean) => {
    if (!user.email) {
      toast.error('User email not found.')
      return
    }

    setIsUpdatingEmail(true)
    const endpoint = enabled ? '/api/newsletter/subscribe' : '/api/newsletter/unsubscribe'

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update subscription')
      }

      setIsEmailSubscribed(enabled)
      toast.success(`Newsletter notifications ${enabled ? 'enabled' : 'disabled'}.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An unknown error occurred')
      setIsEmailSubscribed(!enabled)
    } finally {
      setIsUpdatingEmail(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <Card className="rounded-[3px] border-gray-200 shadow-none">
        <CardContent className="p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 sm:mb-5">
            <span className="h-5 w-1.5 bg-[#fd5202]" />
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
              Notification Settings
            </h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between space-x-2">
              <div className="flex items-center gap-2">
                <BellIcon className="h-4 w-4 flex-shrink-0 text-[#fd5202]" />
                <Label
                  htmlFor="email-notifications"
                  className="cursor-pointer text-xs font-medium text-[#1a166b] sm:text-sm"
                >
                  Email Newsletter
                </Label>
              </div>
              {isEmailSubscribed === null ? (
                <Skeleton className="h-6 w-11 rounded-full" />
              ) : (
                <Switch
                  id="email-notifications"
                  checked={isEmailSubscribed}
                  onCheckedChange={handleEmailNotificationToggle}
                  disabled={isUpdatingEmail}
                />
              )}
            </div>

            <div className="border-t border-gray-100 pt-4">
              <Label className="text-xs font-medium text-[#1a166b] sm:text-sm">
                Push Notifications
              </Label>
              <PushNotificationManager />
            </div>
            <div className="border-t border-gray-100 pt-4">
              <Button
                variant="outline"
                className="h-8 w-full rounded-[3px] border-red-200 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 sm:h-9 sm:text-sm"
                onClick={handleLogout}
              >
                <LogOut className="mr-1.5 h-3.5 w-3.5 sm:mr-2 sm:h-4 sm:w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
