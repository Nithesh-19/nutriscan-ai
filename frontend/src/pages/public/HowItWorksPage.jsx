import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Cpu, Database, SlidersHorizontal, CheckCircle2 } from 'lucide-react';

const STAGES = [
  {
    icon: Camera,
    step: 'Step 01',
    title: 'Upload a clear meal photograph',
    detail:
      'Drag and drop a JPG, PNG, or WebP photograph of your meal. NutriScan validates file format and size locally and prepares your image securely.',
  },
  {
    icon: Cpu,
    step: 'Step 02',
    title: 'Gemini Vision identifies dishes and portions',
    detail:
      'Our Spring Boot backend calls Google Gemini Vision with a structured nutrition prompt to detect each visible food item, cooking preparation, estimated weight in grams, and recognition confidence.',
  },
  {
    icon: Database,
    step: 'Step 03',
    title: 'Indian & USDA nutrition composition lookup',
    detail:
      'Composite Indian dishes resolve against our curated regional nutrition dataset, while whole foods and international items also query USDA FoodData Central.',
  },
  {
    icon: SlidersHorizontal,
    step: 'Step 04',
    title: 'Review, refine, and recalculate live',
    detail:
      'Adjust gram weights, rename dishes, remove false positives, or add missing items manually. Totals recalculate automatically before saving.',
  },
  {
    icon: CheckCircle2,
    step: 'Step 05',
    title: 'Save to your private nutrition ledger',
    detail:
      'Log meals under Breakfast, Lunch, Dinner, or Snacks to update your daily calorie remaining, macro targets, and 30-day trend charts.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="container" style={{ paddingTop: '64px', paddingBottom: '88px' }}>
      <div style={{ maxWidth: '680px', marginBottom: '48px' }}>
        <span className="eyebrow">HOW NUTRISCAN WORKS</span>
        <h1
          className="serif"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.4rem)', color: 'var(--color-forest)', marginTop: '12px', lineHeight: 1.1 }}
        >
          Transparent nutrition estimation from photograph to diary.
        </h1>
        <p style={{ marginTop: '16px', fontSize: '1.05rem', color: 'var(--color-text-secondary)' }}>
          NutriScan AI keeps every step inspectable—combining multimodal recognition with editable
          gram portions and grounded per-100g nutritional data.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {STAGES.map((stage) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.step}
              className="card"
              style={{
                padding: '28px',
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: '22px',
                alignItems: 'start',
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'var(--color-bg-muted)',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-forest)',
                }}
              >
                <Icon size={22} strokeWidth={1.8} />
              </div>
              <div>
                <div className="eyebrow" style={{ fontSize: '0.7rem' }}>{stage.step}</div>
                <h2 className="serif" style={{ fontSize: '1.45rem', color: 'var(--color-forest)', marginTop: '4px' }}>
                  {stage.title}
                </h2>
                <p style={{ marginTop: '8px', color: 'var(--color-text-secondary)', maxWidth: '72ch' }}>
                  {stage.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: '44px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
        <Link to="/signup" className="btn btn-primary btn-lg">
          Start analyzing meals
          <ArrowRight size={18} />
        </Link>
        <Link to="/features" className="btn btn-secondary btn-lg">
          Explore all features
        </Link>
      </div>
    </div>
  );
}
