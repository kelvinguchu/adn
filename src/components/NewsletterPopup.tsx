'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Mail, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

interface NewsletterPopupProps {
  delay?: number
}

export const NewsletterPopup: React.FC<NewsletterPopupProps> = ({ delay = 5000 }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info'
    text: string
  } | null>(null)

  useEffect(() => {
    let hasSeenPopup = false

    try {
      hasSeenPopup = localStorage.getItem('newsletter-popup-seen') === 'true'
    } catch (error) {
      console.warn('localStorage access failed:', error)
      hasSeenPopup = false
    }

    if (!hasSeenPopup) {
      const timer = setTimeout(() => {
        setIsOpen(true)
      }, delay)

      return () => clearTimeout(timer)
    }
  }, [delay])

  const handleClose = () => {
    setIsOpen(false)

    try {
      localStorage.setItem('newsletter-popup-seen', 'true')
    } catch (error) {
      console.warn('localStorage write failed:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          firstName: firstName.trim(),
          source: 'popup',
        }),
      })

      if (!response.ok) {
        let errorMessage = 'Failed to subscribe. Please try again.'

        try {
          const contentType = response.headers.get('content-type')
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json()
            errorMessage = errorData.error || errorMessage
          } else {
            errorMessage = response.statusText || errorMessage
          }
        } catch {
          console.warn('Failed to parse error response as JSON')
        }

        setMessage({
          type: 'error',
          text: errorMessage,
        })
        return
      }

      let data: { message?: string; error?: string } = {}

      const contentType = response.headers.get('content-type')
      const contentLength = response.headers.get('content-length')

      if (response.status === 204 || response.status === 205 || contentLength === '0') {
        data = { message: 'Successfully subscribed!' }
      } else if (contentType && contentType.includes('application/json')) {
        try {
          data = await response.json()
        } catch (jsonError) {
          console.error('Failed to parse JSON response:', jsonError)
          data = { message: 'Successfully subscribed!' }
        }
      } else {
        console.warn('Successful response is not JSON format')
        data = { message: 'Successfully subscribed!' }
      }

      const isAlreadySubscribed = data.message?.includes('already subscribed')

      setMessage({
        type: isAlreadySubscribed ? 'info' : 'success',
        text: isAlreadySubscribed
          ? data.message || 'You are already subscribed!'
          : data.message || 'Successfully subscribed! Welcome to our community.',
      })

      if (!isAlreadySubscribed) {
        setEmail('')
        setFirstName('')
      }

      setTimeout(() => {
        handleClose()
      }, 2000)
    } catch (error) {
      console.error('Newsletter subscription error:', error)
      setMessage({
        type: 'error',
        text: 'An unexpected error occurred. Please try again later.',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      handleClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md z-1000 md:max-w-lg border-0 p-0 overflow-hidden w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] sm:w-auto">
        <div className="relative overflow-hidden border-b-2 border-[#fd5202] bg-[#1a166b] p-6 text-white sm:p-8">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-3 -top-4 select-none font-display text-[7rem] font-black leading-none tracking-tighter text-white/[0.05]"
          >
            ADN
          </span>
          <div className="relative z-10 pr-8 text-center">
            <span className="mb-3 inline-flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
              <span className="h-2 w-2 bg-[#fd5202]" />
              Newsletter
            </span>
            <div className="mb-1">
              <Image
                src="/logo-light.png"
                alt="ADN TV News"
                width={140}
                height={42}
                className="mx-auto h-8 w-auto"
                priority
              />
            </div>
            <DialogHeader>
              <DialogTitle className="hidden font-serif text-2xl font-black leading-tight text-white sm:text-3xl">
                Never Miss a Story
              </DialogTitle>
              <DialogDescription className="mt-2 hidden text-base text-white/60">
                Subscribe to our newsletter for exclusive updates, in-depth articles, and the latest
                news, delivered straight to your inbox.
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        <div className="p-6 sm:p-8 bg-white">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="popup-firstName" className="text-sm font-medium text-[#1a166b]">
                First Name
              </Label>
              <Input
                id="popup-firstName"
                type="text"
                placeholder="Your first name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={isLoading}
                className="h-11 rounded-[3px] border-gray-200 focus:border-[#fd5202] focus:ring-[#fd5202]/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="popup-email" className="text-sm font-medium text-[#1a166b]">
                Email Address *
              </Label>
              <div className="relative">
                <Input
                  id="popup-email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  className="h-11 rounded-[3px] border-gray-200 pl-11 focus:border-[#fd5202] focus:ring-[#fd5202]/20"
                />
                <Mail className="absolute left-3 top-3.5 h-4 w-4 text-[#fd5202]" />
              </div>
            </div>

            {message && (
              <Alert
                className={`rounded-[3px] ${
                  message.type === 'success'
                    ? 'border-green-200 bg-green-50'
                    : message.type === 'error'
                      ? 'border-red-200 bg-red-50'
                      : 'border-blue-200 bg-blue-50'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : message.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                )}
                <AlertDescription
                  className={`${
                    message.type === 'success'
                      ? 'text-green-800'
                      : message.type === 'error'
                        ? 'text-red-800'
                        : 'text-blue-800'
                  }`}
                >
                  {message.text}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col pt-3">
              <Button
                type="submit"
                className="h-11 w-full rounded-[3px] bg-[#fd5202] font-display font-bold uppercase tracking-wide text-white hover:bg-[#c43d02]"
                disabled={isLoading || !email.trim()}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Subscribing...
                  </>
                ) : (
                  'Subscribe to Newsletter'
                )}
              </Button>
            </div>

            <p className="text-center text-xs leading-relaxed text-gray-500">
              Join thousands of readers staying informed. You can unsubscribe at any time.
            </p>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default NewsletterPopup
