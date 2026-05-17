import './App.css'
import ImageConverter from './features/image-converter/ImageConverter'
import MergePdf from './features/merge-pdf/MergePdf'
import ThemeToggle from './components/ThemeToggle'

function App() {
  return (
    <main className="container animate-fade-in">
      <nav className="navbar glass">
        <div className="logo-container">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="brand-logo-svg">
            <defs>
              <linearGradient id="logo-gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="var(--accent)" />
                <stop offset="1" stopColor="#818cf8" />
              </linearGradient>
            </defs>
            <path d="M16 2L2 9L2 23L16 30L30 23L30 9L16 2Z" stroke="url(#logo-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 8L16 24M16 24L10 18M16 24L22 18" stroke="url(#logo-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="brand-name">ConGen</span>
        </div>
      </nav>

      <header className="header">
        <div className="header-content">
          <div className="badge">v2.0 is now live</div>
          <h1>Convert images with <br />unmatched precision.</h1>
          <p>
            Experience lightning-fast image conversion in your browser.
            No uploads to servers, no privacy concerns. Simple, secure, and professional.
          </p>
        </div>
        <div className="hero-image-container">
          <img src="/src/assets/hero.png" alt="Digital conversion illustration" className="hero-image" />
        </div>
      </header>

      <section className="content">
        <ImageConverter />
      </section>

      <section className="content">
        <MergePdf />
      </section>

      <section className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🔒</div>
          <h3>Private & Secure</h3>
          <p>Processing happens entirely in your browser. Your files never leave your device.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⚡</div>
          <h3>Blazing Fast</h3>
          <p>Powered by local computing, experience near-instant conversion speeds.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">✨</div>
          <h3>High Quality</h3>
          <p>Professional-grade algorithms ensure your images remain crisp and clear.</p>
        </div>
      </section>

      <footer className="footer">
        <p>© 2026 ConGen. All rights reserved.</p>
        <p>Sahil Tushar Birari</p>
      </footer>
      <ThemeToggle />
    </main>
  )
}

export default App
