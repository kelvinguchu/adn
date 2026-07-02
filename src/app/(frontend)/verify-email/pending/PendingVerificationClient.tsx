'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { MailCheck, RefreshCw, ShieldAlert } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'

interface PendingVerificationClientProps {
  initialEmail?: string
}

export const PendingVerificationClient: React.FC<PendingVerificationClientProps> = ({
  initialEmail = '',
}) => {
  const { resendVerification } = useAuth()
  const [email, setEmail] = useState(initialEmail)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  )
  const [isResending, setIsResending] = useState(false)

  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email])

  const handleResend = async () => {
    if (!normalizedEmail) {
      setFeedback({ type: 'error', message: 'Please enter the email address used during signup.' })
      return
    }

    setIsResending(true)
    setFeedback(null)

    try {
      const result = await resendVerification(normalizedEmail)

      if (result.success) {
        setFeedback({
          type: 'success',
          message: result.message || 'Verification email sent. Please check your inbox and spam.',
        })
      } else {
        setFeedback({
          type: 'error',
          message: result.error || 'Failed to resend verification email. Please try again shortly.',
        })
      }
    } catch (error) {
      console.error('Resend verification error:', error)
      setFeedback({
        type: 'error',
        message: 'An unexpected error occurred. Please try again.',
      })
    } finally {
      setIsResending(false)
    }
  }

  return (
    <Card className="border-slate-200 shadow-sm max-w-lg w-full">
      <CardHeader className="space-y-3 text-center">
        <div className="flex justify-center">
          <MailCheck className="h-12 w-12 text-[#fd5202]" />
        </div>
        <CardTitle className="text-2xl font-semibold text-slate-900">Check your email</CardTitle>
        <CardDescription className="text-slate-600">
          We sent a verification link to{' '}
          <span className="font-medium text-slate-900">{normalizedEmail || 'your inbox'}</span>.
          Please verify your email to activate your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-md p-4 text-sm text-slate-600">
          <div className="flex items-start space-x-3">
            <ShieldAlert className="h-5 w-5 text-[#fd5202] mt-0.5" />
            <div className="space-y-2">
              <p className="font-medium text-slate-700">Before you continue:</p>
              <ul className="list-disc list-inside space-y-1 ml-1">
                <li>Open the verification email and click the link to activate your account.</li>
                <li>
                  Didn&apos;t see the email? Check your spam or promotions folders, then request a
                  new link below.
                </li>
                <li>The link expires after some time, so complete verification soon.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="resend-email" className="text-sm font-medium text-slate-700">
            Email address
          </Label>
          <Input
            id="resend-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            className="bg-white border-slate-200 focus:border-[#fd5202] focus:ring-[#fd5202]/10 text-sm"
          />
          <Button
            type="button"
            onClick={handleResend}
            disabled={isResending}
            className="mt-2 w-full bg-[#fd5202] hover:bg-[#d64402] text-sm"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {isResending ? 'Sending...' : 'Resend verification email'}
          </Button>

          {feedback && (
            <div
              className={`mt-3 rounded-md border px-3 py-2 text-sm ${
                feedback.type === 'success'
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {feedback.message}
            </div>
          )}
        </div>

        <div className="text-center text-sm text-slate-600 space-y-2">
          <p>Once verified, you can continue to sign in.</p>
          <Link
            href="/login"
            className="inline-flex items-center text-[#fd5202] hover:text-[#d64402]"
          >
            Go to login
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
