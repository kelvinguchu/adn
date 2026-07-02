import { AdnpediaCallout } from './callout.ts'
import { AdnpediaExternalLinks } from './externalLinks.ts'
import { AdnpediaGallery } from './gallery.ts'
import { AdnpediaMediaEmbed } from './mediaEmbed.ts'
import { AdnpediaReferenceList } from './referenceList.ts'
import { AdnpediaRichText } from './richText.ts'
import { AdnpediaQuote } from './quote.ts'
import { AdnpediaStatsTable } from './statsTable.ts'
import { AdnpediaTimeline } from './timeline.ts'

export const AdnpediaBlocks = [
  AdnpediaRichText,
  AdnpediaTimeline,
  AdnpediaCallout,
  AdnpediaQuote,
  AdnpediaGallery,
  AdnpediaMediaEmbed,
  AdnpediaReferenceList,
  AdnpediaExternalLinks,
  AdnpediaStatsTable,
]
