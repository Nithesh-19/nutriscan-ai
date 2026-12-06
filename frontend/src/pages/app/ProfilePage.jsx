import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Save, Sparkles } from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../services/api';

export default function ProfilePage() {
  const { updateUserState } = useAuth();
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [age, setAge] = useState('');
  const [activityLevel, setActivityLevel] = useState('MODERATE');
  const [dietPreference, setDietPreference] = useState('BALANCED');

  const [calorieGoal, setCalorieGoal] = useState('2000');
  const [proteinGoal, setProteinGoal] = useState('100');
  const [carbsGoal, setCarbsGoal] = useState('250');
  const [fatGoal, setFatGoal] = useState('65');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingGoals, setSavingGoals] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const p = await userService.getProfile();
        if (!active) return;
        setName(p.name || '');
        setEmail(p.email || '');
        setHeightCm(p.heightCm != null ? String(p.heightCm) : '');
        setWeightKg(p.weightKg != null ? String(p.weightKg) : '');
        setAge(p.age != null ? String(p.age) : '');
        setActivityLevel(p.activityLevel || 'MODERATE');
        setDietPreference(p.dietPreference || 'BALANCED');
        setCalorieGoal(String(p.calorieGoal ?? 2000));
        setProteinGoal(String(p.proteinGoal ?? 100));
        setCarbsGoal(String(p.carbsGoal ?? 250));
        setFatGoal(String(p.fatGoal ?? 65));
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load profile.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setSavingProfile(true);
    try {
      const updated = await userService.updateProfile({
        name: name.trim(),
        heightCm: heightCm !== '' ? Number(heightCm) : null,
        weightKg: weightKg !== '' ? Number(weightKg) : null,
        age: age !== '' ? Number(age) : null,
        activityLevel,
        dietPreference,
      });
      updateUserState(updated);
      setStatusMsg('Personal profile updated.');
    } catch (err) {
      const fieldErrors = err?.response?.data?.fieldErrors;
      setError(fieldErrors ? Object.values(fieldErrors)[0] : extractErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveGoals = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setSavingGoals(true);
    try {
      const updated = await userService.updateGoals({
        calorieGoal: Number(calorieGoal),
        proteinGoal: Number(proteinGoal),
        carbsGoal: Number(carbsGoal),
        fatGoal: Number(fatGoal),
      });
      updateUserState(updated);
      setStatusMsg('Daily nutrition goals updated.');
    } catch (err) {
      const fieldErrors = err?.response?.data?.fieldErrors;
      setError(fieldErrors ? Object.values(fieldErrors)[0] : extractErrorMessage(err, 'Failed to update goals.'));
    } finally {
      setSavingGoals(false);
    }
  };

  const suggestBalancedMacros = () => {
    const kcal = Math.max(800, Number(calorieGoal) || 2000);
    // 25% protein, 45% carbs, 30% fat
    setProteinGoal(String(Math.round((kcal * 0.25) / 4)));
    setCarbsGoal(String(Math.round((kcal * 0.45) / 4)));
    setFatGoal(String(Math.round((kcal * 0.30) / 9)));
  };

  if (loading) {
    return (
      <div className="card" style={{ padding: '28px', color: 'var(--color-text-secondary)' }}>
        Loading profile and nutrition goals...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <span className="eyebrow">ACCOUNT &amp; TARGETS</span>
        <h1 className="serif" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', color: 'var(--color-forest)', marginTop: '6px' }}>
          Profile &amp; Nutrition Goals
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
          Keep your personal details and daily calorie and macro targets tailored to your routine.
        </p>
      </div>

      {statusMsg && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{statusMsg}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '24px', alignItems: 'start' }}>
        <form onSubmit={handleSaveProfile} className="card" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 className="serif" style={{ fontSize: '1.4rem', color: 'var(--color-forest)' }}>
            Personal Details
          </h2>

          <div className="field">
            <label htmlFor="profile-name">Full name</label>
            <input
              id="profile-name"
              type="text"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="profile-email">Email (account identifier)</label>
            <input
              id="profile-email"
              type="email"
              className="input"
              value={email}
              disabled
              style={{ background: 'var(--color-bg-muted)', color: 'var(--color-text-secondary)' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            <div className="field">
              <label htmlFor="profile-height">Height (cm)</label>
              <input
                id="profile-height"
                type="number"
                min="50"
                max="270"
                step="0.5"
                className="input num"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="profile-weight">Weight (kg)</label>
              <input
                id="profile-weight"
                type="number"
                min="20"
                max="350"
                step="0.5"
                className="input num"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="profile-age">Age</label>
              <input
                id="profile-age"
                type="number"
                min="13"
                max="120"
                className="input num"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="field">
              <label htmlFor="profile-activity">Activity level</label>
              <select
                id="profile-activity"
                className="select"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
              >
                <option value="SEDENTARY">Sedentary</option>
                <option value="LIGHT">Lightly Active</option>
                <option value="MODERATE">Moderately Active</option>
                <option value="ACTIVE">Very Active</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="profile-diet">Nutrition preference</label>
              <select
                id="profile-diet"
                className="select"
                value={dietPreference}
                onChange={(e) => setDietPreference(e.target.value)}
              >
                <option value="BALANCED">Balanced</option>
                <option value="HIGH_PROTEIN">High Protein</option>
                <option value="VEGETARIAN">Vegetarian</option>
                <option value="LOW_CARB">Moderate / Low Carb</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={savingProfile} style={{ marginTop: '4px' }}>
            {savingProfile ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
            Save Personal Details
          </button>
        </form>

        <form onSubmit={handleSaveGoals} className="card" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 className="serif" style={{ fontSize: '1.4rem', color: 'var(--color-forest)' }}>
              Daily Nutrition Targets
            </h2>
            <button type="button" onClick={suggestBalancedMacros} className="btn btn-secondary btn-sm">
              <Sparkles size={14} /> Suggest 25/45/30 split
            </button>
          </div>

          <div className="field">
            <label htmlFor="goal-calories">Daily calorie target (kcal)</label>
            <input
              id="goal-calories"
              type="number"
              min="800"
              max="8000"
              className="input num"
              value={calorieGoal}
              onChange={(e) => setCalorieGoal(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            <div className="field">
              <label htmlFor="goal-protein">Protein (g)</label>
              <input
                id="goal-protein"
                type="number"
                min="20"
                max="500"
                className="input num"
                value={proteinGoal}
                onChange={(e) => setProteinGoal(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="goal-carbs">Carbs (g)</label>
              <input
                id="goal-carbs"
                type="number"
                min="20"
                max="900"
                className="input num"
                value={carbsGoal}
                onChange={(e) => setCarbsGoal(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="goal-fat">Fat (g)</label>
              <input
                id="goal-fat"
                type="number"
                min="15"
                max="350"
                className="input num"
                value={fatGoal}
                onChange={(e) => setFatGoal(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="card-muted" style={{ padding: '12px 14px', fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
            Macro energy equivalent:{' '}
            <strong className="num" style={{ color: 'var(--color-forest)' }}>
              {Math.round(Number(proteinGoal) * 4 + Number(carbsGoal) * 4 + Number(fatGoal) * 9)} kcal
            </strong>
          </div>

          <button type="submit" className="btn btn-primary" disabled={savingGoals} style={{ marginTop: '4px' }}>
            {savingGoals ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
            Update Daily Goals
          </button>
        </form>
      </div>
    </div>
  );
}
