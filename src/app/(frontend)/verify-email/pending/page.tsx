import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import { PendingVerificationClient } from './PendingVerificationClient'

export const metadata: Metadata = {
  title: 'Verify Your Email | Dawan Africa',
  description: 'Confirm your email address to activate your Dawan Africa account.',
  robots: 'noindex, nofollow',
}

interface PendingVerificationPageProps {
  searchParams: Promise<{ email?: string }>
}

async function PendingVerificationContent({ searchParams }: PendingVerificationPageProps) {
  const params = await searchParams
  const email = params.email ?? ''

  return <PendingVerificationClient initialEmail={email} />
}

export default function PendingVerificationPage(props: PendingVerificationPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-16 sm:py-24">
      <Suspense
        fallback={
          <div className="text-sm text-slate-500">Preparing verification instructions...</div>
        }
      >
        <PendingVerificationContent {...props} />
      </Suspense>
    </div>
  )
}
