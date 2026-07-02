import type { FieldHook } from 'payload'
import slugify from 'slugify'

const toAnchor = (value: string): string => {
  return slugify(value, { lower: true, strict: true })
}

const ensureUniqueAnchor = (candidate: string, usedAnchors: Set<string>): string => {
  let base = candidate || `section-${usedAnchors.size + 1}`
  base = toAnchor(base)

  if (!usedAnchors.has(base)) {
    usedAnchors.add(base)
    return base
  }

  let suffix = 2
  let nextCandidate = `${base}-${suffix}`

  while (usedAnchors.has(nextCandidate)) {
    suffix += 1
    nextCandidate = `${base}-${suffix}`
  }

  usedAnchors.add(nextCandidate)
  return nextCandidate
}

const normaliseSubsections = (subsections: unknown, usedAnchors: Set<string>): unknown => {
  if (!Array.isArray(subsections)) {
    return subsections
  }

  return subsections.map((item) => {
    if (typeof item !== 'object' || item === null) {
      return item
    }

    const next = { ...item } as Record<string, unknown>

    if (typeof next.title === 'string') {
      const anchorSource =
        typeof next.anchorId === 'string' && next.anchorId.trim().length > 0
          ? next.anchorId
          : next.title

      next.anchorId = ensureUniqueAnchor(anchorSource, usedAnchors)
    }

    if (Array.isArray(next.subsections)) {
      next.subsections = normaliseSubsections(next.subsections, usedAnchors)
    }

    return next
  })
}

export const normaliseSections = (sections: unknown): unknown => {
  if (!Array.isArray(sections)) {
    return sections
  }

  const usedAnchors = new Set<string>()

  return sections.map((block) => {
    if (typeof block !== 'object' || block === null) {
      return block
    }

    const next = { ...block } as Record<string, unknown>

    if (typeof next.title === 'string') {
      const anchorSource =
        typeof next.anchorId === 'string' && next.anchorId.trim().length > 0
          ? next.anchorId
          : next.title

      next.anchorId = ensureUniqueAnchor(anchorSource, usedAnchors)
    }

    if (Array.isArray(next.subsections)) {
      next.subsections = normaliseSubsections(next.subsections, usedAnchors)
    }

    return next
  })
}

export const sectionsBeforeValidate: FieldHook = ({ value }) => {
  return normaliseSections(value)
}
