'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Mail, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

export function FooterNewsletter() {
  const [email, setEmail] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [subscriptionMessage, setSubscriptionMessage] = useState<{
    type: 'success' | 'error' | 'info'
    text: string
  } | null>(null)

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubscribing(true)
    setSubscriptionMessage(null)

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          source: 'footer',
        }),
      })

      if (!response.ok) {
        const contentType = response.headers.get('content-type')
        let errorMessage = 'Failed to subscribe. Please try again.'

        if (contentType && contentType.includes('application/json')) {
          try {
            const errorData = await response.json()
            errorMessage = errorData.error || errorData.message || errorMessage
          } catch {
          }
        }

        setSubscriptionMessage({
          type: 'error',
          text: errorMessage,
        })
        return
      }

      const contentType = response.headers.get('content-type')

      if (!contentType || !contentType.includes('application/json')) {
        setSubscriptionMessage({
          type: 'success',
          text: 'Successfully subscribed to our newsletter!',
        })
        setEmail('')
        return
      }

      const data = await response.json()

      const isAlreadySubscribed = data.message?.includes('already subscribed')

      setSubscriptionMessage({
        type: isAlreadySubscribed ? 'info' : 'success',
        text: isAlreadySubscribed ? data.message : 'Successfully subscribed to our newsletter!',
      })

      if (!isAlreadySubscribed) {
        setEmail('')
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error)
      setSubscriptionMessage({
        type: 'error',
        text: 'An unexpected error occurred. Please try again later.',
      })
    } finally {
      setIsSubscribing(false)
    }
  }

  return (
    <div className="w-full font-display">
      <form onSubmit={handleNewsletterSubmit}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubscribing}
              className="h-12 rounded-none border-white/15 bg-white/5 pl-11 text-white placeholder:text-white/40 focus:border-[#fd5202] focus:ring-[#fd5202]/20"
            />
            <Mail className="absolute left-4 top-4 h-4 w-4 text-white/40" />
          </div>
          <Button
            type="submit"
            disabled={isSubscribing || !email.trim()}
            className="h-12 rounded-none border-0 bg-[#fd5202] px-8 text-sm font-bold uppercase tracking-wide text-white hover:bg-[#c43d02]"
          >
            {isSubscribing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Subscribing…
              </>
            ) : (
              'Subscribe'
            )}
          </Button>
        </div>

        {subscriptionMessage && (
          <Alert
            className={`mt-4 rounded-none ${
              subscriptionMessage.type === 'success'
                ? 'border-green-500/20 bg-green-500/10 text-green-400'
                : subscriptionMessage.type === 'error'
                  ? 'border-red-500/20 bg-red-500/10 text-red-400'
                  : 'border-blue-500/20 bg-blue-500/10 text-blue-400'
            }`}
          >
            {subscriptionMessage.type === 'success' ? (
              <CheckCircle className="h-4 w-4 text-green-400" />
            ) : (
              <AlertCircle
                className={`h-4 w-4 ${subscriptionMessage.type === 'error' ? 'text-red-400' : 'text-blue-400'}`}
              />
            )}
            <AlertDescription
              className={
                subscriptionMessage.type === 'success'
                  ? 'text-green-400'
                  : subscriptionMessage.type === 'error'
                    ? 'text-red-400'
                    : 'text-blue-400'
              }
            >
              {subscriptionMessage.text}
            </AlertDescription>
          </Alert>
        )}
      </form>

      <p className="mt-3 text-xs text-white/40">
        Join our community of informed readers. Unsubscribe anytime.
      </p>
    </div>
  )
}
