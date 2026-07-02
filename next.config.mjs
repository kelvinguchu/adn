import { withPayload } from '@payloadcms/next/withPayload'
import withPWA from 'next-pwa'

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '500mb',
      allowedOrigins: ['adntvnews.com', 'www.adntvnews.com'],
    },
  },

  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        stream: false,
        tls: false,
        net: false,
        dns: false,
        child_process: false,
        'google-gax': false,
        '@google-cloud/text-to-speech': false,
      }
    }
    return config
  },

  async headers() {
    const isDev = process.env.NODE_ENV === 'development'

    const scriptSrc = [
      "'self'",
      "'unsafe-inline'",
      isDev && "'unsafe-eval'",
      'https://www.googletagmanager.com',
      'https://www.google-analytics.com',
      // Social embed scripts
      'https://platform.twitter.com',
      'https://www.instagram.com',
      'https://www.tiktok.com',
      'https://connect.facebook.net',
      'https://www.youtube.com',
    ]
      .filter(Boolean)
      .join(' ')

    const adAssetHeaders = [
      '/podcast_ad/:path*',
      '/bananapay_ad/:path*',
      '/premier_ads/:path*',
      '/esarif/:path*',
    ].map((source) => ({
      source,
      headers: [
        {
          key: 'X-Robots-Tag',
          value: 'noindex, noimageindex, noarchive',
        },
      ],
    }))

    return [
      ...adAssetHeaders,
      // Cache-Control headers for static assets in public folder
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Cache API GET responses with stale-while-revalidate for better CDN caching
      {
        source: '/api/blog-posts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=300, stale-while-revalidate=600',
          },
          {
            key: 'CDN-Cache-Control',
            value: 'public, max-age=300, stale-while-revalidate=600',
          },
        ],
      },
      {
        source: '/api/podcasts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=300, stale-while-revalidate=600',
          },
          {
            key: 'CDN-Cache-Control',
            value: 'public, max-age=300, stale-while-revalidate=600',
          },
        ],
      },
      {
        source: '/api/videos/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=300, stale-while-revalidate=600',
          },
          {
            key: 'CDN-Cache-Control',
            value: 'public, max-age=300, stale-while-revalidate=600',
          },
        ],
      },
      // CORS headers for all API routes
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization, x-csrf-token',
          },
          {
            key: 'Access-Control-Allow-Credentials',
            value: 'true',
          },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'private, no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, no-transform',
          },
          {
            key: 'CDN-Cache-Control',
            value: 'no-store',
          },
          {
            key: 'Surrogate-Control',
            value: 'no-store',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '0',
          },
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
        ],
      },
      {
        source: '/:path((?!admin(?:/|$)).*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "frame-ancestors 'self'; " +
              "frame-src 'self' https://www.googletagmanager.com https://www.youtube.com https://youtube.com https://www.instagram.com https://www.tiktok.com https://www.facebook.com https://platform.twitter.com https://twitter.com https://x.com; " +
              "connect-src 'self' https://*.google-analytics.com https://www.googletagmanager.com https://api.open-meteo.com https://pro-api.coinmarketcap.com https://utfs.io https://*.utfs.io https://video.bunnycdn.com https://*.b-cdn.net https://platform.twitter.com https://syndication.twitter.com; " +
              `script-src ${scriptSrc} https://*.google-analytics.com https://www.googletagmanager.com; ` +
              `script-src-elem ${scriptSrc} https://*.google-analytics.com https://www.googletagmanager.com; ` +
              'img-src * data: blob:; ' +
              "media-src 'self' https://utfs.io https://*.utfs.io https://video.bunnycdn.com https://*.b-cdn.net data: blob:; " +
              "style-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.gstatic.com https://platform.twitter.com; ",
          },
        ],
      },
    ]
  },

  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 2678400,
  },
}

const withPWAConfig = withPWA({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  skipWaiting: true,
  register: true,
  importScripts: ['/worker.js'],
})

export default withPWAConfig(withPayload(nextConfig))
