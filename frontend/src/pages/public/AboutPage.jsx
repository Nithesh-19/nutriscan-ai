import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="container" style={{ paddingTop: '64px', paddingBottom: '88px' }}>
      <div style={{ maxWidth: '760px' }}>
        <span className="eyebrow">ABOUT NUTRISCAN AI</span>
        <h1
          className="serif"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.4rem)', color: 'var(--color-forest)', marginTop: '12px', lineHeight: 1.1 }}
        >
          Making everyday nutrition legible, calm, and culturally aware.
        </h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '28px', color: 'var(--color-text-secondary)', fontSize: '1.02rem' }}>
          <p>
            Most food trackers assume every meal arrives with a barcode or a standardized Western
            recipe. Home-cooked meals—from South Indian idli and sambar to chapati, dals, curries,
            and mixed bowls—rarely fit neatly into single-item searches.
          </p>
          <p>
            NutriScan AI bridges visual meal recognition with grounded nutritional composition tables.
            Google Gemini Vision inspects the plate to separate dishes and estimate weights, while
            our backend nutrition engine computes calories, protein, carbohydrates, and fat using
            the formula <code style={{ background: 'var(--color-bg-muted)', padding: '2px 6px', borderRadius: '4px' }}>(Nutrient per 100g × Weight in grams) / 100</code>.
          </p>
        </div>

        <div className="card" style={{ padding: '28px', marginTop: '36px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 className="serif" style={{ fontSize: '1.45rem', color: 'var(--color-forest)' }}>
            Transparency &amp; Privacy Commitments
          </h2>
          <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <strong>Estimates, not medical prescriptions:</strong> Visual portion sizes and
              prepared-dish macros are informed estimates and should not replace clinical dietary
              advice.
            </li>
            <li>
              <strong>Server-side AI security:</strong> Your meal photos are processed through our
              Spring Boot backend; API keys are never exposed in the browser.
            </li>
            <li>
              <strong>User-isolated records:</strong> Every saved meal, profile metric, and goal is
              scoped strictly to your authenticated account.
            </li>
          </ul>
        </div>

        <div style={{ marginTop: '36px' }}>
          <Link to="/signup" className="btn btn-primary">
            Get started with NutriScan AI
          </Link>
        </div>
      </div>
    </div>
  );
}
