import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Camera,
  Sparkles,
  Scale,
  Flame,
  Dumbbell,
  Wheat,
  Droplets,
  CheckCircle2,
  SlidersHorizontal,
  BookOpen,
} from 'lucide-react';
import './LandingPage.css';

const SHOWCASE_MEALS = [
  {
    name: 'Idli & Sambar',
    region: 'South Indian Breakfast',
    image: '/images/idli-sambar.jpg',
    portion: '3 Idlis (165g) + Sambar (180g) + Chutney (35g)',
    calories: 438,
    protein: 14.4,
    carbs: 71.4,
    fat: 9.8,
  },
  {
    name: 'Masala Dosa & Chutney',
    region: 'Crisp Fermented Crepe',
    image: '/images/dosa-chutney.jpg',
    portion: '1 Dosa (175g) + Coconut & Tomato Chutney (80g)',
    calories: 454,
    protein: 9.6,
    carbs: 61.5,
    fat: 19.6,
  },
  {
    name: 'Chicken Biryani',
    region: 'Layered Spiced Rice',
    image: '/images/chicken-biryani.jpg',
    portion: '1 Bowl (280g) + Cucumber Raita (75g)',
    calories: 545,
    protein: 26.4,
    carbs: 69.2,
    fat: 18.1,
  },
  {
    name: 'Chapati & Paneer Curry',
    region: 'Everyday North Indian',
    image: '/images/chapati-curry.jpg',
    portion: '2 Chapatis (90g) + Paneer Curry (160g)',
    calories: 582,
    protein: 20.0,
    carbs: 58.6,
    fat: 29.9,
  },
  {
    name: 'Fresh Fruits & Harvest Bowl',
    region: 'Whole Foods & Micronutrients',
    image: '/images/fruits-vegetables.jpg',
    portion: 'Mango, Berries, Avocado, Greens & Sweet Potato (340g)',
    calories: 325,
    protein: 6.4,
    carbs: 51.8,
    fat: 12.2,
  },
  {
    name: 'Eggs & Protein Plate',
    region: 'High-Protein Morning Plate',
    image: '/images/eggs-protein.jpg',
    portion: 'Eggs (110g) + Herb Chicken (100g) + Sourdough (55g)',
    calories: 481,
    protein: 49.8,
    carbs: 29.3,
    fat: 16.3,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: Camera,
    title: 'Capture your meal.',
    body: 'Upload a photograph from your phone or desktop in seconds—home-cooked thalis, bowls, or plated meals.',
  },
  {
    step: '02',
    icon: Sparkles,
    title: 'Let AI identify your food.',
    body: 'Google Gemini Vision detects individual dishes, estimates portion weights in grams, and flags anything ambiguous.',
  },
  {
    step: '03',
    icon: Scale,
    title: 'Understand your nutrition.',
    body: 'NutriScan calculates calories, protein, carbohydrates, and fat per item—and lets you refine weights before saving.',
  },
];

const PILLARS = [
  {
    icon: Flame,
    title: 'Calories',
    metric: 'kcal / 100g scaling',
    body: 'Track energy intake relative to your daily goal without tedious manual lookups for composite recipes.',
  },
  {
    icon: Dumbbell,
    title: 'Protein',
    metric: 'Gram-level precision',
    body: 'See protein contributions across dals, paneer, eggs, poultry, and grains to stay aligned with recovery goals.',
  },
  {
    icon: Wheat,
    title: 'Carbohydrates',
    metric: 'Portion-aware carbs',
    body: 'Understand rice, roti, dosa, and fruit portions clearly so energy levels remain steady through the day.',
  },
  {
    icon: Droplets,
    title: 'Healthy Fats',
    metric: 'Cooking method context',
    body: 'Account for cooking preparation—steamed, sautéed, or rich gravies—with transparent editable nutrition values.',
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

export default function LandingPage() {
  return (
    <div>
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="eyebrow">A BETTER WAY TO EAT</span>
            <h1 className="hero-title">Know what&apos;s on your plate.</h1>
            <p className="hero-subtitle">
              Turn everyday meals into meaningful nutrition insights. Scan your food, understand your
              macros and make informed choices.
            </p>

            <div className="hero-actions">
              <Link to="/signup" className="btn btn-primary btn-lg">
                Analyze your meal
                <ArrowRight size={18} />
              </Link>
              <a href="#how-it-works" className="btn btn-secondary btn-lg">
                Discover how it works
              </a>
            </div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-photo-frame">
              <img
                src="/images/chicken-biryani.jpg"
                alt="Chicken biryani served with cucumber raita on linen"
              />
            </div>

            <div className="hero-preview-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px',
                  gap: '12px',
                }}
              >
                <div>
                  <span className="badge badge-lime" style={{ marginBottom: '6px' }}>
                    Sample Meal Analysis
                  </span>
                  <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--color-text-primary)' }}>
                    Chicken Biryani &amp; Raita
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="num" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-forest)' }}>
                    545 kcal
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)' }}>
                    355g estimated
                  </div>
                </div>
              </div>

              <div className="macro-mini-row">
                <div className="macro-mini-cell">
                  <span className="macro-mini-label">Protein</span>
                  <span className="macro-mini-val">26.4g</span>
                </div>
                <div className="macro-mini-cell">
                  <span className="macro-mini-label">Carbs</span>
                  <span className="macro-mini-val">69.2g</span>
                </div>
                <div className="macro-mini-cell">
                  <span className="macro-mini-label">Fat</span>
                  <span className="macro-mini-val">18.1g</span>
                </div>
                <div className="macro-mini-cell">
                  <span className="macro-mini-label">Confidence</span>
                  <span className="macro-mini-val" style={{ color: 'var(--color-forest)' }}>91%</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 1: HOW IT WORKS */}
      <section id="how-it-works" className="editorial-section">
        <div className="container">
          <motion.div {...fadeUp} className="section-header">
            <span className="eyebrow">HOW IT WORKS</span>
            <h2 className="section-title">Three calm steps from plate to clarity.</h2>
            <p className="section-desc">
              Designed to work with real home-cooked dishes and mixed plates without forcing you to
              weigh every ingredient before eating.
            </p>
          </motion.div>

          <div className="steps-grid">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  className="step-card"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="step-index">{item.step}</span>
                    <Icon size={20} style={{ color: 'var(--color-forest)' }} strokeWidth={1.75} />
                  </div>
                  <h3 className="serif" style={{ fontSize: '1.45rem', color: 'var(--color-forest)' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.95rem', color: 'var(--color-text-secondary)' }}>{item.body}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: FOOD RECOGNITION SHOWCASE */}
      <section className="editorial-section" style={{ background: 'var(--color-surface)' }}>
        <div className="container">
          <motion.div {...fadeUp} className="section-header">
            <span className="eyebrow">FOOD RECOGNITION SHOWCASE</span>
            <h2 className="section-title">Built for Indian kitchens and global plates alike.</h2>
            <p className="section-desc">
              Standard nutrition apps miss composite regional meals. NutriScan pairs Gemini visual
              recognition with a curated Indian &amp; USDA nutrition engine—illustrative estimates shown
              below.
            </p>
          </motion.div>

          <div className="showcase-grid">
            {SHOWCASE_MEALS.map((meal, idx) => (
              <motion.article
                key={meal.name}
                className="showcase-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: (idx % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="showcase-img-wrap">
                  <img src={meal.image} alt={meal.name} loading="lazy" />
                </div>
                <div className="showcase-body">
                  <div>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: 'var(--color-sage-deep)',
                      }}
                    >
                      {meal.region}
                    </span>
                    <h3 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)', marginTop: '4px' }}>
                      {meal.name}
                    </h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                      {meal.portion}
                    </p>
                  </div>

                  <div className="macro-mini-row" style={{ marginTop: 'auto' }}>
                    <div className="macro-mini-cell">
                      <span className="macro-mini-label">Kcal</span>
                      <span className="macro-mini-val" style={{ color: 'var(--color-forest)' }}>
                        {meal.calories}
                      </span>
                    </div>
                    <div className="macro-mini-cell">
                      <span className="macro-mini-label">Protein</span>
                      <span className="macro-mini-val">{meal.protein}g</span>
                    </div>
                    <div className="macro-mini-cell">
                      <span className="macro-mini-label">Carbs</span>
                      <span className="macro-mini-val">{meal.carbs}g</span>
                    </div>
                    <div className="macro-mini-cell">
                      <span className="macro-mini-label">Fat</span>
                      <span className="macro-mini-val">{meal.fat}g</span>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: NUTRITION TRACKING */}
      <section className="editorial-section">
        <div className="container">
          <motion.div {...fadeUp} className="section-header">
            <span className="eyebrow">NUTRITION TRACKING</span>
            <h2 className="section-title">Every macro, anchored to portion weight.</h2>
            <p className="section-desc">
              Every food item resolves to per-100g composition data and scales linearly with your
              gram portion—giving you transparent numbers you can inspect and adjust.
            </p>
          </motion.div>

          <div className="nutrition-pillars">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  className="pillar-card"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.38, delay: idx * 0.06 }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: 'var(--color-bg-muted)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--color-forest)',
                    }}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                  </div>
                  <h3 className="serif" style={{ fontSize: '1.3rem', color: 'var(--color-forest)' }}>
                    {pillar.title}
                  </h3>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-sage-deep)' }}>
                    {pillar.metric}
                  </span>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>{pillar.body}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: DASHBOARD PREVIEW */}
      <section className="editorial-section" style={{ background: 'var(--color-surface)' }}>
        <div className="container">
          <motion.div {...fadeUp} className="section-header">
            <span className="eyebrow">WORKSPACE PREVIEW</span>
            <h2 className="section-title">A calm daily ledger for your nutrition.</h2>
            <p className="section-desc">
              See remaining calories, macro progress, meal logs by time of day, and weekly trends in
              one focused workspace.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="preview-shell" style={{ background: 'var(--color-bg-primary)' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                paddingBottom: '20px',
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                  Sample Workspace Preview
                </div>
                <div className="serif" style={{ fontSize: '1.6rem', color: 'var(--color-forest)' }}>
                  Daily Nutrition Summary
                </div>
              </div>
              <span className="badge badge-sage">Calories, Macros &amp; Meal Timeline</span>
            </div>

            <div className="preview-grid">
              <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                      Daily Energy Budget
                    </div>
                    <div className="num" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-forest)' }}>
                      1,474 <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--color-text-secondary)' }}>/ 2,000 kcal</span>
                    </div>
                  </div>
                  <span className="badge badge-lime num">526 kcal left</span>
                </div>

                {[
                  { label: 'Protein', val: '82g / 110g', pct: '74%', color: 'var(--color-forest)' },
                  { label: 'Carbohydrates', val: '175g / 230g', pct: '76%', color: 'var(--color-sage-deep)' },
                  { label: 'Fat', val: '46g / 65g', pct: '71%', color: '#8FA876' },
                ].map((bar) => (
                  <div key={bar.label} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: 500 }}>{bar.label}</span>
                      <span className="num" style={{ color: 'var(--color-text-secondary)' }}>{bar.val}</span>
                    </div>
                    <div
                      style={{
                        height: '7px',
                        background: 'var(--color-bg-muted)',
                        borderRadius: '999px',
                        overflow: 'hidden',
                      }}
                    >
                      <div style={{ width: bar.pct, height: '100%', background: bar.color, borderRadius: '999px' }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-forest)' }}>
                  Logged Meals Structure
                </div>
                {[
                  { slot: 'Breakfast', meal: 'Idli & Sambar', kcal: '438 kcal', time: '08:30 AM' },
                  { slot: 'Lunch', meal: 'Chicken Biryani & Raita', kcal: '545 kcal', time: '01:15 PM' },
                  { slot: 'Dinner', meal: 'Chapati & Paneer Curry', kcal: '491 kcal', time: '08:00 PM' },
                ].map((row) => (
                  <div
                    key={row.slot}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: 'var(--color-bg-primary)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                        {row.slot} · {row.time}
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{row.meal}</div>
                    </div>
                    <div className="num" style={{ fontWeight: 600, color: 'var(--color-forest)' }}>
                      {row.kcal}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 5: BENEFITS */}
      <section className="editorial-section">
        <div className="container">
          <motion.div {...fadeUp} className="section-header">
            <span className="eyebrow">WHY IT MATTERS</span>
            <h2 className="section-title">Clarity without food guilt or guesswork.</h2>
          </motion.div>

          <div className="benefits-grid">
            {[
              {
                icon: SlidersHorizontal,
                title: 'Portion awareness you control',
                body: 'AI gives you a fast starting estimate in grams; you can rename items, tweak weights, or add missing sides in one click.',
              },
              {
                icon: CheckCircle2,
                title: 'Honest uncertainty indicators',
                body: 'When a sauce or mixed dish is visually ambiguous, NutriScan flags it clearly instead of hiding uncertainty behind false precision.',
              },
              {
                icon: BookOpen,
                title: 'Manual entry always ready',
                body: 'Prefer typing what you ate or scanning offline? Search curated Indian & USDA foods anytime to log meals directly.',
              },
            ].map((b, i) => {
              const Icon = b.icon;
              return (
                <motion.div
                  key={b.title}
                  className="step-card"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: i * 0.07 }}
                >
                  <Icon size={22} style={{ color: 'var(--color-forest)' }} strokeWidth={1.75} />
                  <h3 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)' }}>
                    {b.title}
                  </h3>
                  <p style={{ fontSize: '0.94rem', color: 'var(--color-text-secondary)' }}>{b.body}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: FINAL CTA */}
      <section style={{ padding: '16px 0 88px' }}>
        <div className="container">
          <motion.div {...fadeUp} className="cta-banner">
            <div>
              <h2>Make every meal count.</h2>
              <p>
                Create your NutriScan AI account to analyze meal photos, customize macro goals, and
                review your daily nutrition history.
              </p>
            </div>
            <Link
              to="/signup"
              className="btn btn-lg"
              style={{ background: 'var(--color-lime)', color: 'var(--color-forest)', fontWeight: 600 }}
            >
              Start tracking your nutrition
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
