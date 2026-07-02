'use client'

import React from 'react'
import { ExternalLink, FileText, Download } from 'lucide-react'
import { Media } from '../../../payload-types'

// ============================================
// TYPES & CONFIG
// ============================================

type SocialPlatform = 'twitter' | 'instagram' | 'tiktok' | 'facebook' | 'youtube' | 'unknown'
type SocialEmbedPlatform = Exclude<SocialPlatform, 'youtube' | 'unknown'>

interface WindowWithSocial {
  twttr?: {
    widgets?: { load: (el?: HTMLElement) => void }
    ready?: (fn: () => void) => void
  }
  instgrm?: { Embeds?: { process: () => void } }
  FB?: { XFBML?: { parse: () => void } }
}

const getWindow = (): WindowWithSocial => globalThis as unknown as WindowWithSocial

const escapeHtmlAttribute = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

const isSocialEmbedPlatform = (platform: SocialPlatform): platform is SocialEmbedPlatform =>
  platform !== 'youtube' && platform !== 'unknown'

const getYouTubeVideoId = (urlStr: string): string | null => {
  try {
    const urlObj = new URL(urlStr)
    const pathParts = urlObj.pathname.split('/').filter(Boolean)

    if (urlObj.hostname.includes('youtu.be')) {
      return pathParts[0] ?? null
    }

    const shortIndex = pathParts.indexOf('shorts')
    if (shortIndex >= 0) {
      return pathParts[shortIndex + 1] ?? null
    }

    const embedIndex = pathParts.indexOf('embed')
    if (embedIndex >= 0) {
      return pathParts[embedIndex + 1] ?? null
    }

    const liveIndex = pathParts.indexOf('live')
    if (liveIndex >= 0) {
      return pathParts[liveIndex + 1] ?? null
    }

    return urlObj.searchParams.get('v')
  } catch {
    return null
  }
}

const isYouTubeShort = (urlStr: string): boolean => {
  try {
    return new URL(urlStr).pathname.split('/').filter(Boolean).includes('shorts')
  } catch {
    return false
  }
}

const getTikTokVideoId = (url: string): string | null => {
  const tikTokVideoPattern = /\/video\/(\d+)/
  const match = tikTokVideoPattern.exec(url)

  return match?.[1] ?? null
}

const createSocialEmbedHtml = (platform: SocialEmbedPlatform, url: string): string | null => {
  const safeUrl = escapeHtmlAttribute(url)

  switch (platform) {
    case 'twitter':
      return `<blockquote class="twitter-tweet"><a href="${safeUrl}"></a></blockquote>`
    case 'instagram':
      return `<blockquote class="instagram-media" data-instgrm-permalink="${safeUrl}" data-instgrm-version="14"></blockquote>`
    case 'tiktok': {
      const videoId = getTikTokVideoId(url)
      const videoIdAttr = videoId ? ` data-video-id="${escapeHtmlAttribute(videoId)}"` : ''
      return `<blockquote class="tiktok-embed" cite="${safeUrl}"${videoIdAttr} style="max-width: 605px; min-width: 325px;"><section></section></blockquote>`
    }
    case 'facebook': {
      const lowerUrl = url.toLowerCase()
      const isVideo =
        lowerUrl.includes('/videos/') || lowerUrl.includes('/watch') || lowerUrl.includes('/reel/')

      if (isVideo) {
        return `<div class="fb-video" data-href="${safeUrl}" data-width="500" data-show-text="false"></div>`
      }

      return `<div class="fb-post" data-href="${safeUrl}" data-width="500" data-show-text="true"></div>`
    }
  }
}

// ============================================
// PLATFORM DETECTION
// ============================================

const detectPlatform = (content: string): SocialPlatform => {
  const lower = content.toLowerCase()

  // YouTube detection (URLs)
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube'

  // Twitter/X detection (HTML embeds or URLs)
  if (lower.includes('twitter-tweet') || lower.includes('twitter.com') || lower.includes('x.com'))
    return 'twitter'

  // Instagram detection
  if (lower.includes('instagram.com') || lower.includes('instagram-media')) return 'instagram'

  // TikTok detection
  if (lower.includes('tiktok.com') || lower.includes('tiktok-embed')) return 'tiktok'

  // Facebook detection
  if (lower.includes('facebook.com') || lower.includes('fb-post') || lower.includes('fb-video'))
    return 'facebook'

  return 'unknown'
}

// ============================================
// YOUTUBE EMBED COMPONENT
// ============================================

const YouTubeEmbed: React.FC<{ url: string; title?: string; caption?: string }> = ({
  url,
  title,
  caption,
}) => {
  const videoId = getYouTubeVideoId(url)
  const isShort = isYouTubeShort(url)
  if (!videoId) {
    return (
      <div className="my-8 p-4 bg-red-50 text-red-600 rounded-lg text-center">
        Invalid YouTube URL
      </div>
    )
  }

  return (
    <figure className="my-8">
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      <div
        className={`rounded-lg overflow-hidden shadow-lg ${isShort ? 'mx-auto max-w-[420px]' : ''}`}
      >
        <div className="relative w-full" style={{ paddingBottom: isShort ? '177.78%' : '56.25%' }}>
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            title={title || 'YouTube video'}
          />
        </div>
      </div>
      {caption && (
        <figcaption className="text-center text-gray-600 mt-3 text-sm">{caption}</figcaption>
      )}
    </figure>
  )
}

// ============================================
// SOCIAL EMBED COMPONENT (Twitter, Instagram, TikTok, Facebook)
// ============================================

const SCRIPT_CONFIG: Record<string, { src: string; init: (container: HTMLElement) => void }> = {
  twitter: {
    src: 'https://platform.twitter.com/widgets.js',
    init: (container) => {
      const win = getWindow()
      if (win.twttr?.widgets?.load) {
        win.twttr.widgets.load(container)
      } else if (win.twttr?.ready) {
        win.twttr.ready(() => win.twttr?.widgets?.load(container))
      }
    },
  },
  instagram: {
    src: 'https://www.instagram.com/embed.js',
    init: () => getWindow().instgrm?.Embeds?.process(),
  },
  tiktok: {
    src: 'https://www.tiktok.com/embed.js',
    init: () => {
      /* TikTok auto-initializes */
    },
  },
  facebook: {
    src: 'https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v18.0',
    init: () => getWindow().FB?.XFBML?.parse(),
  },
}

const SocialEmbed: React.FC<{
  html: string
  platform: Exclude<SocialPlatform, 'youtube' | 'unknown'>
  title?: string
  caption?: string
}> = ({ html, platform, title, caption }) => {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'error'>('loading')

  // Clean HTML - remove script tags
  const cleanHtml = React.useMemo(
    () => html.replaceAll(/<script[^>]*>[\s\S]*?<\/script>/gi, ''),
    [html],
  )

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Insert HTML
    container.innerHTML = cleanHtml

    const config = SCRIPT_CONFIG[platform]
    if (!config) {
      setStatus('ready')
      return
    }

    const initEmbed = () => {
      config.init(container)
      // Give widgets time to render
      setTimeout(() => setStatus('ready'), platform === 'twitter' ? 1500 : 500)
    }

    // Check if script already exists
    const scriptHost = new URL(config.src).hostname
    const existingScript = document.querySelector(`script[src*="${scriptHost}"]`)

    if (existingScript) {
      setTimeout(initEmbed, 100)
    } else {
      const script = document.createElement('script')
      script.src = config.src
      script.async = true
      script.onload = () => setTimeout(initEmbed, 300)
      script.onerror = () => setStatus('error')
      document.body.appendChild(script)
    }
  }, [cleanHtml, platform])

  return (
    <figure className="my-8">
      {title && <h3 className="text-lg font-semibold mb-4 text-center">{title}</h3>}
      <div className="flex justify-center">
        <div
          ref={containerRef}
          className="w-full max-w-[550px] [&_.twitter-tweet]:mx-auto [&_.instagram-media]:mx-auto [&_iframe]:mx-auto"
        />
      </div>
      {status === 'loading' && (
        <div className="text-center text-sm text-gray-500 mt-3">Loading {platform} content...</div>
      )}
      {status === 'error' && (
        <div className="text-center text-sm text-red-500 mt-3">Failed to load embed</div>
      )}
      {caption && (
        <figcaption className="text-center text-gray-600 mt-3 text-sm">{caption}</figcaption>
      )}
    </figure>
  )
}

// ============================================
// MAIN EMBED BLOCK COMPONENT
// ============================================

const EmbedBlock: React.FC<{
  content?: string
  title?: string
  caption?: string
}> = ({ content, title, caption }) => {
  if (!content?.trim()) {
    return (
      <div className="my-8 p-6 bg-slate-50 border border-slate-200 rounded-lg text-center">
        <p className="text-slate-600">Embed content not provided</p>
      </div>
    )
  }

  const trimmedContent = content.trim()
  const platform = detectPlatform(trimmedContent)
  const isHtml = trimmedContent.startsWith('<')

  // YouTube URL
  if (platform === 'youtube' && !isHtml) {
    return <YouTubeEmbed url={trimmedContent} title={title} caption={caption} />
  }

  // Social HTML embeds (Twitter, Instagram, TikTok, Facebook)
  if (isHtml && platform !== 'unknown' && platform !== 'youtube') {
    return <SocialEmbed html={trimmedContent} platform={platform} title={title} caption={caption} />
  }

  if (!isHtml && isSocialEmbedPlatform(platform)) {
    const html = createSocialEmbedHtml(platform, trimmedContent)

    if (html) {
      return <SocialEmbed html={html} platform={platform} title={title} caption={caption} />
    }
  }

  // Twitter/X URL (not HTML embed) - show link button
  if (platform === 'twitter' && !isHtml) {
    return (
      <figure className="my-8">
        {title && <h3 className="text-lg font-semibold mb-4 text-center">{title}</h3>}
        <div className="flex justify-center">
          <a
            href={trimmedContent}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-black hover:bg-gray-800 rounded-full transition-colors text-white font-medium"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span>View on X</span>
          </a>
        </div>
        {caption && (
          <figcaption className="text-center text-gray-600 mt-3 text-sm">{caption}</figcaption>
        )}
      </figure>
    )
  }

  // Fallback - show link
  return (
    <figure className="my-8">
      {title && <h3 className="text-lg font-semibold mb-4 text-center">{title}</h3>}
      <div className="flex justify-center">
        <a
          href={trimmedContent}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-gray-700 font-medium"
        >
          <ExternalLink className="h-5 w-5" />
          <span>View Content</span>
        </a>
      </div>
      {caption && (
        <figcaption className="text-center text-gray-600 mt-3 text-sm">{caption}</figcaption>
      )}
    </figure>
  )
}

// ============================================
// PDF BLOCK COMPONENT
// ============================================

const PDFBlock: React.FC<{
  pdf?: Media | string | null
  showDownloadButton?: boolean
  showPreview?: boolean
  previewHeight?: number
}> = ({ pdf, showDownloadButton = true, showPreview = true, previewHeight = 600 }) => {
  const [isMobile, setIsMobile] = React.useState(false)

  React.useEffect(() => {
    // Detect mobile devices
    const checkMobile = () => {
      const userAgent = navigator.userAgent
      const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i
      return mobileRegex.test(userAgent) || globalThis.window.innerWidth <= 768
    }

    setIsMobile(checkMobile())

    // Listen for resize to handle orientation changes
    const handleResize = () => setIsMobile(checkMobile())
    globalThis.window.addEventListener('resize', handleResize)
    return () => globalThis.window.removeEventListener('resize', handleResize)
  }, [])

  const pdfUrl = typeof pdf === 'string' ? pdf : pdf?.url
  const pdfObj = typeof pdf === 'string' ? null : pdf
  const fileName = pdfObj?.filename || 'Document'
  const caption = pdfObj?.caption
  const fileSize = pdfObj?.filesize ? `${Math.round(pdfObj.filesize / 1024)} KB` : null

  if (!pdfUrl) {
    return (
      <div className="my-8 p-6 bg-slate-50 border border-slate-200 rounded-lg text-center">
        <p className="text-slate-600">PDF document not available</p>
      </div>
    )
  }

  return (
    <div className="my-8 border border-slate-200 rounded-lg overflow-hidden shadow-md">
      {/* Header */}
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <FileText className="h-5 w-5 text-red-600 mr-2" />
            <div>
              <h3 className="font-medium text-slate-900">{fileName}</h3>
              {caption && <p className="text-sm text-slate-600 mt-1">{caption}</p>}
              {fileSize && <p className="text-xs text-slate-500 mt-0.5">{fileSize}</p>}
            </div>
          </div>

          <div className="flex gap-2">
            {/* View button - always available */}
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-2 border border-slate-300 shadow-sm text-sm leading-4 font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View
            </a>

            {/* Download button - only if explicitly allowed */}
            {showDownloadButton && (
              <a
                href={pdfUrl}
                download
                className="inline-flex items-center px-3 py-2 border border-slate-300 shadow-sm text-sm leading-4 font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </a>
            )}
          </div>
        </div>
      </div>

      {/* PDF Preview */}
      {showPreview && (
        <div className="bg-white">
          {isMobile ? (
            // Mobile-friendly PDF viewer
            <div className="p-8 text-center bg-slate-50">
              <div className="max-w-sm mx-auto">
                <div className="w-20 h-20 mx-auto mb-4 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-200">
                  <FileText className="h-10 w-10 text-red-600" />
                </div>
                <h4 className="text-lg font-semibold text-slate-900 mb-2">PDF Document</h4>
                <p className="text-sm text-slate-600 mb-6">
                  PDF previews aren&apos;t supported on mobile devices.
                  {fileSize && ` (File size: ${fileSize})`}
                </p>

                {/* Only show buttons if download is allowed */}
                {showDownloadButton && (
                  <div className="space-y-3">
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full px-4 py-3 bg-slate-700 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
                    >
                      <ExternalLink className="h-4 w-4 inline mr-2" />
                      Open in Browser
                    </a>
                    <a
                      href={pdfUrl}
                      download
                      className="block w-full px-4 py-3 bg-slate-600 text-white font-medium rounded-lg hover:bg-slate-700 transition-colors shadow-sm"
                    >
                      <Download className="h-4 w-4 inline mr-2" />
                      Download PDF
                    </a>
                  </div>
                )}

                {showDownloadButton && (
                  <p className="text-xs text-slate-500 mt-4">
                    Tip: Use &ldquo;Open in Browser&rdquo; to view in your device&apos;s PDF viewer
                  </p>
                )}

                {/* If download not allowed, show message */}
                {!showDownloadButton && (
                  <p className="text-sm text-slate-500 italic">This document is for viewing only</p>
                )}
              </div>
            </div>
          ) : (
            // Desktop iframe preview
            <div className="relative">
              <iframe
                src={`${pdfUrl}#toolbar=1&navpanes=1&scrollbar=1`}
                width="100%"
                height={previewHeight}
                className="border-0"
                title={fileName}
                loading="lazy"
              />
              {/* Fallback content shown if iframe fails - moved outside iframe */}
              <div className="hidden pdf-fallback absolute inset-0 p-8 text-center bg-white">
                <FileText className="h-12 w-12 mx-auto mb-4 text-slate-400" />
                <p className="text-slate-600 mb-4">Your browser does not support PDF previews.</p>

                {/* Only show fallback buttons if download is allowed */}
                {showDownloadButton && (
                  <div className="space-y-2">
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-4 py-2 bg-slate-700 text-white rounded-md hover:bg-slate-800 mr-2 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open PDF
                    </a>
                    <a
                      href={pdfUrl}
                      download
                      className="inline-flex items-center px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition-colors"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export { EmbedBlock, PDFBlock }
