export default function MaintenancePage() {
  return (
    <div className="maintenance">
      <img src="/logo.png" alt="ADN TV News" className="logo" />

      <div className="divider" />

      <h1 className="title">We Are Temporarily Unavailable</h1>

      <p className="body-text">
        ADN TV News is currently experiencing technical difficulties. Our team is working to
        restore full service as quickly as possible.
      </p>

      <p className="sub-text">
        We apologise for any inconvenience this may cause. Please check back shortly.
      </p>

      <div className="contact">
        <p className="contact-label">For urgent communication</p>
        <div className="contact-links">
          <a href="mailto:info@adntvnews.com" className="contact-link">
            info@adntvnews.com
          </a>
          <span className="contact-dot">●</span>
          <a href="tel:+252000000000" className="contact-link">
            +252 000 000 000
          </a>
        </div>
      </div>
    </div>
  )
}
