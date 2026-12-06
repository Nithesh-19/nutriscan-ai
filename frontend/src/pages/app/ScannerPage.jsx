import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  UploadCloud,
  Sparkles,
  Trash2,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Loader2,
  Save,
  Info,
  X,
} from 'lucide-react';
import { foodService } from '../../services/foodService';
import { extractErrorMessage } from '../../services/api';
import ManualFoodModal from '../../components/food/ManualFoodModal';
import './ScannerPage.css';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = 10 * 1024 * 1024;

const PROCESSING_MESSAGES = [
  'Examining your meal...',
  'Identifying visible food items...',
  'Estimating portion sizes...',
  'Retrieving nutrition information...',
  'Preparing your results...',
];

export default function ScannerPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [statusIdx, setStatusIdx] = useState(0);

  const [analysis, setAnalysis] = useState(null);
  const [items, setItems] = useState([]);
  const [mealName, setMealName] = useState('');
  const [mealType, setMealType] = useState('LUNCH');
  const [notes, setNotes] = useState('');

  const [error, setError] = useState('');
  const [recalculating, setRecalculating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState('');
  const [manualOpen, setManualOpen] = useState(false);

  useEffect(() => {
    if (!analyzing) return;
    setStatusIdx(0);
    const interval = setInterval(() => {
      setStatusIdx((prev) => (prev < PROCESSING_MESSAGES.length - 1 ? prev + 1 : prev));
    }, 1100);
    return () => clearInterval(interval);
  }, [analyzing]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndSelectFile = (candidate) => {
    if (!candidate) return;
    setError('');
    setSavedSuccess('');

    if (!ALLOWED_TYPES.includes(candidate.type.toLowerCase())) {
      setError('Unsupported file format. Please upload a JPG, JPEG, PNG, or WebP image.');
      return;
    }
    if (candidate.size > MAX_BYTES) {
      setError('Image exceeds the 10 MB size limit. Please choose a smaller photograph.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(candidate);
    setPreviewUrl(URL.createObjectURL(candidate));
    setAnalysis(null);
    setItems([]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    validateAndSelectFile(dropped);
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setAnalysis(null);
    setItems([]);
    setError('');
    setSavedSuccess('');
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError('');
    setSavedSuccess('');
    try {
      const result = await foodService.analyzeImage(file);
      setAnalysis(result);
      setItems(result.foods || []);
      setMealName(result.mealName || 'Scanned Meal');
      setMealType(result.mealType || 'LUNCH');
    } catch (err) {
      setError(extractErrorMessage(err, 'Meal analysis failed. You can still log items manually below.'));
    } finally {
      setAnalyzing(false);
    }
  };

  const updateItemField = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        if (field === 'estimatedWeightGrams') {
          const grams = Math.max(0, Number(value) || 0);
          const cal = ((item.caloriesPer100g || 0) * grams) / 100;
          const pro = ((item.proteinPer100g || 0) * grams) / 100;
          const carb = ((item.carbsPer100g || 0) * grams) / 100;
          const fat = ((item.fatPer100g || 0) * grams) / 100;
          return {
            ...item,
            estimatedWeightGrams: grams,
            calories: Math.round(cal * 10) / 10,
            protein: Math.round(pro * 10) / 10,
            carbs: Math.round(carb * 10) / 10,
            fat: Math.round(fat * 10) / 10,
          };
        }
        return { ...item, [field]: value };
      })
    );
  };

  const handleRemoveItem = (index) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleRecalculateFromBackend = async () => {
    if (items.length === 0) return;
    setRecalculating(true);
    setError('');
    try {
      const payload = items.map((i) => ({
        foodName: i.foodName,
        estimatedWeightGrams: Math.max(1, Number(i.estimatedWeightGrams) || 100),
        confidence: i.confidence,
        cookingMethod: i.cookingMethod,
        uncertain: false,
      }));
      const updated = await foodService.recalculate(payload);
      setItems(updated.foods || []);
      if (!mealName) setMealName(updated.mealName || 'Custom Meal');
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not recalculate nutrition values.'));
    } finally {
      setRecalculating(false);
    }
  };

  const handleAddManualItem = async (newItem) => {
    const merged = [...items, newItem];
    setRecalculating(true);
    try {
      const payload = merged.map((i) => ({
        foodName: i.foodName,
        estimatedWeightGrams: Math.max(1, Number(i.estimatedWeightGrams) || 100),
        caloriesPer100g: i.caloriesPer100g,
        proteinPer100g: i.proteinPer100g,
        carbsPer100g: i.carbsPer100g,
        fatPer100g: i.fatPer100g,
        confidence: i.confidence,
        cookingMethod: i.cookingMethod,
        nutritionSource: i.nutritionSource,
        uncertain: i.uncertain,
      }));
      const updated = await foodService.recalculate(payload);
      setItems(updated.foods || []);
      if (!mealName) setMealName(updated.mealName || 'Logged Meal');
      if (!analysis) {
        setAnalysis({
          success: true,
          foodDetected: true,
          sourceType: 'MANUAL',
          message: 'Manual meal composition ready to review and save.',
          disclaimer: updated.disclaimer,
        });
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to add food item.'));
    } finally {
      setRecalculating(false);
    }
  };

  const handleSaveMeal = async () => {
    if (items.length === 0) {
      setError('Add at least one food item before saving.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        mealName: mealName.trim() || 'Logged Meal',
        mealType,
        sourceType: analysis?.imagePath ? 'AI_SCAN' : 'MANUAL',
        imagePath: analysis?.imagePath || null,
        notes: notes.trim() || null,
        items: items.map((i) => ({
          foodName: i.foodName,
          estimatedWeightGrams: Math.max(1, Number(i.estimatedWeightGrams) || 100),
          caloriesPer100g: i.caloriesPer100g,
          proteinPer100g: i.proteinPer100g,
          carbsPer100g: i.carbsPer100g,
          fatPer100g: i.fatPer100g,
          confidence: i.confidence,
          cookingMethod: i.cookingMethod,
          nutritionSource: i.nutritionSource,
          uncertain: i.uncertain,
        })),
      };
      await foodService.saveMeal(payload);
      setSavedSuccess('Meal saved to your nutrition history.');
      setTimeout(() => navigate('/app/dashboard'), 900);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to save meal.'));
    } finally {
      setSaving(false);
    }
  };

  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + (Number(item.calories) || 0),
      protein: acc.protein + (Number(item.protein) || 0),
      carbs: acc.carbs + (Number(item.carbs) || 0),
      fat: acc.fat + (Number(item.fat) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px' }}>
        <div>
          <span className="eyebrow">AI FOOD SCANNER</span>
          <h1 className="serif" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', color: 'var(--color-forest)', marginTop: '6px' }}>
            Analyze a meal photograph
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
            Upload JPG, PNG, or WebP up to 10 MB. Review and edit detected portions before saving.
          </p>
        </div>

        <button type="button" onClick={() => setManualOpen(true)} className="btn btn-secondary">
          <Plus size={16} />
          Add Food Manually
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1 }}>
            <div>{error}</div>
            <button
              type="button"
              onClick={() => setManualOpen(true)}
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '10px' }}
            >
              <Plus size={14} /> Log items manually instead
            </button>
          </div>
        </div>
      )}

      {savedSuccess && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{savedSuccess}</span>
        </div>
      )}

      <div className="scanner-grid">
        {/* LEFT COLUMN: UPLOAD & PREVIEW */}
        <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
          />

          {!previewUrl ? (
            <div
              role="button"
              tabIndex={0}
              className={`dropzone ${dragActive ? 'active' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
            >
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '14px',
                  background: 'var(--color-bg-muted)',
                  border: '1px solid var(--color-border)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-forest)',
                  marginBottom: '14px',
                }}
              >
                <UploadCloud size={24} strokeWidth={1.75} />
              </div>
              <h2 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)' }}>
                Drop your meal photo here
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginTop: '6px' }}>
                or click to browse from your device (JPG, JPEG, PNG, WebP · max 10 MB)
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="preview-box">
                <img src={previewUrl} alt="Selected meal preview" />
                {analyzing && (
                  <>
                    <motion.div
                      className="scan-line"
                      initial={{ top: '4%' }}
                      animate={{ top: ['4%', '94%', '4%'] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <div className="scan-overlay">
                      <div
                        style={{
                          background: 'rgba(255,255,255,0.94)',
                          borderRadius: '10px',
                          padding: '10px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          fontSize: '0.88rem',
                          fontWeight: 500,
                          color: 'var(--color-forest)',
                        }}
                      >
                        <Loader2 size={16} className="spin" />
                        <span>{PROCESSING_MESSAGES[statusIdx]}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {analyzing ? (
                    <>
                      <Loader2 size={16} className="spin" /> Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} /> Analyze Meal
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={analyzing}
                  className="btn btn-secondary"
                >
                  Replace
                </button>

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={analyzing}
                  className="btn btn-ghost"
                  aria-label="Remove image"
                >
                  <X size={16} /> Remove
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RECOGNITION RESULTS & EDITING */}
        <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {!analysis && items.length === 0 ? (
            <div style={{ padding: '32px 12px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
              <Sparkles size={26} style={{ color: 'var(--color-forest)', margin: '0 auto 12px' }} />
              <h2 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-forest)' }}>
                Recognition breakdown appears here
              </h2>
              <p style={{ fontSize: '0.9rem', marginTop: '8px', maxWidth: '380px', marginInline: 'auto' }}>
                Once analyzed, you can rename dishes, adjust portion weights in grams, remove extra
                detections, or add items manually before saving.
              </p>
            </div>
          ) : analysis && !analysis.foodDetected && items.length === 0 ? (
            <div className="alert alert-warn" style={{ flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                <AlertTriangle size={18} />
                No recognizable food detected
              </div>
              <p style={{ fontSize: '0.9rem' }}>{analysis.message}</p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => setManualOpen(true)} className="btn btn-primary btn-sm">
                  <Plus size={14} /> Enter items manually
                </button>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="btn btn-secondary btn-sm">
                  Upload a clearer photo
                </button>
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <span className="eyebrow">NUTRITION BREAKDOWN</span>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    {analysis?.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRecalculateFromBackend}
                  disabled={recalculating || items.length === 0}
                  className="btn btn-secondary btn-sm"
                >
                  <RefreshCw size={14} className={recalculating ? 'spin' : ''} />
                  Recalculate
                </button>
              </div>

              {/* TOTALS SUMMARY STRIP */}
              <div
                className="card-muted"
                style={{
                  padding: '16px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                    Calories
                  </div>
                  <div className="num" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-forest)' }}>
                    {Math.round(totals.calories)} kcal
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                    Protein
                  </div>
                  <div className="num" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                    {totals.protein.toFixed(1)}g
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                    Carbs
                  </div>
                  <div className="num" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                    {totals.carbs.toFixed(1)}g
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                    Fat
                  </div>
                  <div className="num" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                    {totals.fat.toFixed(1)}g
                  </div>
                </div>
              </div>

              {/* IDENTIFIED FOOD ITEMS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <AnimatePresence>
                  {items.map((item, idx) => (
                    <motion.div
                      key={`${idx}-${item.nutritionSource || 'item'}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{
                        padding: '14px 16px',
                        borderRadius: '12px',
                        border: `1px solid ${item.uncertain ? 'var(--color-warning-border)' : 'var(--color-border)'}`,
                        background: item.uncertain ? '#FFFCF5' : 'var(--color-bg-primary)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px auto', gap: '10px', alignItems: 'center' }}>
                        <input
                          type="text"
                          className="input"
                          aria-label="Food name"
                          value={item.foodName}
                          onChange={(e) => updateItemField(idx, 'foodName', e.target.value)}
                        />
                        <div style={{ position: 'relative' }}>
                          <input
                            type="number"
                            min="1"
                            max="5000"
                            className="input num"
                            aria-label="Estimated weight in grams"
                            style={{ paddingRight: '26px' }}
                            value={item.estimatedWeightGrams}
                            onChange={(e) => updateItemField(idx, 'estimatedWeightGrams', e.target.value)}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              right: '10px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              fontSize: '0.8rem',
                              color: 'var(--color-text-secondary)',
                            }}
                          >
                            g
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="btn btn-ghost btn-sm"
                          aria-label={`Remove ${item.foodName}`}
                          style={{ color: 'var(--color-danger-text)' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                          {item.uncertain ? (
                            <span className="badge badge-warn">
                              <AlertTriangle size={12} /> Uncertain match · verify portion
                            </span>
                          ) : (
                            <span className="badge badge-sage num">
                              {Math.round((item.confidence || 0.85) * 100)}% confidence
                            </span>
                          )}
                          <span style={{ fontSize: '0.76rem', color: 'var(--color-text-secondary)' }}>
                            {item.nutritionSource}
                          </span>
                        </div>

                        <div className="num" style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-forest)' }}>
                          {item.calories} kcal · P {item.protein}g · C {item.carbs}g · F {item.fat}g
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => setManualOpen(true)}
                className="btn btn-ghost btn-sm"
                style={{ alignSelf: 'flex-start' }}
              >
                <Plus size={15} /> Add missing food item
              </button>

              {/* SAVE METADATA */}
              <div
                style={{
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: '16px',
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 0.8fr',
                  gap: '12px',
                }}
              >
                <div className="field">
                  <label htmlFor="save-meal-name">Meal label</label>
                  <input
                    id="save-meal-name"
                    type="text"
                    className="input"
                    value={mealName}
                    onChange={(e) => setMealName(e.target.value)}
                    placeholder="e.g. Home Lunch"
                  />
                </div>
                <div className="field">
                  <label htmlFor="save-meal-type">Meal slot</label>
                  <select
                    id="save-meal-type"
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
              </div>

              <div className="field">
                <label htmlFor="save-meal-notes">Optional notes</label>
                <input
                  id="save-meal-notes"
                  type="text"
                  className="input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preparation notes, restaurant, or satiety..."
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  fontSize: '0.8rem',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <Info size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  {analysis?.disclaimer ||
                    'Portion sizes and nutritional values are estimates based on visual cues and composition tables.'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSaveMeal}
                disabled={saving || items.length === 0}
                className="btn btn-primary btn-lg"
              >
                {saving ? <Loader2 size={17} className="spin" /> : <Save size={17} />}
                Save Meal to Nutrition Log
              </button>
            </>
          )}
        </div>
      </div>

      <ManualFoodModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        mode="append"
        onAddFoodItem={handleAddManualItem}
      />
    </div>
  );
}
