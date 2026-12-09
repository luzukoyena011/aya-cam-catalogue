import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  SlidersHorizontal,
  X,
  Check,
  Bookmark,
  BatteryCharging,
  Wifi,
  HardDrive,
  Wrench,
  Star,
  ShieldCheck,
  Signal,
  EyeOff,
  Camera,
  BookOpen,
  Sparkles,
  ArrowUpDown,
} from 'lucide-react';
import {
  CAMERAS,
  CATEGORY_META,
  SA_RETAILERS,
  PTA_EC_TIPS,
} from './data/cameraCatalogue';

// Format integer ZAR prices cleanly with tabular numerals.
const formatZar = (amount) =>
  `R${Number(amount || 0).toLocaleString('en-ZA', { maximumFractionDigits: 0 })}`;

// Produce one crisp power/battery token per camera card.
function getPowerToken(item) {
  if (item.batteryHours >= 9999) return 'Solar Unlimited';
  if (item.batteryHours >= 72) return `${Math.round(item.batteryHours / 24)}d Battery`;
  if (item.batteryHours > 0) return `${item.batteryHours}h Battery + USB`;
  return 'Plug-in 24/7';
}

// Map setup grade band to clean semantic token class.
function getGradeTokenClass(band) {
  if (band === 'A') return 'grade-a';
  if (band === 'B') return 'grade-b';
  return 'grade-c';
}

// Plain-English scenario shortcuts that cut choice overload immediately.
const SCENARIOS = [
  {
    id: 'stealth-wireless',
    title: 'Best Stealth (No Cords)',
    desc: 'Tiny battery cubes with zero dangling wires',
    icon: EyeOff,
  },
  {
    id: 'mains-off-4g',
    title: 'Mains & Wi-Fi Off (4G)',
    desc: 'Prepaid SA SIM + battery for Eskom or router cuts',
    icon: Signal,
  },
  {
    id: 'easy-budget',
    title: 'Easiest Under R750',
    desc: '4.5★+ plug-and-play picks ready in 5 mins',
    icon: Sparkles,
  },
  {
    id: 'hidden-object',
    title: 'Hidden Everyday Object',
    desc: 'Working clocks, multi-plugs, bulbs & speakers',
    icon: ShieldCheck,
  },
];

function CameraCard({ item, isSaved, onToggleSave, onInspect }) {
  const categoryLabel =
    item.category === 'stealth'
      ? 'Stealth'
      : item.category === 'classic'
      ? 'Classic CCTV'
      : 'Disguised';

  return (
    <article className="camera-card" data-testid={`camera-card-${item.id}`}>
      <div className="card-stage" onClick={() => onInspect(item)}>
        <img src={item.imageUrl} alt={item.name} loading="lazy" />
        <span className={`stage-pill ${item.hasLte ? 'lte' : ''}`}>
          {item.hasLte ? <Signal size={11} /> : null}
          {item.hasLte ? `${categoryLabel} · 4G SIM` : categoryLabel}
        </span>
        <button
          type="button"
          className={`stage-bookmark ${isSaved ? 'saved' : ''}`}
          aria-label={isSaved ? `Remove ${item.name} from compare` : `Save ${item.name} to compare`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(item.id);
          }}
        >
          {isSaved ? <Check size={14} /> : <Bookmark size={14} />}
        </button>
      </div>

      <div className="card-meta-top">
        <span>{item.store}</span>
        <span className="card-rating-inline">
          <Star size={12} fill="#f59e0b" color="#f59e0b" />
          {item.rating.toFixed(1)}
          <span style={{ color: '#6e6e73', fontWeight: 500 }}>
            ({item.reviewCount.toLocaleString('en-ZA')})
          </span>
        </span>
      </div>

      <h3 className="card-title" onClick={() => onInspect(item)}>
        {item.name}
      </h3>

      <div className="spec-tokens">
        <span className="spec-token">{getPowerToken(item)}</span>
        <span className="spec-token">
          {item.storageType === 'Built-in / Included SD'
            ? `64GB Incl.`
            : `${item.storageMaxGb}GB SD`}
        </span>
        <span className={`spec-token ${getGradeTokenClass(item.setupBand)}`}>
          Setup {item.setupGrade}
        </span>
      </div>

      <div className="card-price-row">
        <span className="card-price">{formatZar(item.price)}</span>
        {item.fromPdf && <span className="card-pdf-note">PDF Pick</span>}
      </div>

      <div className="card-cta-row">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-apple-primary"
        >
          Buy at {item.store} <ExternalLink size={13} />
        </a>
        <button
          type="button"
          className="btn-apple-secondary"
          onClick={() => onInspect(item)}
        >
          Details
        </button>
      </div>
    </article>
  );
}

function QuickLookSheet({ item, onClose, isSaved, onToggleSave }) {
  const [sheetTab, setSheetTab] = useState('specs');

  useEffect(() => {
    setSheetTab('specs');
  }, [item?.id]);

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet-modal"
        role="dialog"
        aria-modal="true"
        aria-label={item.name}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#0071e3', marginBottom: 4 }}>
              {item.subType} · Sourced in South Africa ({item.store})
            </div>
            <h2 style={{ margin: 0, fontSize: 22, letterSpacing: '-0.025em', lineHeight: 1.15 }}>
              {item.name}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close product details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sheet-hero">
          <div className="sheet-stage">
            <img src={item.imageUrl} alt={item.name} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums' }}>
                {formatZar(item.price)}
              </span>
              <span style={{ fontSize: 12.5, color: '#6e6e73' }}>
                SA range {item.priceRange}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, marginBottom: 12 }}>
              <Star size={14} fill="#f59e0b" color="#f59e0b" />
              <strong>{item.rating.toFixed(1)}</strong>
              <span style={{ color: '#6e6e73' }}>
                ({item.reviewCount.toLocaleString('en-ZA')} reviews · {item.reviewSource})
              </span>
            </div>

            <p style={{ margin: '0 0 16px', fontSize: 14, color: '#515154', lineHeight: 1.55 }}>
              {item.description}
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-apple-primary"
                style={{ flex: 1 }}
              >
                Go Directly to {item.store} <ExternalLink size={14} />
              </a>
              <button
                type="button"
                className={`btn-apple-secondary ${isSaved ? 'saved' : ''}`}
                onClick={() => onToggleSave(item.id)}
              >
                {isSaved ? <Check size={14} /> : <Bookmark size={14} />}
                {isSaved ? 'Saved to Compare' : 'Compare'}
              </button>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 18 }}>
          <div className="segmented-wrap">
            <button
              type="button"
              className={`seg-btn ${sheetTab === 'specs' ? 'active' : ''}`}
              onClick={() => setSheetTab('specs')}
            >
              Specs &amp; Setup Grade
            </button>
            <button
              type="button"
              className={`seg-btn ${sheetTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setSheetTab('reviews')}
            >
              Buyer Reviews ({item.reviews.length})
            </button>
          </div>
        </div>

        {sheetTab === 'specs' ? (
          <div>
            <div className="spec-tiles-grid">
              <div className="spec-tile">
                <div className="spec-tile-label">
                  <HardDrive size={13} /> Storage
                </div>
                <div className="spec-tile-value">
                  {item.storageType} (up to {item.storageMaxGb} GB)
                </div>
                <div className="spec-tile-sub">{item.storageSummary}</div>
              </div>

              <div className="spec-tile">
                <div className="spec-tile-label">
                  {item.hasLte ? <Signal size={13} /> : <Wifi size={13} />} Connectivity
                </div>
                <div className="spec-tile-value">{item.connectivity}</div>
                <div className="spec-tile-sub">{item.connectivitySummary}</div>
              </div>

              <div className="spec-tile">
                <div className="spec-tile-label">
                  <BatteryCharging size={13} /> Power &amp; Longevity
                </div>
                <div className="spec-tile-value">
                  {item.powerType} · {getPowerToken(item)}
                </div>
                <div className="spec-tile-sub">{item.batterySummary}</div>
              </div>

              <div className="spec-tile">
                <div className="spec-tile-label">
                  <Wrench size={13} /> Ease of Setup Grade
                </div>
                <div className="spec-tile-value">
                  Grade {item.setupGrade} ({item.setupScore}/10) · {item.setupTime}
                </div>
                <div className="spec-tile-sub">{item.setupSummary}</div>
              </div>
            </div>

            <div style={{ fontSize: 12.5, color: '#6e6e73', display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <span><strong>Resolution:</strong> {item.resolution}</span>
              <span><strong>App:</strong> {item.appName}</span>
              <span><strong>Night Vision:</strong> {item.invisibleIr ? '940 nm Invisible / Zero Glow' : 'Standard IR'}</span>
              {item.otherStores?.length > 0 && (
                <span><strong>Also in SA at:</strong> {item.otherStores.join(', ')}</span>
              )}
            </div>
          </div>
        ) : (
          <div className="review-list">
            {item.reviews.map((rev, idx) => (
              <div key={idx} className="review-item">
                <div style={{ marginBottom: 6 }}>
                  <span className={`review-pill ${rev.type}`}>
                    {rev.type === 'pro' ? 'Pro' : rev.type === 'con' ? 'Watch Out' : 'SA Tip'}
                  </span>
                  <strong style={{ fontSize: 12.5, color: '#515154' }}>{rev.author}</strong>
                </div>
                <div>{rev.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterDrawer({
  open,
  onClose,
  maxPrice,
  setMaxPrice,
  minPriceBound,
  maxPriceBound,
  minRating,
  setMinRating,
  highReviewsOnly,
  setHighReviewsOnly,
  selectedConnectivity,
  setSelectedConnectivity,
  selectedPower,
  setSelectedPower,
  selectedStorage,
  setSelectedStorage,
  selectedSetupBands,
  setSelectedSetupBands,
  invisibleIrOnly,
  setInvisibleIrOnly,
  resultCount,
  onReset,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const toggle = (list, setter, val) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Filter cameras"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h3>Refine Cameras</h3>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close filters">
            <X size={18} />
          </button>
        </div>

        <div className="filter-section">
          <div className="filter-heading">Max Budget (ZAR)</div>
          <div className="range-row">
            <span>{formatZar(minPriceBound)}</span>
            <span style={{ color: '#0071e3' }}>Up to {formatZar(maxPrice)}</span>
          </div>
          <input
            type="range"
            min={minPriceBound}
            max={maxPriceBound}
            step={50}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
          />
          <div className="pill-choice-row" style={{ marginTop: 10 }}>
            {[750, 1500, 2500, 3800, maxPriceBound]
              .filter((v, i, a) => v >= minPriceBound && v <= maxPriceBound && a.indexOf(v) === i)
              .map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`chip-btn ${maxPrice === preset ? 'active' : ''}`}
                  onClick={() => setMaxPrice(preset)}
                >
                  ≤ {formatZar(preset)}
                </button>
              ))}
          </div>
        </div>

        <div className="filter-section">
          <div className="filter-heading">Review Rating</div>
          <div className="pill-choice-row">
            {[
              { val: 0, label: 'Any' },
              { val: 4.5, label: '4.5★ & up' },
              { val: 4.0, label: '4.0★ & up' },
              { val: 3.5, label: '3.5★ & up' },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                className={`chip-btn ${minRating === opt.val ? 'active' : ''}`}
                onClick={() => setMinRating(opt.val)}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              className={`chip-btn ${highReviewsOnly ? 'active' : ''}`}
              onClick={() => setHighReviewsOnly(!highReviewsOnly)}
            >
              100+ Reviews
            </button>
          </div>
        </div>

        <div className="filter-section">
          <div className="filter-heading">Connectivity</div>
          <div className="pill-choice-row">
            {['Wi-Fi', '4G LTE', 'Wi-Fi + Ethernet'].map((c) => (
              <button
                key={c}
                type="button"
                className={`chip-btn ${selectedConnectivity.includes(c) ? 'active' : ''}`}
                onClick={() => toggle(selectedConnectivity, setSelectedConnectivity, c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-section">
          <div className="filter-heading">Power &amp; Battery</div>
          <div className="pill-choice-row">
            {['Battery', 'Battery + Solar', 'Battery + Plug', 'Pluggable'].map((p) => (
              <button
                key={p}
                type="button"
                className={`chip-btn ${selectedPower.includes(p) ? 'active' : ''}`}
                onClick={() => toggle(selectedPower, setSelectedPower, p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-section">
          <div className="filter-heading">Storage &amp; Stealth</div>
          <div className="pill-choice-row">
            {['MicroSD Slot', 'Built-in / Included SD'].map((s) => (
              <button
                key={s}
                type="button"
                className={`chip-btn ${selectedStorage.includes(s) ? 'active' : ''}`}
                onClick={() => toggle(selectedStorage, setSelectedStorage, s)}
              >
                {s}
              </button>
            ))}
            <button
              type="button"
              className={`chip-btn ${invisibleIrOnly ? 'active' : ''}`}
              onClick={() => setInvisibleIrOnly(!invisibleIrOnly)}
            >
              Zero-Glow 940 nm IR
            </button>
          </div>
        </div>

        <div className="filter-section">
          <div className="filter-heading">Ease of Setup Grade</div>
          <div className="pill-choice-row">
            {[
              { id: 'A', label: 'Grade A (Plug & Play)' },
              { id: 'B', label: 'Grade B (Easy Mount / SIM)' },
              { id: 'C', label: 'Grade C (Drilling / Wired)' },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                className={`chip-btn ${selectedSetupBands.includes(g.id) ? 'active' : ''}`}
                onClick={() => toggle(selectedSetupBands, setSelectedSetupBands, g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="drawer-footer">
          <button type="button" className="btn-apple-secondary" onClick={onReset}>
            Reset
          </button>
          <button type="button" className="btn-apple-primary" style={{ flex: 1 }} onClick={onClose}>
            Show {resultCount} Cameras
          </button>
        </div>
      </div>
    </div>
  );
}

function CompareDrawer({ open, items, onClose, onRemove, onInspect }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Shortlist compare"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h3>Compare ({items.length})</h3>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close shortlist">
            <X size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <p style={{ color: '#6e6e73', fontSize: 14, margin: 0 }}>
            Tap the bookmark icon on any camera card to compare price, reviews, battery life, and setup grade side by side.
          </p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="compare-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong style={{ fontSize: 14, lineHeight: 1.3 }}>{item.name}</strong>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  style={{ background: 'none', border: 'none', color: '#c92a2a', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                >
                  Remove
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                  {formatZar(item.price)}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                  ★ {item.rating.toFixed(1)} ({item.reviewCount})
                </span>
              </div>
              <div className="compare-grid">
                <div><strong>Network:</strong> {item.connectivity}</div>
                <div><strong>Power:</strong> {getPowerToken(item)}</div>
                <div><strong>Storage:</strong> {item.storageMaxGb} GB</div>
                <div><strong>Setup:</strong> Grade {item.setupGrade} ({item.setupTime})</div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-apple-primary"
                  style={{ flex: 1, height: 34, fontSize: 12.5 }}
                >
                  Buy at {item.store} <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  className="btn-apple-secondary"
                  style={{ height: 34, fontSize: 12.5 }}
                  onClick={() => {
                    onClose();
                    onInspect(item);
                  }}
                >
                  Reviews
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function GuideView({ onBack }) {
  return (
    <div className="guide-stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div className="hero-eyebrow">South Africa Playbook</div>
          <h1 className="hero-title" style={{ marginBottom: 4 }}>Pretoria → Eastern Cape Setup Guide</h1>
          <p className="hero-subtitle">
            Six practical steps before leaving home, plus every verified South African store we source from.
          </p>
        </div>
        <button type="button" className="btn-apple-secondary" onClick={onBack}>
          Back to Cameras
        </button>
      </div>

      <div className="guide-surface">
        <h2>Before You Travel Checklist</h2>
        <p className="guide-sub">Distilled from the AYA indoor camera brief for reliable remote monitoring across provinces.</p>
        <div className="tips-bento">
          {PTA_EC_TIPS.map((tip) => (
            <div key={tip.title} className="tip-tile">
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{tip.title}</div>
              <div style={{ color: '#515154' }}>{tip.body}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="guide-surface">
        <h2>Wi-Fi + Router Mini-UPS vs. 4G LTE SIM Camera</h2>
        <p className="guide-sub">Pick Wi-Fi if your fibre stays powered; pick 4G LTE if you switch off the DB board.</p>
        <div style={{ overflowX: 'auto' }}>
          <table className="clean-table">
            <thead>
              <tr>
                <th>Factor</th>
                <th>Wi-Fi + Router Mini-UPS</th>
                <th>4G LTE SIM Battery Camera</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Upfront SA Cost</strong></td>
                <td>R1,050 – R2,200 (camera + mini-UPS)</td>
                <td>R1,379 – R3,000+ (camera + prepaid SIM)</td>
              </tr>
              <tr>
                <td><strong>Monthly Cost</strong></td>
                <td><strong>R0 extra</strong> on existing home fibre</td>
                <td><strong>R50 – R150/mo</strong> prepaid data (1–3 GB)</td>
              </tr>
              <tr>
                <td><strong>Mains Off / Load-Shedding</strong></td>
                <td>4–7 hrs per outage on LiFePO4 mini-UPS</td>
                <td><strong>30–210 days</strong> (or unlimited with solar)</td>
              </tr>
              <tr>
                <td><strong>Sabotage Resistance</strong></td>
                <td>Medium — unplugging router stops live alerts</td>
                <td><strong>High</strong> — completely independent of home wiring</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="guide-surface">
        <h2>Verified South African Retailers</h2>
        <p className="guide-sub">All 36 cameras in this catalogue ship locally in ZAR — zero overseas import friction.</p>
        <div style={{ overflowX: 'auto' }}>
          <table className="clean-table">
            <thead>
              <tr>
                <th>Store</th>
                <th>Specialty</th>
                <th>Price Range</th>
                <th>Location &amp; Warranty</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {SA_RETAILERS.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.focus}</td>
                  <td style={{ whiteSpace: 'nowrap' }}><strong>{s.typicalRange}</strong></td>
                  <td>
                    <div>{s.location}</div>
                    <div style={{ fontSize: 12, color: '#6e6e73' }}>{s.warranty}</div>
                  </td>
                  <td>
                    <a
                      href={s.searchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#0071e3', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      Visit <ExternalLink size={12} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('shop');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeScenario, setActiveScenario] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(CATEGORY_META.all.defaultMaxBudget);
  const [minRating, setMinRating] = useState(0);
  const [highReviewsOnly, setHighReviewsOnly] = useState(false);
  const [selectedConnectivity, setSelectedConnectivity] = useState([]);
  const [selectedPower, setSelectedPower] = useState([]);
  const [selectedStorage, setSelectedStorage] = useState([]);
  const [selectedSetupBands, setSelectedSetupBands] = useState([]);
  const [loadSheddingOnly, setLoadSheddingOnly] = useState(false);
  const [invisibleIrOnly, setInvisibleIrOnly] = useState(false);
  const [pdfOnly, setPdfOnly] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [inspectItem, setInspectItem] = useState(null);

  const catMeta = CATEGORY_META[activeCategory] || CATEGORY_META.all;

  const counts = useMemo(() => ({
    all: CAMERAS.length,
    stealth: CAMERAS.filter((c) => c.category === 'stealth').length,
    classic: CAMERAS.filter((c) => c.category === 'classic').length,
    disguised: CAMERAS.filter((c) => c.category === 'disguised').length,
  }), []);

  const resetAll = () => {
    setActiveScenario(null);
    setSearchQuery('');
    setMaxPrice(CATEGORY_META.all.defaultMaxBudget);
    setMinRating(0);
    setHighReviewsOnly(false);
    setSelectedConnectivity([]);
    setSelectedPower([]);
    setSelectedStorage([]);
    setSelectedSetupBands([]);
    setLoadSheddingOnly(false);
    setInvisibleIrOnly(false);
    setPdfOnly(false);
    setSortBy('recommended');
  };

  const handleCategoryChange = (catId) => {
    setView('shop');
    setActiveScenario(null);
    setActiveCategory(catId);
    setMaxPrice((CATEGORY_META[catId] || CATEGORY_META.all).defaultMaxBudget);
  };

  // Apply one-tap guided scenarios so non-technical buyers skip manual filtering.
  const handleScenarioClick = (scenarioId) => {
    if (activeScenario === scenarioId) {
      resetAll();
      setActiveCategory('all');
      return;
    }
    resetAll();
    setView('shop');
    setActiveScenario(scenarioId);
    if (scenarioId === 'stealth-wireless') {
      setActiveCategory('stealth');
      setLoadSheddingOnly(true);
      setMaxPrice(CATEGORY_META.stealth.defaultMaxBudget);
      setSortBy('battery-desc');
    } else if (scenarioId === 'mains-off-4g') {
      setActiveCategory('all');
      setSelectedConnectivity(['4G LTE']);
      setSortBy('lte-first');
    } else if (scenarioId === 'easy-budget') {
      setActiveCategory('all');
      setMaxPrice(750);
      setMinRating(4.5);
      setSelectedSetupBands(['A']);
      setSortBy('rating-desc');
    } else if (scenarioId === 'hidden-object') {
      setActiveCategory('disguised');
      setMaxPrice(CATEGORY_META.disguised.defaultMaxBudget);
      setSortBy('setup-desc');
    }
  };

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (maxPrice < catMeta.maxPrice) n += 1;
    if (minRating > 0) n += 1;
    if (highReviewsOnly) n += 1;
    if (selectedConnectivity.length) n += selectedConnectivity.length;
    if (selectedPower.length) n += selectedPower.length;
    if (selectedStorage.length) n += selectedStorage.length;
    if (selectedSetupBands.length) n += selectedSetupBands.length;
    if (loadSheddingOnly) n += 1;
    if (invisibleIrOnly) n += 1;
    if (pdfOnly) n += 1;
    return n;
  }, [
    maxPrice,
    catMeta.maxPrice,
    minRating,
    highReviewsOnly,
    selectedConnectivity,
    selectedPower,
    selectedStorage,
    selectedSetupBands,
    loadSheddingOnly,
    invisibleIrOnly,
    pdfOnly,
  ]);

  const filteredCameras = useMemo(() => {
    return CAMERAS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (item.price > maxPrice) return false;
      if (item.rating < minRating) return false;
      if (highReviewsOnly && item.reviewCount < 100) return false;
      if (loadSheddingOnly && !item.loadSheddingSafe) return false;
      if (invisibleIrOnly && !item.invisibleIr) return false;
      if (pdfOnly && !item.fromPdf) return false;
      if (selectedConnectivity.length > 0 && !selectedConnectivity.includes(item.connectivity)) {
        return false;
      }
      if (selectedPower.length > 0 && !selectedPower.includes(item.powerType)) return false;
      if (selectedStorage.length > 0 && !selectedStorage.includes(item.storageType)) return false;
      if (selectedSetupBands.length > 0 && !selectedSetupBands.includes(item.setupBand)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.name} ${item.brand} ${item.store} ${item.subType} ${item.connectivity} ${item.powerType} ${item.storageSummary} ${item.batterySummary} ${item.setupGrade}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'recommended') {
        if (b.fromPdf !== a.fromPdf) return b.fromPdf ? 1 : -1;
        return b.rating - a.rating || a.price - b.price;
      }
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating-desc') return b.rating - a.rating || b.reviewCount - a.reviewCount;
      if (sortBy === 'reviews-desc') return b.reviewCount - a.reviewCount;
      if (sortBy === 'setup-desc') return b.setupScore - a.setupScore || a.price - b.price;
      if (sortBy === 'battery-desc') return b.batteryHours - a.batteryHours || b.rating - a.rating;
      if (sortBy === 'storage-desc') return b.storageMaxGb - a.storageMaxGb || b.rating - a.rating;
      if (sortBy === 'lte-first') {
        if (b.hasLte !== a.hasLte) return b.hasLte ? 1 : -1;
        return b.batteryHours - a.batteryHours;
      }
      return a.price - b.price;
    });
  }, [
    activeCategory,
    maxPrice,
    minRating,
    highReviewsOnly,
    loadSheddingOnly,
    invisibleIrOnly,
    pdfOnly,
    selectedConnectivity,
    selectedPower,
    selectedStorage,
    selectedSetupBands,
    searchQuery,
    sortBy,
  ]);

  const savedItems = useMemo(
    () => CAMERAS.filter((c) => savedIds.includes(c.id)),
    [savedIds]
  );

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div>
      {/* Single translucent Apple navigation bar */}
      <header className="apple-nav">
        <div className="apple-nav-inner">
          <button
            type="button"
            className="brand-mark"
            onClick={() => {
              setView('shop');
              handleCategoryChange('all');
            }}
          >
            <Camera size={20} />
            <span>CamAlot</span>
            <span className="brand-badge">ZA</span>
          </button>

          <div className="nav-search">
            <Search size={15} color="#6e6e73" />
            <input
              type="text"
              placeholder="Search EZVIZ, Tapo, 4G SIM, clock, smoke detector..."
              value={searchQuery}
              onChange={(e) => {
                setView('shop');
                setSearchQuery(e.target.value);
              }}
            />
            {searchQuery && (
              <button
                type="button"
                className="nav-clear-btn"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <X size={11} />
              </button>
            )}
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className={`nav-pill-btn ${view === 'guide' ? 'active' : ''}`}
              onClick={() => setView(view === 'guide' ? 'shop' : 'guide')}
            >
              <BookOpen size={14} />
              PTA→EC Guide
            </button>
            <button
              type="button"
              className="nav-pill-btn"
              onClick={() => setCompareOpen(true)}
            >
              <Bookmark size={14} />
              Compare
              {savedIds.length > 0 && <span className="nav-count-dot">{savedIds.length}</span>}
            </button>
          </div>
        </div>
      </header>

      <main className="page-shell">
        {view === 'guide' ? (
          <GuideView onBack={() => setView('shop')} />
        ) : (
          <>
            {/* Calm Apple Store Hero + Segmented Category Switcher */}
            <section className="hero-section">
              <div>
                <div className="hero-eyebrow">South Africa Indoor Security · 36 Local Options</div>
                <h1 className="hero-title">Find the right camera without the guesswork.</h1>
                <p className="hero-subtitle">
                  Start with a situation below, or switch between Stealth, Classic CCTV, and Disguised cameras sourced locally in ZAR.
                </p>
              </div>

              <div className="segmented-wrap" role="tablist" aria-label="Camera categories">
                {[
                  { id: 'all', label: 'All', count: counts.all },
                  { id: 'stealth', label: 'STEALTH', count: counts.stealth },
                  { id: 'classic', label: 'Classic CCTV', count: counts.classic },
                  { id: 'disguised', label: 'Disguised', count: counts.disguised },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === tab.id}
                    className={`seg-btn ${activeCategory === tab.id ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(tab.id)}
                  >
                    {tab.label}
                    <span className="seg-count">{tab.count}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* 4 Plain-English Quick Match Scenarios */}
            <section className="scenarios-grid" aria-label="Quick match scenarios">
              {SCENARIOS.map((sc) => {
                const Icon = sc.icon;
                const active = activeScenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    className={`scenario-card ${active ? 'active' : ''}`}
                    onClick={() => handleScenarioClick(sc.id)}
                  >
                    <div className="scenario-icon">
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="scenario-title">{sc.title}</div>
                      <div className="scenario-desc">{sc.desc}</div>
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Single Clean Filter & Sort Toolbar */}
            <div className="toolbar">
              <div className="quick-pills">
                <button
                  type="button"
                  className={`chip-btn ${filterDrawerOpen || activeFilterCount > 0 ? 'active' : ''}`}
                  onClick={() => setFilterDrawerOpen(true)}
                >
                  <SlidersHorizontal size={13} />
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </button>

                <button
                  type="button"
                  className={`chip-btn ${minRating >= 4.5 ? 'active' : ''}`}
                  onClick={() => {
                    setActiveScenario(null);
                    setMinRating(minRating >= 4.5 ? 0 : 4.5);
                  }}
                >
                  <Star size={12} /> 4.5★+ Reviews
                </button>

                <button
                  type="button"
                  className={`chip-btn ${selectedConnectivity.includes('4G LTE') ? 'active' : ''}`}
                  onClick={() => {
                    setActiveScenario(null);
                    setSelectedConnectivity((prev) =>
                      prev.includes('4G LTE')
                        ? prev.filter((x) => x !== '4G LTE')
                        : [...prev, '4G LTE']
                    );
                  }}
                >
                  <Signal size={12} /> 4G SIM
                </button>

                <button
                  type="button"
                  className={`chip-btn ${loadSheddingOnly ? 'active' : ''}`}
                  onClick={() => {
                    setActiveScenario(null);
                    setLoadSheddingOnly(!loadSheddingOnly);
                  }}
                >
                  <BatteryCharging size={12} /> Battery Safe
                </button>

                <button
                  type="button"
                  className={`chip-btn ${selectedSetupBands.includes('A') ? 'active' : ''}`}
                  onClick={() => {
                    setActiveScenario(null);
                    setSelectedSetupBands((prev) =>
                      prev.includes('A') ? prev.filter((x) => x !== 'A') : [...prev, 'A']
                    );
                  }}
                >
                  <Wrench size={12} /> Grade A Setup
                </button>

                <button
                  type="button"
                  className={`chip-btn ${pdfOnly ? 'active' : ''}`}
                  onClick={() => {
                    setActiveScenario(null);
                    setPdfOnly(!pdfOnly);
                  }}
                >
                  PDF Picks
                </button>

                {(activeFilterCount > 0 || searchQuery || activeScenario) && (
                  <button type="button" className="chip-reset" onClick={resetAll}>
                    Clear
                  </button>
                )}
              </div>

              <div className="toolbar-right">
                <span className="result-meta">
                  <strong>{filteredCameras.length}</strong> of {CAMERAS.length}
                </span>
                <label className="sort-pill" htmlFor="sort-select">
                  <ArrowUpDown size={13} />
                  <select
                    id="sort-select"
                    aria-label="Sort cameras"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="recommended">Recommended</option>
                    <option value="rating-desc">Highest Rated</option>
                    <option value="reviews-desc">Most Reviewed</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="setup-desc">Ease of Setup (A+ First)</option>
                    <option value="battery-desc">Battery Life (Longest)</option>
                    <option value="storage-desc">Storage Capacity (Max SD)</option>
                    <option value="lte-first">4G LTE SIM First</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Clean Apple Product Grid */}
            {filteredCameras.length === 0 ? (
              <div className="empty-surface">
                <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>No cameras match these filters</h3>
                <p style={{ margin: '0 0 16px', fontSize: 14, color: '#6e6e73' }}>
                  Reset your filters or raise the ZAR budget to see all matching South African options.
                </p>
                <button type="button" className="btn-apple-primary" onClick={resetAll}>
                  Show All Cameras
                </button>
              </div>
            ) : (
              <section className="product-grid" aria-label="Camera catalogue">
                {filteredCameras.map((item) => (
                  <CameraCard
                    key={item.id}
                    item={item}
                    isSaved={savedIds.includes(item.id)}
                    onToggleSave={toggleSave}
                    onInspect={setInspectItem}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>

      <FilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        maxPrice={maxPrice}
        setMaxPrice={(v) => {
          setActiveScenario(null);
          setMaxPrice(v);
        }}
        minPriceBound={catMeta.minPrice}
        maxPriceBound={catMeta.maxPrice}
        minRating={minRating}
        setMinRating={(v) => {
          setActiveScenario(null);
          setMinRating(v);
        }}
        highReviewsOnly={highReviewsOnly}
        setHighReviewsOnly={(v) => {
          setActiveScenario(null);
          setHighReviewsOnly(v);
        }}
        selectedConnectivity={selectedConnectivity}
        setSelectedConnectivity={(v) => {
          setActiveScenario(null);
          setSelectedConnectivity(v);
        }}
        selectedPower={selectedPower}
        setSelectedPower={(v) => {
          setActiveScenario(null);
          setSelectedPower(v);
        }}
        selectedStorage={selectedStorage}
        setSelectedStorage={(v) => {
          setActiveScenario(null);
          setSelectedStorage(v);
        }}
        selectedSetupBands={selectedSetupBands}
        setSelectedSetupBands={(v) => {
          setActiveScenario(null);
          setSelectedSetupBands(v);
        }}
        invisibleIrOnly={invisibleIrOnly}
        setInvisibleIrOnly={(v) => {
          setActiveScenario(null);
          setInvisibleIrOnly(v);
        }}
        resultCount={filteredCameras.length}
        onReset={resetAll}
      />

      <CompareDrawer
        open={compareOpen}
        items={savedItems}
        onClose={() => setCompareOpen(false)}
        onRemove={toggleSave}
        onInspect={setInspectItem}
      />

      <QuickLookSheet
        item={inspectItem}
        onClose={() => setInspectItem(null)}
        isSaved={inspectItem ? savedIds.includes(inspectItem.id) : false}
        onToggleSave={toggleSave}
      />
    </div>
  );
}
