import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Camera,
  Plus,
  CalendarDays,
  Utensils,
  AlertCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { dashboardService } from '../../services/dashboardService';
import { extractErrorMessage } from '../../services/api';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import MacroProgressBar from '../../components/common/MacroProgressBar';
import EmptyState from '../../components/common/EmptyState';
import ManualFoodModal from '../../components/food/ManualFoodModal';

const MEAL_SLOTS = [
  { key: 'BREAKFAST', label: 'Breakfast' },
  { key: 'LUNCH', label: 'Lunch' },
  { key: 'DINNER', label: 'Dinner' },
  { key: 'SNACK', label: 'Snacks' },
];

const MACRO_COLORS = ['#174D38', '#6C896A', '#A8BDA6'];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [manualOpen, setManualOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.getSummary();
      setSummary(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load dashboard summary.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="card" style={{ padding: '32px', color: 'var(--color-text-secondary)' }}>
          Loading your daily nutrition summary...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        <AlertCircle size={18} />
        <div>
          <strong>Could not load dashboard</strong>
          <div style={{ marginTop: '4px' }}>{error}</div>
        </div>
      </div>
    );
  }

  const calGoal = summary?.calorieGoal || 2000;
  const calConsumed = summary?.caloriesConsumed || 0;
  const calRemaining = summary?.caloriesRemaining ?? calGoal;
  const calProgressPct = Math.min(100, Math.round((calConsumed / Math.max(1, calGoal)) * 100));

  const macroSplitData = [
    { name: 'Protein', value: Math.round((summary?.proteinConsumed || 0) * 4) },
    { name: 'Carbs', value: Math.round((summary?.carbsConsumed || 0) * 4) },
    { name: 'Fat', value: Math.round((summary?.fatConsumed || 0) * 9) },
  ].filter((d) => d.value > 0);

  const hasMealsToday = (summary?.mealsLoggedToday || 0) > 0;
  const hasWeeklyData = (summary?.weeklyTrend || []).some((d) => d.calories > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* TOP HEADER */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '18px',
        }}
      >
        <div>
          <span className="eyebrow">{formattedDate}</span>
          <h1
            className="serif"
            style={{
              fontSize: 'clamp(1.85rem, 3vw, 2.5rem)',
              color: 'var(--color-forest)',
              marginTop: '6px',
            }}
          >
            {getGreeting()}, {summary?.userName?.split(' ')[0] || 'there'}.
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
            {hasMealsToday
              ? `You have logged ${summary.mealsLoggedToday} meal${summary.mealsLoggedToday > 1 ? 's' : ''} today.`
              : 'No meals logged yet today. Scan a plate or enter a meal manually to begin.'}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <Link to="/app/scan" className="btn btn-primary">
            <Camera size={17} />
            Analyze Meal
          </Link>
          <button type="button" onClick={() => setManualOpen(true)} className="btn btn-secondary">
            <Plus size={17} />
            Add Food Manually
          </button>
          <Link to="/app/history" className="btn btn-ghost">
            <CalendarDays size={17} />
            History
          </Link>
        </div>
      </div>

      {/* CALORIE SUMMARY + MACRO TRACKING */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px',
        }}
      >
        <div className="card" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span className="eyebrow">DAILY CALORIE SUMMARY</span>
            <span className={`badge ${calRemaining >= 0 ? 'badge-lime' : 'badge-warn'} num`}>
              {calRemaining >= 0
                ? `${Math.round(calRemaining)} kcal remaining`
                : `${Math.abs(Math.round(calRemaining))} kcal over`}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
            <span className="num" style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-forest)', lineHeight: 1 }}>
              <AnimatedNumber value={calConsumed} decimals={0} />
            </span>
            <span className="num" style={{ color: 'var(--color-text-secondary)', fontSize: '1rem' }}>
              / {Math.round(calGoal)} kcal target
            </span>
          </div>

          <div>
            <div
              style={{
                height: '10px',
                borderRadius: '999px',
                background: 'var(--color-bg-muted)',
                border: '1px solid var(--color-border)',
                overflow: 'hidden',
              }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${calProgressPct}%` }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  height: '100%',
                  borderRadius: '999px',
                  background: calRemaining < 0 ? '#A34A3C' : 'var(--color-forest)',
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '8px',
                fontSize: '0.82rem',
                color: 'var(--color-text-secondary)',
              }}
            >
              <span className="num">{calProgressPct}% of daily goal</span>
              <Link to="/app/profile" style={{ color: 'var(--color-forest)', fontWeight: 500 }}>
                Adjust targets
              </Link>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <span className="eyebrow">MACRONUTRIENT TARGETS</span>
          <MacroProgressBar
            label="Protein"
            consumed={summary?.proteinConsumed || 0}
            target={summary?.proteinGoal || 100}
            accentColor="var(--color-forest)"
          />
          <MacroProgressBar
            label="Carbohydrates"
            consumed={summary?.carbsConsumed || 0}
            target={summary?.carbsGoal || 250}
            accentColor="var(--color-sage-deep)"
          />
          <MacroProgressBar
            label="Fat"
            consumed={summary?.fatConsumed || 0}
            target={summary?.fatGoal || 65}
            accentColor="#8FA876"
          />
        </div>
      </div>

      {/* MEAL HISTORY TODAY */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="serif" style={{ fontSize: '1.6rem', color: 'var(--color-forest)' }}>
            Today&apos;s Meals
          </h2>
          <Link
            to="/app/history"
            style={{ fontSize: '0.875rem', color: 'var(--color-forest)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            Full diary <ArrowRight size={14} />
          </Link>
        </div>

        {!hasMealsToday ? (
          <EmptyState
            icon={Utensils}
            title="Your daily plate is clear"
            description="Upload a meal photograph with AI Food Scanner or add foods manually to populate today's Breakfast, Lunch, Dinner, and Snacks."
            action={
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Link to="/app/scan" className="btn btn-primary btn-sm">
                  <Camera size={15} /> Scan a meal
                </Link>
                <button type="button" onClick={() => setManualOpen(true)} className="btn btn-secondary btn-sm">
                  <Plus size={15} /> Add manually
                </button>
              </div>
            }
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '16px',
            }}
          >
            {MEAL_SLOTS.map((slot) => {
              const meals = summary?.mealsByType?.[slot.key] || [];
              return (
                <div key={slot.key} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-forest)' }}>
                      {slot.label}
                    </h3>
                    <span className="badge badge-sage num">
                      {Math.round(meals.reduce((acc, m) => acc + (m.totalCalories || 0), 0))} kcal
                    </span>
                  </div>

                  {meals.length === 0 ? (
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                      No {slot.label.toLowerCase()} logged yet.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {meals.map((meal) => {
                        const totalGrams = Math.round(
                          (meal.foods || []).reduce((acc, f) => acc + (f.estimatedWeightGrams || 0), 0)
                        );
                        const timeLabel = meal.analysisDate
                          ? new Date(meal.analysisDate).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '';
                        return (
                          <div
                            key={meal.id}
                            style={{
                              display: 'flex',
                              gap: '12px',
                              alignItems: 'center',
                              padding: '10px',
                              borderRadius: '10px',
                              background: 'var(--color-bg-primary)',
                              border: '1px solid var(--color-border)',
                            }}
                          >
                            {meal.imagePath ? (
                              <img
                                src={meal.imagePath}
                                alt={meal.mealName}
                                style={{
                                  width: '48px',
                                  height: '48px',
                                  borderRadius: '8px',
                                  objectFit: 'cover',
                                  flexShrink: 0,
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: '48px',
                                  height: '48px',
                                  borderRadius: '8px',
                                  background: 'var(--color-bg-muted)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'var(--color-forest)',
                                  flexShrink: 0,
                                }}
                              >
                                <Utensils size={18} />
                              </div>
                            )}

                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div
                                style={{
                                  fontWeight: 600,
                                  fontSize: '0.9rem',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {meal.mealName}
                              </div>
                              <div
                                style={{
                                  fontSize: '0.78rem',
                                  color: 'var(--color-text-secondary)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  marginTop: '2px',
                                }}
                              >
                                <span className="num" style={{ whiteSpace: 'nowrap' }}>{totalGrams}g</span>
                                <span>·</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', whiteSpace: 'nowrap' }}>
                                  <Clock size={11} /> {timeLabel}
                                </span>
                              </div>
                            </div>

                            <div className="num" style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--color-forest)' }}>
                              {Math.round(meal.totalCalories)} kcal
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* WEEKLY OVERVIEW CHARTS */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px',
        }}
      >
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <span className="eyebrow">7-DAY ENERGY TREND</span>
            <h3 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)', marginTop: '4px' }}>
              Daily calorie consumption
            </h3>
          </div>

          {!hasWeeklyData ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', padding: '32px 0' }}>
              Log meals over multiple days to see your 7-day calorie pattern here.
            </p>
          ) : (
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={summary.weeklyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E1" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#737C73', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#737C73', fontSize: 12 }} axisLine={false} tickLine={false} width={45} />
                  <Tooltip
                    contentStyle={{
                      background: '#FFFFFF',
                      border: '1px solid #E5E9E1',
                      borderRadius: '10px',
                      fontSize: '0.85rem',
                    }}
                  />
                  <Bar dataKey="calories" name="Calories (kcal)" fill="#174D38" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <span className="eyebrow">TODAY&apos;S MACRO SPLIT</span>
            <h3 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)', marginTop: '4px' }}>
              Caloric share by macronutrient
            </h3>
          </div>

          {macroSplitData.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', padding: '32px 0' }}>
              Macro distribution appears automatically once you log today&apos;s first meal.
            </p>
          ) : (
            <div style={{ width: '100%', height: 240, display: 'flex', alignItems: 'center' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={macroSplitData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {macroSplitData.map((entry, idx) => (
                      <Cell key={entry.name} fill={MACRO_COLORS[idx % MACRO_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => `${val} kcal`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      <ManualFoodModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        mode="standalone"
        onMealSaved={() => loadDashboard()}
      />
    </div>
  );
}
