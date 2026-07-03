'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

interface NewsletterResponse {
  message?: string
  error?: string
}

interface NewsletterSignupProps {
  className?: string
  title?: string
  description?: string
  showNameFields?: boolean
  source?: string
  onSuccess?: (data: NewsletterResponse) => void
}

export const NewsletterSignup: React.FC<NewsletterSignupProps> = ({
  className = '',
  title = 'Subscribe to our Newsletter',
  description = 'Get the latest updates and insights delivered directly to your inbox.',
  showNameFields = true,
  source = 'website',
  onSuccess,
}) => {
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info'
    text: string
  } | null>(null)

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
          lastName: lastName.trim(),
          source,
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

      let data: NewsletterResponse = {}

      const contentType = response.headers.get('content-type')
      const contentLength = response.headers.get('content-length')

      if (response.status === 204 || response.status === 205 || contentLength === '0') {
        data = { message: 'Successfully subscribed to newsletter!' }
      } else if (contentType && contentType.includes('application/json')) {
        try {
          data = await response.json()
        } catch (jsonError) {
          console.error('Failed to parse JSON response:', jsonError)
          data = { message: 'Successfully subscribed to newsletter!' }
        }
      } else {
        console.warn('Successful response is not JSON format')
        data = { message: 'Successfully subscribed to newsletter!' }
      }

      const isAlreadySubscribed = data.message?.includes('already subscribed')

      setMessage({
        type: isAlreadySubscribed ? 'info' : 'success',
        text: data.message || 'Successfully subscribed to newsletter!',
      })

      if (!isAlreadySubscribed) {
        setEmail('')
        setFirstName('')
        setLastName('')
      }

      if (onSuccess) {
        onSuccess(data)
      }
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

  return (
    <div className={`newsletter-signup ${className}`}>
      <div className="space-y-4">
        <div className="space-y-2 text-center">
          <span className="inline-flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
            <span className="h-2 w-2 bg-[#fd5202]" />
            Newsletter
          </span>
          <h3 className="font-serif text-2xl font-black tracking-tight text-[#1a166b]">{title}</h3>
          <p className="text-gray-600">{description}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {showNameFields && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  type="text"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={isLoading}
                  className="rounded-[3px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  type="text"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  disabled={isLoading}
                  className="rounded-[3px]"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
              className="rounded-[3px]"
            />
          </div>

          <Button
            type="submit"
            className="w-full rounded-[3px] bg-[#fd5202] font-display font-bold uppercase tracking-wide hover:bg-[#c43d02]"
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
        </form>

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
            ) : (
              <AlertCircle
                className={`h-4 w-4 ${message.type === 'error' ? 'text-red-600' : 'text-blue-600'}`}
              />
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

        <p className="text-xs text-muted-foreground text-center">
          By subscribing, you agree to receive marketing emails from us. You can unsubscribe at any
          time.
        </p>
      </div>
    </div>
  )
}

export default NewsletterSignup
