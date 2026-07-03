import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { BiLogoYoutube, BiLogoTwitter, BiLogoFacebook, BiLogoTiktok } from 'react-icons/bi'
import { FooterCategories } from './FooterCategories'
import { FooterNewsletter } from './FooterNewsletter'

const socialLinks = [
  { href: 'https://youtube.com/@adntvnews?si=MeDNmWJDGkFWiF45', Icon: BiLogoYoutube, label: 'YouTube' },
  { href: 'https://x.com/adntvnews', Icon: BiLogoTwitter, label: 'X (Twitter)' },
  {
    href: 'https://www.facebook.com/share/1DLeMnVa2e/?mibextid=wwXIfr',
    Icon: BiLogoFacebook,
    label: 'Facebook',
  },
  {
    href: 'https://www.tiktok.com/@adntvnews?_t=ZS-8wXUI4l8QKX&_r=1',
    Icon: BiLogoTiktok,
    label: 'TikTok',
  },
]

const exploreLinks = [
  { href: '/', label: 'Home' },
  { href: '/news', label: 'Latest News' },
  { href: '/podcasts', label: 'Podcasts' },
  { href: '/videos', label: 'Videos' },
]

const companyLinks = [
  { href: '/about', label: 'About Us' },
  { href: 'mailto:Info@adntvnews.com?subject=Advertising Inquiry', label: 'Advertise' },
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
]

const FooterColumn: React.FC<{ title: string; links: { href: string; label: string }[] }> = ({
  title,
  links,
}) => (
  <div className="font-display">
    <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#fd5202]">{title}</h4>
    <ul className="space-y-2.5 text-sm">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="font-medium text-white/70 transition-colors hover:text-white"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
)

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-4 overflow-hidden bg-[#151257] font-display text-white">
      <div className="h-1 w-full bg-[#fd5202]" />

      {/* Newsletter CTA band */}
      <div className="border-b border-white/10">
        <div className="container mx-auto px-4 py-10 sm:py-12">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-14">
            <div>
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.25em] text-[#fd5202]">
                Newsletter
              </span>
              <h2 className="font-serif text-3xl font-black leading-[1.05] tracking-tight text-white sm:text-4xl">
                Never miss a headline.
              </h2>
              <p className="mt-3 max-w-md text-sm text-white/60">
                The day&apos;s essential stories from across the Horn of Africa, delivered to your
                inbox.
              </p>
            </div>
            <FooterNewsletter />
          </div>
        </div>
      </div>

      {/* Brand + link columns */}
      <div className="container mx-auto px-4 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Image
              src="/logo-light.png"
              alt="ADN TV News"
              width={190}
              height={36}
              className="mb-4 h-10 w-auto"
            />
            <p className="mb-6 text-sm font-medium uppercase tracking-[0.15em] text-[#fd5202]">
              Africa&apos;s Stories, Told Boldly
            </p>
            <div className="space-y-1.5 text-sm text-white/60">
              <p>Mogadishu, Somalia</p>
              <a href="tel:+252000000000" className="block transition-colors hover:text-white">
                +252 000 000 000
              </a>
              <a
                href="mailto:Info@adntvnews.com"
                className="block transition-colors hover:text-white"
              >
                Info@adntvnews.com
              </a>
            </div>
            <div className="mt-6 flex gap-2.5">
              {socialLinks.map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center bg-white/5 text-white/70 transition-colors hover:bg-[#fd5202] hover:text-white"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <FooterColumn title="Explore" links={exploreLinks} />
            <FooterCategories />
            <FooterColumn title="Company" links={companyLinks} />
          </div>
        </div>
      </div>

      {/* Oversized wordmark signature — SVG so it always spans the width, never clips */}
      <div className="relative" aria-hidden>
        <div className="container mx-auto px-4">
          <svg
            viewBox="0 0 1000 150"
            preserveAspectRatio="xMidYMid meet"
            className="block w-full select-none"
            role="presentation"
          >
            <text
              x="500"
              y="75"
              textAnchor="middle"
              dominantBaseline="central"
              textLength="1000"
              lengthAdjust="spacingAndGlyphs"
              fontSize="150"
              fill="rgba(255,255,255,0.05)"
              className="font-display"
              style={{ fontWeight: 900, letterSpacing: '-0.03em' }}
            >
              ADN TV NEWS
            </text>
          </svg>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto flex flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row">
          <p className="text-xs uppercase tracking-wide text-white/40">
            &copy; {currentYear} ADN TV News. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link
              href="/privacy-policy"
              className="text-xs uppercase tracking-wide text-white/50 transition-colors hover:text-[#fd5202]"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-xs uppercase tracking-wide text-white/50 transition-colors hover:text-[#fd5202]"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
