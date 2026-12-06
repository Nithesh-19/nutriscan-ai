import { Link } from 'react-router-dom';
import {
  Camera,
  Database,
  PenLine,
  LineChart,
  Target,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Camera,
    title: 'Gemini Vision Meal Recognition',
    desc: 'Detects multiple items on one plate, estimates gram weights, notes preparation style, and highlights uncertain components honestly.',
  },
  {
    icon: Database,
    title: 'Indian & USDA Nutrition Engine',
    desc: 'Pairs an extensible curated Indian foods dataset (Idli, Dosa, Biryani, Dal, Chapati, Paneer) with live USDA FoodData Central queries.',
  },
  {
    icon: PenLine,
    title: 'Editable Results & Manual Entry',
    desc: 'Edit detected names, adjust gram portions, remove items, or log foods manually anytime—even without uploading a photograph.',
  },
  {
    icon: LineChart,
    title: 'Daily, Weekly & Monthly Analytics',
    desc: 'Monitor calorie intake, protein trends, macro calorie distribution, and week-over-week adherence from your actual logged meals.',
  },
  {
    icon: Target,
    title: 'Personalized Macro Targets',
    desc: 'Configure daily calorie, protein, carbohydrate, and fat goals along with height, weight, age, and dietary preference.',
  },
  {
    icon: ShieldCheck,
    title: 'Private Account Isolation',
    desc: 'Password hashing, stateless JWT authentication, and strict user-level data ownership across every API endpoint.',
  },
];

export default function FeaturesPage() {
  return (
    <div className="container" style={{ paddingTop: '64px', paddingBottom: '88px' }}>
      <div style={{ maxWidth: '660px', marginBottom: '48px' }}>
        <span className="eyebrow">PLATFORM CAPABILITIES</span>
        <h1
          className="serif"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.4rem)', color: 'var(--color-forest)', marginTop: '12px', lineHeight: 1.1 }}
        >
          Purpose-built nutrition tools without clutter.
        </h1>
        <p style={{ marginTop: '16px', fontSize: '1.05rem', color: 'var(--color-text-secondary)' }}>
          Every capability in NutriScan AI focuses on helping you understand portions, balance macros,
          and stay consistent.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px',
        }}
      >
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.title}
              className="card"
              style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: 'var(--color-bg-muted)',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-forest)',
                }}
              >
                <Icon size={20} strokeWidth={1.8} />
              </div>
              <h2 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)' }}>
                {f.title}
              </h2>
              <p style={{ fontSize: '0.94rem', color: 'var(--color-text-secondary)' }}>{f.desc}</p>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: '48px' }}>
        <Link to="/signup" className="btn btn-primary btn-lg">
          Create your free account
          <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
