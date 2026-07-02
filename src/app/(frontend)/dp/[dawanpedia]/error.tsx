'use client'

export default function DawanpediaError({ error }: Readonly<{ error: Error }>) {
  console.error('Dawanpedia page error:', error)
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-gray-900">Something went wrong</h1>
      <p className="mt-2 text-gray-600">
        We couldn’t load this Dawanpedia entry. Please try again later.
      </p>
    </div>
  )
}
