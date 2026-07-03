'use client'

import React, { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { User, Mail, KeyRound } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export const RegisterForm: React.FC = () => {
  const router = useRouter()
  const { register } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [subscribeToNewsletter, setSubscribeToNewsletter] = useState(true)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsLoading(true)
    try {
      const normalizedEmail = email.trim().toLowerCase()
      const result = await register({
        name,
        email: normalizedEmail,
        password,
      })

      if (result.success) {
        if (subscribeToNewsletter) {
          try {
            const extractFirstName = (fullName: string): string => {
              const trimmedName = fullName.trim()

              if (!trimmedName) {
                return 'Subscriber'
              }

              const nameParts = trimmedName.split(/\s+/).filter((part) => part.length > 0)
              return nameParts.length > 0 ? nameParts[0] : trimmedName
            }

            await fetch('/api/newsletter/subscribe', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email: normalizedEmail,
                firstName: extractFirstName(name),
                source: 'registration',
              }),
            })
          } catch (newsletterError) {
            console.error('Newsletter subscription error during registration:', newsletterError)
          }
        }

        router.push(`/verify-email/pending?email=${encodeURIComponent(normalizedEmail)}`)
      } else {
        setError(result.error || 'Registration failed. Please try again.')
      }
    } catch (err) {
      console.error('Registration error:', err)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md w-full px-4 sm:px-0">
      <Card className="gap-0 overflow-hidden rounded-[3px] border-gray-200 p-0 shadow-[0_2px_10px_rgba(26,22,107,0.07)]">
        <CardHeader className="space-y-2 border-b-2 border-[#fd5202] bg-[#1a166b] px-6 pb-6 pt-6 text-center">
          <span className="flex items-center justify-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
            <span className="h-2 w-2 bg-[#fd5202]" />
            Join ADN TV News
          </span>
          <CardTitle className="font-serif text-3xl font-black tracking-tight text-white">
            Create Account
          </CardTitle>
          <CardDescription className="text-center text-white/60">
            Enter your details to create a new account
          </CardDescription>
        </CardHeader>
        <CardContent className="bg-white px-6 pb-8 pt-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-sm font-medium text-[#1a166b]">
                Full Name
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                  <User className="h-4 w-4" />
                </div>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  className="pl-10 bg-white border-gray-200 rounded-[3px] focus:border-[#fd5202] focus:ring-[#fd5202]/10 text-sm"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="email-address-register"
                className="text-sm font-medium text-[#1a166b]"
              >
                Email Address
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                  <Mail className="h-4 w-4" />
                </div>
                <Input
                  id="email-address-register"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="pl-10 bg-white border-gray-200 rounded-[3px] focus:border-[#fd5202] focus:ring-[#fd5202]/10 text-sm"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password-register" className="text-sm font-medium text-[#1a166b]">
                Password
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                  <KeyRound className="h-4 w-4" />
                </div>
                <Input
                  id="password-register"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  className="pl-10 bg-white border-gray-200 rounded-[3px] focus:border-[#fd5202] focus:ring-[#fd5202]/10 text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm-password" className="text-sm font-medium text-[#1a166b]">
                Confirm Password
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                  <KeyRound className="h-4 w-4" />
                </div>
                <Input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  className="pl-10 bg-white border-gray-200 rounded-[3px] focus:border-[#fd5202] focus:ring-[#fd5202]/10 text-sm"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center space-x-3 py-3">
              <Checkbox
                id="newsletter-subscribe"
                checked={subscribeToNewsletter}
                onCheckedChange={(checked) => setSubscribeToNewsletter(checked as boolean)}
                className="rounded-[2px] border-gray-300 data-[state=checked]:bg-[#fd5202] data-[state=checked]:border-[#fd5202]"
              />
              <Label
                htmlFor="newsletter-subscribe"
                className="text-sm text-gray-600 font-normal cursor-pointer leading-5"
              >
                Subscribe to our newsletter for the latest African news
              </Label>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-[3px] border-l-[3px] border-red-400">{error}</div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full rounded-[3px] bg-[#fd5202] hover:bg-[#c43d02] font-display text-sm font-bold uppercase tracking-wide transition-colors"
                disabled={isLoading}
              >
                {isLoading ? 'Creating account...' : 'Create account'}
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-[#fd5202] hover:text-[#c43d02]">
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
