import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dawan Africa - Temporarily Unavailable',
  description: 'Dawan Africa is currently experiencing technical difficulties.',
  robots: { index: false, follow: false },
}

const styles = `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 0;
    background-color: #0f172a;
    color: #fff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
  .maintenance {
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    text-align: center;
  }
  .logo {
    width: 180px;
    height: auto;
    object-fit: contain;
    margin-bottom: 2.5rem;
  }
  .divider {
    width: 48px;
    height: 2px;
    background-color: #2aaac6;
    margin-bottom: 1.75rem;
    border-radius: 1px;
  }
  .title {
    font-size: 1.375rem;
    font-weight: 600;
    color: #e2e8f0;
    letter-spacing: -0.01em;
    margin: 0 0 1.25rem;
  }
  .body-text {
    font-size: 0.95rem;
    line-height: 1.75;
    max-width: 460px;
    color: #94a3b8;
    margin: 0 auto 0.75rem;
  }
  .sub-text {
    font-size: 0.875rem;
    line-height: 1.7;
    max-width: 460px;
    color: #64748b;
    margin: 0 auto;
  }
  .contact {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid #1e293b;
    width: 100%;
    max-width: 460px;
  }
  .contact-label {
    font-size: 0.8rem;
    color: #475569;
    margin: 0;
    width: 100%;
  }
  .contact-links {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
    justify-content: center;
  }
  .contact-link {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    color: #2aaac6;
    text-decoration: none;
    font-size: 0.85rem;
    font-weight: 500;
    transition: opacity 0.15s;
  }
  .contact-link:hover {
    opacity: 0.8;
  }
  .contact-dot {
    color: #334155;
    font-size: 0.5rem;
  }
  @media (max-width: 480px) {
    .maintenance { padding: 1.25rem; }
    .logo { width: 150px; margin-bottom: 2rem; }
    .divider { margin-bottom: 1.5rem; }
    .title { font-size: 1.2rem; margin-bottom: 1rem; }
    .body-text { font-size: 0.9rem; }
    .sub-text { font-size: 0.825rem; }
    .contact { margin-top: 1.5rem; padding-top: 1.25rem; }
  }
`

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style dangerouslySetInnerHTML={{ __html: styles }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
