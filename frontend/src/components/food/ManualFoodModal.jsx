import { useEffect, useState } from 'react';
import { Search, Plus, X, Loader2 } from 'lucide-react';
import { foodService } from '../../services/foodService';
import { extractErrorMessage } from '../../services/api';

export default function ManualFoodModal({
  open,
  onClose,
  onAddFoodItem,
  mode = 'append', // 'append' adds to current scanner list, 'standalone' saves a manual meal directly
  onMealSaved,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);

  const [foodName, setFoodName] = useState('');
  const [grams, setGrams] = useState('150');
  const [cal100, setCal100] = useState('');
  const [pro100, setPro100] = useState('');
  const [carb100, setCarb100] = useState('');
  const [fat100, setFat100] = useState('');
  const [mealType, setMealType] = useState('LUNCH');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const list = await foodService.searchFoods(query);
        if (active) setResults(list);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setSearching(false);
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  const handleSelectFood = (entry) => {
    setSelected(entry);
    setFoodName(entry.name);
    setGrams(String(entry.defaultServingGrams || 150));
    setCal100(String(entry.caloriesPer100g));
    setPro100(String(entry.proteinPer100g));
    setCarb100(String(entry.carbsPer100g));
    setFat100(String(entry.fatPer100g));
    setError('');
  };

  const weightNum = Math.max(0, Number(grams) || 0);
  const previewCal = cal100 !== '' ? ((Number(cal100) * weightNum) / 100).toFixed(1) : null;
  const previewPro = pro100 !== '' ? ((Number(pro100) * weightNum) / 100).toFixed(1) : null;
  const previewCarb = carb100 !== '' ? ((Number(carb100) * weightNum) / 100).toFixed(1) : null;
  const previewFat = fat100 !== '' ? ((Number(fat100) * weightNum) / 100).toFixed(1) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!foodName.trim()) {
      setError('Please enter or select a food name.');
      return;
    }
    if (weightNum < 1) {
      setError('Please enter a portion weight of at least 1g.');
      return;
    }

    const itemPayload = {
      foodName: foodName.trim(),
      estimatedWeightGrams: weightNum,
      ...(cal100 !== '' && pro100 !== '' && carb100 !== '' && fat100 !== ''
        ? {
            caloriesPer100g: Number(cal100),
            proteinPer100g: Number(pro100),
            carbsPer100g: Number(carb100),
            fatPer100g: Number(fat100),
            nutritionSource: selected?.source || 'Manual Entry',
          }
        : {}),
      uncertain: false,
    };

    if (mode === 'append') {
      onAddFoodItem?.(itemPayload);
      onClose();
      return;
    }

    setSaving(true);
    try {
      const saved = await foodService.saveManualMeal({
        mealName: foodName.trim(),
        mealType,
        items: [itemPayload],
      });
      onMealSaved?.(saved);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save manual food entry.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add food manually"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(32, 41, 35, 0.42)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '640px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '28px',
          boxShadow: 'var(--shadow-popover)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <span className="eyebrow">MANUAL FOOD ENTRY</span>
            <h2 className="serif" style={{ fontSize: '1.5rem', color: 'var(--color-forest)', marginTop: '4px' }}>
              Search or enter a food item
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm"
            aria-label="Close manual entry dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ position: 'relative', marginBottom: '14px' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '13px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-secondary)',
            }}
          />
          <input
            type="text"
            className="input"
            style={{ paddingLeft: '38px' }}
            placeholder="Search Indian & whole foods (e.g. Idli, Biryani, Chapati, Eggs, Mango)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div
          style={{
            maxHeight: '180px',
            overflowY: 'auto',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            marginBottom: '20px',
            background: 'var(--color-bg-primary)',
          }}
        >
          {searching ? (
            <div style={{ padding: '16px', fontSize: '0.88rem', color: 'var(--color-text-secondary)', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <Loader2 size={15} className="spin" /> Searching nutrition database...
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: '16px', fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
              No exact match found. Enter the food name and nutrition details below.
            </div>
          ) : (
            results.map((entry) => (
              <button
                key={`${entry.name}-${entry.source}`}
                type="button"
                onClick={() => handleSelectFood(entry)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 14px',
                  border: 0,
                  borderBottom: '1px solid var(--color-border)',
                  background: selected?.name === entry.name ? 'var(--color-bg-muted)' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{entry.name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-text-secondary)' }}>
                    {entry.cuisine} · {entry.source}
                  </div>
                </div>
                <div className="num" style={{ fontSize: '0.82rem', color: 'var(--color-forest)', fontWeight: 600 }}>
                  {entry.caloriesPer100g} kcal / 100g
                </div>
              </button>
            ))
          )}
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '14px' }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '12px' }}>
            <div className="field">
              <label htmlFor="manual-food-name">Food name</label>
              <input
                id="manual-food-name"
                type="text"
                className="input"
                placeholder="e.g. Dal Tadka"
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="manual-grams">Portion (grams)</label>
              <input
                id="manual-grams"
                type="number"
                min="1"
                max="5000"
                step="1"
                className="input num"
                value={grams}
                onChange={(e) => setGrams(e.target.value)}
                required
              />
            </div>
          </div>

          {mode === 'standalone' && (
            <div className="field">
              <label htmlFor="manual-meal-type">Meal slot</label>
              <select
                id="manual-meal-type"
                className="select"
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
              >
                <option value="BREAKFAST">Breakfast</option>
                <option value="LUNCH">Lunch</option>
                <option value="DINNER">Dinner</option>
                <option value="SNACK">Snack</option>
              </select>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
            <div className="field">
              <label htmlFor="manual-kcal100">Kcal / 100g</label>
              <input
                id="manual-kcal100"
                type="number"
                min="0"
                step="0.1"
                className="input num"
                placeholder="Auto"
                value={cal100}
                onChange={(e) => setCal100(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="manual-pro100">Protein / 100g</label>
              <input
                id="manual-pro100"
                type="number"
                min="0"
                step="0.1"
                className="input num"
                placeholder="Auto"
                value={pro100}
                onChange={(e) => setPro100(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="manual-carb100">Carbs / 100g</label>
              <input
                id="manual-carb100"
                type="number"
                min="0"
                step="0.1"
                className="input num"
                placeholder="Auto"
                value={carb100}
                onChange={(e) => setCarb100(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="manual-fat100">Fat / 100g</label>
              <input
                id="manual-fat100"
                type="number"
                min="0"
                step="0.1"
                className="input num"
                placeholder="Auto"
                value={fat100}
                onChange={(e) => setFat100(e.target.value)}
              />
            </div>
          </div>

          {previewCal !== null && (
            <div
              className="card-muted"
              style={{
                padding: '12px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                fontSize: '0.86rem',
              }}
            >
              <span>Estimated for {weightNum}g:</span>
              <span className="num" style={{ fontWeight: 600, color: 'var(--color-forest)' }}>
                {previewCal} kcal · P {previewPro}g · C {previewCarb}g · F {previewFat}g
              </span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <Loader2 size={16} className="spin" /> : <Plus size={16} />}
              {mode === 'append' ? 'Add item to meal' : 'Log food'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
