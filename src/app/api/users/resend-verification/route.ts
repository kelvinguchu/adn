import { NextRequest, NextResponse } from 'next/server'
import { resendVerificationUser } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email } = body

    if (!email) {
      return NextResponse.json({ message: 'Email address is required.' }, { status: 400 })
    }
    const result = await resendVerificationUser(email, { context: 'api-route' })

    if (!result.success) {
      let status = 400
      if (result.code === 'rate_limit') {
        status = 429
      } else if (result.code === 'not_found') {
        status = 200
      }

      const message =
        result.error ||
        (result.code === 'not_found'
          ? 'If an account with this email exists, a verification email has been sent.'
          : 'Unable to resend the verification email.')

      return NextResponse.json({ message }, { status })
    }

    return NextResponse.json(
      { message: result.message || 'Verification email sent successfully.' },
      { status: 200 },
    )
  } catch (error: unknown) {
    console.error('Resend verification error:', error)

    return NextResponse.json(
      { message: 'An error occurred while sending the verification email. Please try again.' },
      { status: 500 },
    )
  }
}
