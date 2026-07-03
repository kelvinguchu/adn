'use client'

import React, { useState, FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { User, KeyRound, Mail } from 'lucide-react'
import { toast } from 'sonner'

export const LoginForm: React.FC = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, isLoading, error, resendVerification } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isResending, setIsResending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const redirectTo = searchParams.get('redirect_to') ?? '/'
    const success = await login(email, password)

    if (success) {
      router.push(redirectTo)
    }
  }

  const handleResendVerification = async () => {
    if (!email) {
      toast.error('Please enter your email address first')
      return
    }

    setIsResending(true)
    try {
      const result = await resendVerification(email)

      if (result.success) {
        toast.success(result.message || 'Verification email sent successfully!')
      } else {
        toast.error(result.error || 'Failed to resend verification email')
      }
    } catch (err) {
      console.error('Resend verification error:', err)
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="mx-auto max-w-md w-full px-4 sm:px-0">
      <Card className="gap-0 overflow-hidden rounded-[3px] border-gray-200 p-0 shadow-[0_2px_10px_rgba(26,22,107,0.07)]">
        <CardHeader className="space-y-2 border-b-2 border-[#fd5202] bg-[#1a166b] px-6 pb-6 pt-6 text-center">
          <span className="flex items-center justify-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
            <span className="h-2 w-2 bg-[#fd5202]" />
            Member Access
          </span>
          <CardTitle className="font-serif text-3xl font-black tracking-tight text-white">
            Sign In
          </CardTitle>
          <CardDescription className="text-center text-white/60">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <CardContent className="bg-white px-6 pb-8 pt-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="email-address" className="text-sm font-medium text-[#1a166b]">
                Email Address
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                  <User className="h-4 w-4" />
                </div>
                <Input
                  id="email-address"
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium text-[#1a166b]">
                  Password
                </Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[#fd5202] hover:text-[#c43d02]"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                  <KeyRound className="h-4 w-4" />
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="pl-10 bg-white border-gray-200 rounded-[3px] focus:border-[#fd5202] focus:ring-[#fd5202]/10 text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-[3px] border-l-[3px] border-red-400">
                {error}
                {error.includes('verify your email') && (
                  <div className="mt-3 pt-3 border-t border-red-100">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-red-600">Didn&apos;t receive the email?</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleResendVerification}
                        disabled={isResending}
                        className="h-7 px-3 text-xs border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Mail className="h-3 w-3 mr-1" />
                        {isResending ? 'Sending...' : 'Resend email'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full rounded-[3px] bg-[#fd5202] hover:bg-[#c43d02] font-display text-sm font-bold uppercase tracking-wide transition-colors"
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="font-medium text-[#fd5202] hover:text-[#c43d02]">
                Create account
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
