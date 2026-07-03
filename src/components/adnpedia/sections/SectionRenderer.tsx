import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import type { AdnpediaEntry } from '@/payload-types'
import { resolveEntryAnchor } from '@/lib/adnpedia'
import { TimelineSection } from '@/components/adnpedia/timeline/TimelineSection'
import { ReferenceList } from '@/components/adnpedia/references/ReferenceList'
import { RichTextRenderer } from '@/components/news/blockrender/RichTextRenderer'

interface SectionRendererProps {
  entry: AdnpediaEntry
}

type Section = NonNullable<AdnpediaEntry['sections']>[number]
type TimelineEvent = {
  title?: string | null
  startDate?: string | null
  endDate?: string | null
  isOngoing?: boolean | null
  description?: NonNullable<AdnpediaEntry['sections']>[number]['content']
}

const hasTimelineEvents = (section: Section): section is Section & { events: TimelineEvent[] } => {
  return Array.isArray((section as { events?: unknown }).events)
}

const hasCustomReferences = (
  section: Section,
): section is Section & {
  displayMode: 'custom'
  customReferences: NonNullable<AdnpediaEntry['references']>
} => {
  return (
    (section as { displayMode?: unknown }).displayMode === 'custom' &&
    Array.isArray((section as { customReferences?: unknown }).customReferences)
  )
}

export function SectionRenderer({ entry }: Readonly<SectionRendererProps>) {
  if (!entry.sections?.length) {
    return null
  }

  return (
    <>
      {entry.sections.map((section) => {
        const anchor = resolveEntryAnchor(section.heading, section.id ?? 'section')

        return (
          <section key={section.id ?? section.heading} id={anchor} className="scroll-mt-48">
            <header className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-3">
              <span className="h-7 w-1.5 flex-shrink-0 bg-[#fd5202]" />
              <h2 className="font-serif text-2xl font-bold text-[#1a166b]">{section.heading}</h2>
            </header>
            <div className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-[#fd5202] prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 prose-code:text-[#fd5202] prose-code:bg-gray-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-blockquote:border-[#fd5202] prose-blockquote:bg-[#fd5202]/5 prose-img:rounded-lg prose-img:shadow-md">
              <RichTextRenderer content={section.content as SerializedEditorState} />
            </div>
            {hasTimelineEvents(section) ? <TimelineSection events={section.events} /> : null}
            {hasCustomReferences(section) ? (
              <ReferenceList references={section.customReferences} />
            ) : null}
          </section>
        )
      })}
    </>
  )
}
