import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="landing-page">
      <nav className="landing-nav" aria-label="Main navigation">
        <Link className="landing-brand" to="/">
          <span className="landing-brand-mark">J</span>
          <span>job<span>tracker</span></span>
        </Link>
        <div className="landing-nav-actions">
          <Link className="landing-login" to="/login">Sign in</Link>
          <Link className="landing-nav-button" to="/register">Get started <span aria-hidden="true">→</span></Link>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <p className="eyebrow">Your career, in motion</p>
          <h1>A smarter way to move <em>forward.</em></h1>
          <p className="landing-description">
            Organize your job search, stay on top of every opportunity, and land the role that feels right for you.
          </p>
          <div className="landing-actions">
            <Link className="landing-primary-button" to="/register">Start your journey <span aria-hidden="true">→</span></Link>
            <Link className="landing-secondary-button" to="/login">I already have an account</Link>
          </div>
        </div>

        <div className="landing-visual" aria-label="Job tracker dashboard preview">
          <div className="visual-orbit visual-orbit-one" />
          <div className="visual-orbit visual-orbit-two" />
          <div className="preview-window">
            <div className="preview-topbar"><span /><span /><span /><small>My applications</small></div>
            <div className="preview-content">
              <div className="preview-greeting"><span>Good morning, Alex</span><strong>Keep the momentum going.</strong></div>
              <div className="preview-stats"><div><strong>24</strong><span>Applications</span></div><div><strong>06</strong><span>Interviews</span></div><div><strong>03</strong><span>Offers</span></div></div>
              <div className="preview-list"><p>Recent applications <span>View all →</span></p><div><i className="company-logo logo-one">S</i><span><strong>Senior Product Designer</strong><small>Springboard · Applied today</small></span><b>Applied</b></div><div><i className="company-logo logo-two">N</i><span><strong>Product Designer</strong><small>Northstar · Interview Thursday</small></span><b className="interview">Interview</b></div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-benefits" aria-label="Job Tracker features">
        <div><span className="benefit-icon">01</span><strong>One clear view</strong><p>See every application and next step at a glance.</p></div>
        <div><span className="benefit-icon">02</span><strong>Stay in control</strong><p>Keep your search moving with simple tracking.</p></div>
        <div><span className="benefit-icon">03</span><strong>Build momentum</strong><p>Turn small actions into your next opportunity.</p></div>
      </section>
    </main>
  );
}
