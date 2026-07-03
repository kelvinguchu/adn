'use client'

import React, { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { LoginForm } from '@/components/auth/LoginForm'
import { useAuth } from '@/contexts/AuthContext'
import { CheckCircle2 } from 'lucide-react'

function LoginClientBoundary() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isLoading: authLoading } = useAuth()

  useEffect(() => {
    if (!authLoading && user) {
      const redirectTo = searchParams.get('redirect_to') ?? '/'
      router.replace(redirectTo)
    }
  }, [user, authLoading, router, searchParams])

  const registered = searchParams.get('registered')

  if (authLoading || (!authLoading && user)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f4f4f7]">
        <div className="animate-pulse text-gray-500 text-sm">Loading...</div>
      </div>
    )
  }

  return (
    <>
      {registered && (
        <div className="mx-auto mb-6 flex max-w-md items-center rounded-[3px] border-l-[3px] border-[#fd5202] bg-white p-4 shadow-[0_2px_10px_rgba(26,22,107,0.07)]">
          <CheckCircle2 className="mr-2 h-5 w-5 flex-shrink-0 text-[#fd5202]" />
          <p className="text-sm text-[#1a166b]">
            Registration successful! Verify your email before signing in.
          </p>
        </div>
      )}
      <LoginForm />
    </>
  )
}

export default function LoginPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f4f4f7] pb-12 pt-16 sm:pt-24">
      <Suspense
        fallback={
          <div className="flex items-center justify-center flex-grow">
            <div className="animate-pulse text-gray-500 text-sm">Loading page content...</div>
          </div>
        }
      >
        <LoginClientBoundary />
      </Suspense>
    </div>
  )
}
