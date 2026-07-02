export default function MaintenancePage() {
  return (
    <div className="maintenance">
      <img src="/logo.png" alt="Dawan Africa" className="logo" />

      <div className="divider" />

      <h1 className="title">We Are Temporarily Unavailable</h1>

      <p className="body-text">
        Dawan Africa is currently experiencing technical difficulties. Our team is working to
        restore full service as quickly as possible.
      </p>

      <p className="sub-text">
        We apologise for any inconvenience this may cause. Please check back shortly.
      </p>

      <div className="contact">
        <p className="contact-label">For urgent communication</p>
        <div className="contact-links">
          <a href="mailto:info@dawan.africa" className="contact-link">
            info@dawan.africa
          </a>
          <span className="contact-dot">●</span>
          <a href="tel:+252628881171" className="contact-link">
            +252 628 881 171
          </a>
        </div>
      </div>
    </div>
  )
}
