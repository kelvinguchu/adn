import { formatDistanceToNow } from 'date-fns'

export const formatTimeAgo = (dateString: string): string => {
  if (!dateString) return ''

  try {
    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) {
      console.warn('Invalid dateString provided to formatTimeAgo:', dateString)
      return 'Invalid date'
    }

    const relative = formatDistanceToNow(date, { addSuffix: true })
    return relative.replaceAll(/\babout\s+/gi, '').trim()
  } catch (error) {
    console.error('Error in formatTimeAgo:', error)
    return 'Date unavailable'
  }
}
