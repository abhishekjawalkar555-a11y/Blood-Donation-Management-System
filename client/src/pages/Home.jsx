import { Link } from 'react-router-dom';

function Home() {
  return (
    <main className="home-page">
      <header className="home-header">
        <p className="home-eyebrow">Give blood. Give hope.</p>
        <h1>Donate Blood, Save Lives</h1>
        <div className="home-buttons">
          <Link className="button button-primary" to="/register">
            Register as a Donor
          </Link>
          <Link className="button button-secondary" to="/login">
            Login
          </Link>
        </div>
        <p className="home-intro">
          Welcome to the Blood Donation Management System. We help connect
          people who are ready to donate with a community that needs them.
        </p>
      </header>

      <section className="home-section" aria-labelledby="why-donate-heading">
        <h2 id="why-donate-heading">Why donate blood?</h2>
        <p className="section-intro">
          Blood is needed every day for emergencies, surgeries, and ongoing
          treatment. Donating is a practical way to support patients and their
          families.
        </p>
        <div className="info-cards">
          <article className="info-card">
            <h3>Make a real difference</h3>
            <p>
              Your donation can help patients when they need blood for care and
              recovery.
            </p>
          </article>
          <article className="info-card">
            <h3>Support your community</h3>
            <p>
              Local donors help build a reliable supply for hospitals and
              patients nearby.
            </p>
          </article>
          <article className="info-card">
            <h3>Be ready to help</h3>
            <p>
              Register your details so you can stay connected with donation
              opportunities.
            </p>
          </article>
        </div>
      </section>

      <section className="home-section steps-section" aria-labelledby="steps-heading">
        <h2 id="steps-heading">Getting started is simple</h2>
        <ol className="steps-list">
          <li>
            <strong>Create an account</strong>
            <span>Register with your basic details.</span>
          </li>
          <li>
            <strong>Stay informed</strong>
            <span>Check your account for donation information.</span>
          </li>
          <li>
            <strong>Donate when you can</strong>
            <span>Follow guidance from qualified donation staff.</span>
          </li>
        </ol>
      </section>

      <footer className="home-footer">
        <div className="footer-content">
          <div className="footer-main">
            <div className="footer-brand">
              <span className="footer-mark" aria-hidden="true">
                +
              </span>
              <div>
                <p className="footer-brand-name">Blood Donation</p>
                <p className="footer-tagline">Give blood. Give hope.</p>
              </div>
            </div>
            <p className="footer-message">
              Every donation starts with one simple decision to help. Be there
              for someone when it matters most.
            </p>
            <Link className="footer-cta" to="/register">
              Become a donor <span aria-hidden="true">→</span>
            </Link>
          </div>

          <nav className="footer-links" aria-label="Footer navigation">
            <div className="footer-link-group">
              <h2>Explore</h2>
              <a href="#why-donate-heading">Why donate?</a>
              <a href="#steps-heading">How it works</a>
            </div>
            <div className="footer-link-group">
              <h2>Your account</h2>
              <Link to="/register">Register as a donor</Link>
              <Link to="/login">Log in</Link>
            </div>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Blood Donation Management System
          </span>
          <span>Small act. Lifesaving impact.</span>
        </div>
      </footer>
    </main>
  );
}

export default Home;
