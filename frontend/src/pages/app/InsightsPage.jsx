import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart as LineIcon, AlertCircle, Camera } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { dashboardService } from '../../services/dashboardService';
import { extractErrorMessage } from '../../services/api';
import EmptyState from '../../components/common/EmptyState';

const MACRO_COLORS = ['#174D38', '#6C896A', '#A8BDA6'];

export default function InsightsPage() {
  const [days, setDays] = useState(30);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function fetchInsights() {
      setLoading(true);
      setError('');
      try {
        const data = await dashboardService.getInsights(days);
        if (active) setInsights(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Could not load nutrition insights.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchInsights();
    return () => {
      active = false;
    };
  }, [days]);

  const macroDistribution = insights
    ? [
        { name: 'Protein', value: insights.proteinSharePercent },
        { name: 'Carbs', value: insights.carbsSharePercent },
        { name: 'Fat', value: insights.fatSharePercent },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px' }}>
        <div>
          <span className="eyebrow">LONGITUDINAL ANALYTICS</span>
          <h1 className="serif" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', color: 'var(--color-forest)', marginTop: '6px' }}>
            Nutrition Insights
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
            Trends and averages computed strictly from your saved meal history.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '6px', background: 'var(--color-surface)', border: '1px solid var(--color-border)', padding: '4px', borderRadius: '999px' }}>
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className="btn btn-sm"
              style={{
                background: days === d ? 'var(--color-forest)' : 'transparent',
                color: days === d ? '#FFFFFF' : 'var(--color-text-secondary)',
              }}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: '32px', color: 'var(--color-text-secondary)' }}>
          Calculating nutrition insights...
        </div>
      ) : !insights || insights.totalMealsLogged === 0 ? (
        <EmptyState
          icon={LineIcon}
          title="Not enough meal data yet"
          description="Log your meals using the Food Scanner or Manual Entry to unlock average daily calories, protein trends, and weekly comparisons."
          action={
            <Link to="/app/scan" className="btn btn-primary btn-sm">
              <Camera size={15} /> Scan your first meal
            </Link>
          }
        />
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {[
              {
                label: 'Avg Daily Calories',
                value: `${Math.round(insights.averageDailyCalories)} kcal`,
                sub: `Goal: ${Math.round(insights.calorieGoal)} kcal`,
              },
              {
                label: 'Avg Daily Protein',
                value: `${insights.averageDailyProtein}g`,
                sub: `Goal: ${Math.round(insights.proteinGoal)}g`,
              },
              {
                label: 'Days Tracked',
                value: `${insights.daysTracked}`,
                sub: `${insights.totalMealsLogged} total meals`,
              },
              {
                label: 'Goal Adherence',
                value: `${Math.round(insights.calorieGoalAdherencePercent)}%`,
                sub: 'Days within target band',
              },
            ].map((card) => (
              <div key={card.label} className="card" style={{ padding: '20px 22px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  {card.label}
                </div>
                <div className="num" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--color-forest)', marginTop: '6px' }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                  {card.sub}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div className="card" style={{ padding: '24px' }}>
              <span className="eyebrow">PROTEIN TREND</span>
              <h2 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)', margin: '4px 0 16px' }}>
                Daily protein intake (g)
              </h2>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                  <AreaChart data={insights.dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E1" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#737C73', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#737C73', fontSize: 11 }} axisLine={false} tickLine={false} width={38} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="protein"
                      name="Protein (g)"
                      stroke="#174D38"
                      fill="#A8BDA6"
                      fillOpacity={0.35}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card" style={{ padding: '24px' }}>
              <span className="eyebrow">MACRO DISTRIBUTION</span>
              <h2 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)', margin: '4px 0 16px' }}>
                Calorie percentage by macro
              </h2>
              <div style={{ width: '100%', height: 210 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={macroDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {macroDistribution.map((entry, idx) => (
                        <Cell key={entry.name} fill={MACRO_COLORS[idx % MACRO_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `${v}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', fontSize: '0.84rem' }}>
                <span className="num">Protein: <strong>{insights.proteinSharePercent}%</strong></span>
                <span className="num">Carbs: <strong>{insights.carbsSharePercent}%</strong></span>
                <span className="num">Fat: <strong>{insights.fatSharePercent}%</strong></span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
              <div>
                <span className="eyebrow">WEEKLY COMPARISON</span>
                <h2 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)', marginTop: '4px' }}>
                  Average daily calories across recent weeks
                </h2>
              </div>
              <div className="num" style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                This week: <strong style={{ color: 'var(--color-forest)' }}>{Math.round(insights.thisWeekAvgCalories)} kcal/day</strong> · Last week: <strong>{Math.round(insights.lastWeekAvgCalories)} kcal/day</strong>
              </div>
            </div>

            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={insights.weeklyComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E1" vertical={false} />
                  <XAxis dataKey="weekLabel" tick={{ fill: '#737C73', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#737C73', fontSize: 12 }} axisLine={false} tickLine={false} width={45} />
                  <Tooltip />
                  <Bar dataKey="avgCalories" name="Avg Daily kcal" fill="#174D38" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
