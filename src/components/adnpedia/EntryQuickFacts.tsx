import { Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AdnpediaEntry } from '@/payload-types'
import { lexicalToPlainText } from '@/utils/lexical'

export interface EntryQuickFactsProps {
  entry: AdnpediaEntry
}

export function EntryQuickFacts({ entry }: Readonly<EntryQuickFactsProps>) {
  if (!entry.profileFacts || entry.profileFacts.length === 0) {
    return null
  }

  return (
    <section className="overflow-hidden rounded-[3px] border border-gray-200 bg-white shadow-[0_2px_10px_rgba(26,22,107,0.07)]">
      <header className="flex items-center gap-3 border-b border-gray-200 bg-[#f4f4f7] px-5 py-4">
        <span className="h-6 w-1.5 bg-[#fd5202]" />
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-[#fd5202]" />
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-[#1a166b]">
            Quick Facts
          </h2>
        </div>
      </header>
      <dl className="divide-y divide-gray-100 px-5">
        {entry.profileFacts.map((fact) => {
          if (!fact?.label) {
            return null
          }

          const factText = lexicalToPlainText(fact.value)

          if (!factText) {
            return null
          }

          return (
            <div key={fact.label} className="py-3.5">
              <dt className="mb-1.5 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-wider text-[#fd5202]">
                <span className="h-1 w-1 bg-[#fd5202]" />
                {fact.label}
              </dt>
              <dd className={cn('text-sm leading-relaxed text-[#1a166b]')}>{factText}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
