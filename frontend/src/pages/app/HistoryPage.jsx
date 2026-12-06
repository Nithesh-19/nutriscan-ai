import { useCallback, useEffect, useState } from 'react';
import { Trash2, Calendar, Utensils, AlertCircle, Sparkles, PenLine } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { foodService } from '../../services/foodService';
import { extractErrorMessage } from '../../services/api';
import EmptyState from '../../components/common/EmptyState';

export default function HistoryPage() {
  const [range, setRange] = useState('daily'); // daily | weekly | monthly
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mealType, setMealType] = useState('');
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const mt = mealType || undefined;
      let data;
      if (range === 'daily') {
        data = await dashboardService.getHistoryDaily(date, mt);
      } else if (range === 'weekly') {
        data = await dashboardService.getHistoryWeekly(date, mt);
      } else {
        data = await dashboardService.getHistoryMonthly(date, mt);
      }
      setHistory(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load nutrition history.'));
    } finally {
      setLoading(false);
    }
  }, [range, date, mealType]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await foodService.deleteMeal(id);
      await loadHistory();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not delete meal record.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <span className="eyebrow">NUTRITION DIARY</span>
        <h1 className="serif" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', color: 'var(--color-forest)', marginTop: '6px' }}>
          Meal History
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
          Inspect your daily diary, weekly logs, or 30-day breakdown by meal slot.
        </p>
      </div>

      {/* FILTERS */}
      <div
        className="card"
        style={{
          padding: '18px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', background: 'var(--color-bg-muted)', padding: '4px', borderRadius: '999px' }}>
          {[
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRange(tab.id)}
              className="btn btn-sm"
              style={{
                background: range === tab.id ? 'var(--color-forest)' : 'transparent',
                color: range === tab.id ? '#FFFFFF' : 'var(--color-text-secondary)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={15} style={{ color: 'var(--color-text-secondary)' }} />
            <input
              type="date"
              className="input"
              style={{ padding: '7px 12px', width: 'auto' }}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ padding: '7px 12px', width: 'auto' }}
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            aria-label="Filter by meal slot"
          >
            <option value="">All Meals</option>
            <option value="BREAKFAST">Breakfast</option>
            <option value="LUNCH">Lunch</option>
            <option value="DINNER">Dinner</option>
            <option value="SNACK">Snacks</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* PERIOD TOTALS */}
      {history && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '14px',
          }}
        >
          {[
            { label: 'Meals Logged', value: `${history.totalMeals}` },
            { label: 'Total Calories', value: `${Math.round(history.totalCalories)} kcal` },
            { label: 'Protein', value: `${history.totalProtein}g` },
            { label: 'Carbohydrates', value: `${history.totalCarbs}g` },
            { label: 'Fat', value: `${history.totalFat}g` },
          ].map((stat) => (
            <div key={stat.label} className="card" style={{ padding: '16px 18px' }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {stat.label}
              </div>
              <div className="num" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-forest)', marginTop: '4px' }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: '28px', color: 'var(--color-text-secondary)' }}>
          Loading meal history...
        </div>
      ) : !history || history.analyses.length === 0 ? (
        <EmptyState
          icon={Utensils}
          title="No meals found for this period"
          description="Try switching to Weekly or Monthly view, clearing the meal filter, or logging a new meal."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {history.analyses.map((meal) => (
            <article
              key={meal.id}
              className="card"
              style={{
                padding: '20px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  {meal.imagePath ? (
                    <img
                      src={meal.imagePath}
                      alt={meal.mealName}
                      style={{ width: '64px', height: '64px', borderRadius: '10px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '10px',
                        background: 'var(--color-bg-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--color-forest)',
                      }}
                    >
                      <Utensils size={22} />
                    </div>
                  )}

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="badge badge-sage">{meal.mealType}</span>
                      <span className="badge badge-lime">
                        {meal.sourceType === 'AI_SCAN' ? (
                          <>
                            <Sparkles size={11} /> AI Scan
                          </>
                        ) : (
                          <>
                            <PenLine size={11} /> Manual
                          </>
                        )}
                      </span>
                    </div>
                    <h2 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)', marginTop: '6px' }}>
                      {meal.mealName}
                    </h2>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                      {new Date(meal.analysisDate).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div className="num" style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-forest)' }}>
                      {Math.round(meal.totalCalories)} kcal
                    </div>
                    <div className="num" style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                      P {meal.totalProtein}g · C {meal.totalCarbs}g · F {meal.totalFat}g
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(meal.id)}
                    disabled={deletingId === meal.id}
                    className="btn btn-danger-outline btn-sm"
                    aria-label={`Delete ${meal.mealName}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: '12px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '10px',
                }}
              >
                {(meal.foods || []).map((item) => (
                  <div
                    key={item.id || item.foodName}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: 'var(--color-bg-primary)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.84rem',
                      gap: '8px',
                    }}
                  >
                    <span>
                      <strong>{item.foodName}</strong> ({item.estimatedWeightGrams}g)
                    </span>
                    <span className="num" style={{ color: 'var(--color-forest)', fontWeight: 600 }}>
                      {Math.round(item.calories)} kcal
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
