import React, { useState, useEffect, useMemo } from 'react';

// ─── Ragnar NWP 2026 Tracker ────────────────────────────────────

const DEFAULT_LEGS = [
  { n: 1,  miles: 8.30, diff: 'Hard',      van: 1, runner: 1  },
  { n: 2,  miles: 6.23, diff: 'Hard',      van: 1, runner: 2  },
  { n: 3,  miles: 8.98, diff: 'Very Hard', van: 1, runner: 3  },
  { n: 4,  miles: 3.85, diff: 'Easy',      van: 1, runner: 4  },
  { n: 5,  miles: 2.68, diff: 'Easy',      van: 1, runner: 5  },
  { n: 6,  miles: 3.79, diff: 'Easy',      van: 1, runner: 6  },
  { n: 7,  miles: 7.35, diff: 'Hard',      van: 2, runner: 7  },
  { n: 8,  miles: 2.69, diff: 'Easy',      van: 2, runner: 8  },
  { n: 9,  miles: 9.92, diff: 'Very Hard', van: 2, runner: 9  },
  { n: 10, miles: 6.20, diff: 'Hard',      van: 2, runner: 10 },
  { n: 11, miles: 5.04, diff: 'Moderate',  van: 2, runner: 11 },
  { n: 12, miles: 4.24, diff: 'Moderate',  van: 2, runner: 12 },
  { n: 13, miles: 4.42, diff: 'Moderate',  van: 1, runner: 1  },
  { n: 14, miles: 3.98, diff: 'Moderate',  van: 1, runner: 2  },
  { n: 15, miles: 6.61, diff: 'Hard',      van: 1, runner: 3  },
  { n: 16, miles: 4.04, diff: 'Moderate',  van: 1, runner: 4  },
  { n: 17, miles: 7.60, diff: 'Moderate',  van: 1, runner: 5  },
  { n: 18, miles: 10.1, diff: 'Very Hard', van: 1, runner: 6  },
  { n: 19, miles: 5.59, diff: 'Moderate',  van: 2, runner: 7  },
  { n: 20, miles: 2.77, diff: 'Easy',      van: 2, runner: 8  },
  { n: 21, miles: 2.00, diff: 'Easy',      van: 2, runner: 9  },
  { n: 22, miles: 9.81, diff: 'Very Hard', van: 2, runner: 10 },
  { n: 23, miles: 3.06, diff: 'Easy',      van: 2, runner: 11 },
  { n: 24, miles: 5.94, diff: 'Hard',      van: 2, runner: 12 },
  { n: 25, miles: 3.19, diff: 'Easy',      van: 1, runner: 1  },
  { n: 26, miles: 3.70, diff: 'Moderate',  van: 1, runner: 2  },
  { n: 27, miles: 3.02, diff: 'Easy',      van: 1, runner: 3  },
  { n: 28, miles: 3.18, diff: 'Easy',      van: 1, runner: 4  },
  { n: 29, miles: 7.90, diff: 'Hard',      van: 1, runner: 5  },
  { n: 30, miles: 6.11, diff: 'Hard',      van: 1, runner: 6  },
  { n: 31, miles: 6.31, diff: 'Hard',      van: 2, runner: 7  },
  { n: 32, miles: 7.78, diff: 'Very Hard', van: 2, runner: 8  },
  { n: 33, miles: 6.76, diff: 'Hard',      van: 2, runner: 9  },
  { n: 34, miles: 5.66, diff: 'Hard',      van: 2, runner: 10 },
  { n: 35, miles: 3.55, diff: 'Easy',      van: 2, runner: 11 },
  { n: 36, miles: 5.16, diff: 'Moderate',  van: 2, runner: 12 },
];

const DEFAULT_RUNNERS = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1, name: `Runner ${i + 1}`, paceSec: 450, van: i < 6 ? 1 : 2,
}));

const DEFAULT_DIFF_ADJ = { Easy: -0.02, Moderate: 0.00, Hard: 0.05, 'Very Hard': 0.10 };
const DEFAULT_FATIGUE   = [0, 0.02, 0.04];

const DIFF_STYLE = {
  Easy:        { bg: '#d8f0e4', fg: '#1a6b3a', border: '#90d0a8' },
  Moderate:    { bg: '#ddeaf8', fg: '#1a4f8a', border: '#88b8e8' },
  Hard:        { bg: '#fde8d0', fg: '#8a4010', border: '#e0a870' },
  'Very Hard': { bg: '#fde0e0', fg: '#8a1818', border: '#e08888' },
};

const LEG_META = {
   1:{van:'Full',night:false}, 2:{van:'Partial',night:false}, 3:{van:'None',night:false},
   4:{van:'Full',night:false}, 5:{van:'None',night:false},    6:{van:'Partial',night:false},
   7:{van:'Partial',night:false}, 8:{van:'Partial',night:false}, 9:{van:'Partial',night:true},
  10:{van:'Partial',night:true}, 11:{van:'None',night:true}, 12:{van:'Partial',night:true},
  13:{van:'Full',night:true},  14:{van:'Full',night:true},   15:{van:'Full',night:true},
  16:{van:'None',night:true},  17:{van:'Partial',night:true},18:{van:'Partial',night:true},
  19:{van:'Partial',night:true},20:{van:'Full',night:true},  21:{van:'Full',night:true},
  22:{van:'Partial',night:true},23:{van:'None',night:true},  24:{van:'Partial',night:true},
  25:{van:'Full',night:false}, 26:{van:'Full',night:false},  27:{van:'Full',night:false},
  28:{van:'Full',night:false}, 29:{van:'Partial',night:false},30:{van:'Partial',night:false},
  31:{van:'Partial',night:false},32:{van:'Partial',night:false},33:{van:'Partial',night:false},
  34:{van:'Full',night:false}, 35:{van:'Partial',night:false},36:{van:'None',night:false},
};

const MAJOR_EXCHANGE_NAMES = {
  6: 'Whatcom Community College', 12: 'Burlington-Edison High School',
  18: 'Swinomish Casino & Lodge', 24: 'Oak Harbor High School', 30: 'Coupeville High School',
};

// ─── Resource data (from 2026 runner packet, last updated May 4) ────
// Race Command: text 661-RAGNAR1 (661-724-6271). Night-time hours 8 PM – 6 AM.
const RACE_COMMAND = {
  phone: '661-724-6271',
  pretty: '661-RAGNAR1',
  hours: 'Night-time gear required 8 PM – 6 AM',
};

// Water refill stations: list of {leg, where} where leg can be 'Start',
// 'Finish', a leg number string ("Leg 1"), or an exchange ("Exchange 6").
const WATER_REFILL = [
  { where: 'Start Line',                  detail: 'Peace Arch State Park' },
  { where: 'Leg 1',                       detail: '2.4 mi & 5.9 mi into leg' },
  { where: 'Leg 2',                       detail: '3.9 mi into leg' },
  { where: 'Leg 3',                       detail: '3.2 mi, 6.1 mi & 7.7 mi into leg' },
  { where: 'Exchange 6',                  detail: 'Whatcom Community College' },
  { where: 'Leg 7',                       detail: '3.4 mi & 6.1 mi (public fountain)' },
  { where: 'Leg 9',                       detail: '3.0 mi & 7.4 mi into leg' },
  { where: 'Leg 10',                      detail: '3.1 mi into leg' },
  { where: 'Exchange 12',                 detail: 'Burlington-Edison High School' },
  { where: 'Leg 15',                      detail: '4.0 mi into leg' },
  { where: 'Leg 17',                      detail: '4.8 mi into leg' },
  { where: 'Leg 18',                      detail: '4.5 mi into leg' },
  { where: 'Exchange 18',                 detail: 'Swinomish Casino & Lodge' },
  { where: 'Leg 22',                      detail: '3.1 mi & 7.8 mi into leg' },
  { where: 'Leg 24',                      detail: '3.1 mi into leg' },
  { where: 'Exchange 24',                 detail: 'Oak Harbor High School' },
  { where: 'Leg 29',                      detail: '2.6 mi & 5.18 mi into leg' },
  { where: 'Leg 30',                      detail: '2.8 mi into leg' },
  { where: 'Exchange 30',                 detail: 'Coupeville High School' },
  { where: 'Leg 31',                      detail: '2.75 mi into leg' },
  { where: 'Leg 32',                      detail: '3.5 mi into leg' },
  { where: 'Leg 33',                      detail: '4.7 mi into leg' },
  { where: 'Leg 34',                      detail: '2.7 mi into leg' },
  { where: 'Leg 36',                      detail: '2.2 mi into leg' },
  { where: 'Finish Line',                 detail: 'Whidbey Island Fairgrounds' },
];

// On-course amenities at major exchanges
const AMENITIES = [
  { where: 'Start Line',  amenities: ['Water refill'] },
  { where: 'Exchange 6',  amenities: ['T-shirt pickup', 'Ragnar merch tent', "Nature's Bakery Cafe", 'Water refill', 'Medic tent'] },
  { where: 'Exchange 12', amenities: ['Indoor sleeping', 'Outdoor sleeping', 'Indoor showers', 'Indoor restrooms'] },
  { where: 'Exchange 16', amenities: ['Snowgoose Produce Stand (ice cream)'] },
  { where: 'Exchange 18', amenities: ['Outdoor sleeping', 'Indoor sleeping', 'Seven restaurants on-site'] },
  { where: 'Exchange 24', amenities: ['Seattle Espresso Cart (2:00 AM – 8:30 AM)', 'Indoor sleeping', 'Outdoor sleeping', 'Indoor showers', 'Indoor bathrooms'] },
  { where: 'Exchange 30', amenities: ['Indoor sleeping', 'Outdoor sleeping', 'Indoor showers', 'Indoor restrooms'] },
  { where: 'Finish Line', amenities: ['Beer Garden (one free beer per runner — Diamond Knot Brewery)', 'Free pizza from Papa Johns', 'Free massage for runners', 'Recovery zone', 'Ragnar merch tent', 'Water refill'] },
];

// ─── Helpers ────────────────────────────────────────────────────
const secToPace = (sec) => {
  const m = Math.floor(sec / 60), s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};
const parsePace = (str) => {
  if (!str?.trim()) return null;
  const parts = str.trim().replace(/\./g, ':').split(':').map(p => parseInt(p, 10));
  if (parts.some(isNaN)) return null;
  return parts.length === 1 ? parts[0] * 60 : parts.length === 2 ? parts[0] * 60 + parts[1] : null;
};
const formatDuration = (sec) => {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.round(sec % 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(s).padStart(2, '0')}s`;
};
const formatClock = (d) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
const formatDay   = (d, start) => {
  const n = Math.floor((d - start) / 86400000);
  return n === 0 ? 'Fri Jul 10' : n === 1 ? 'Sat Jul 11' : `Day ${n + 1}`;
};
const predictLegSeconds = (runner, leg, idx, override, diffAdj, fatigue) => {
  if (override != null) return override * leg.miles;
  return runner.paceSec * (1 + (diffAdj[leg.diff] ?? 0) + (fatigue[idx] ?? 0)) * leg.miles;
};
const formulaPace = (runner, leg, idx, diffAdj, fatigue) =>
  runner.paceSec * (1 + (diffAdj[leg.diff] ?? 0) + (fatigue[idx] ?? 0));
const estimateStartTime = (avgSec) => {
  const p = avgSec / 60;
  const min = Math.round(Math.max(0, Math.min(600, (14 - p) * 75)) / 30) * 30;
  const total = 5 * 60 + min;
  return `2026-07-10T${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

// ─── Storage (SheetDB-backed shared state) ──────────────────────
// Strategy: append a new row on every save; read the most recent row on load.
// This gives "last write wins" semantics with no audit trail (Sheet rows pile
// up, but we only ever read the latest). Periodic Sheet trim is fine if it
// gets unwieldy — it won't for a 24-hour race.
const SHEETDB_URL = import.meta.env.VITE_SHEETDB_URL;

const loadState = async () => {
  if (!SHEETDB_URL) {
    console.warn('VITE_SHEETDB_URL not set — running in local-only mode');
    return null;
  }
  try {
    // Fetch all rows; SheetDB returns them in sheet order (oldest → newest).
    // We grab the last one. Cache-bust to force fresh data on each load.
    const res = await fetch(`${SHEETDB_URL}?_=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    if (!rows.length) return null;
    const latest = rows[rows.length - 1];
    return latest.state ? JSON.parse(latest.state) : null;
  } catch (e) {
    console.error('loadState failed:', e);
    return null;
  }
};

const saveState = async (state) => {
  if (!SHEETDB_URL) return;
  try {
    await fetch(SHEETDB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: {
          state: JSON.stringify(state),
          updated_at: new Date().toISOString(),
        },
      }),
    });
  } catch (e) {
    console.error('saveState failed:', e);
  }
};

// Clear all rows in the sheet (used by "Reset all data")
const clearState = async () => {
  if (!SHEETDB_URL) return;
  try {
    await fetch(`${SHEETDB_URL}/all`, { method: 'DELETE' });
  } catch (e) {
    console.error('clearState failed:', e);
  }
};

// ─── Design tokens — warm light palette ─────────────────────────
// Page = warm paper. Cards = white. Stat insets = soft cream.
// This gives clear visual hierarchy and proper text contrast, while
// keeping the warm editorial character via the page bg + accent gold.
const T = {
  // Backgrounds — distinct steps for hierarchy
  page:     '#f4ede0',   // warm paper page bg
  bg:       '#ffffff',   // white card surface
  surf:     '#faf3e3',   // soft cream — stat card insets, row highlights
  input:    '#ffffff',   // form inputs match cards
  // Text — proper contrast on white/cream
  text:     '#1f1610',   // near-black warm — readable as ink
  sub:      '#6e5f4d',   // medium brown — secondary
  hint:     '#a09584',   // muted tan — labels & fine print
  // Borders — subtle, not muddy
  border:   '#e8dcc4',   // soft cream border
  borderMd: '#cfbf9e',   // medium tan
  // Accent
  gold:     '#a07010',   // amber gold — accent
  goldBg:   '#fdf3d8',   // gold-tinted bg ("up next" card)
  goldBdr:  '#e0c060',   // gold border
  // Van colors
  van1:     '#a07010',
  van1Bg:   '#fdf3d8',
  van2:     '#1e5f9a',
  van2Bg:   '#deeaf8',
  // Difficulty badges
  easyBg:   '#d8f0e4',  easyFg:   '#1a6b3a',  easyBdr:  '#90d0a8',
  modBg:    '#ddeaf8',  modFg:    '#1a4f8a',  modBdr:   '#88b8e8',
  hardBg:   '#fde8d0',  hardFg:   '#8a4010',  hardBdr:  '#e0a870',
  vhBg:     '#fde0e0',  vhFg:     '#8a1818',  vhBdr:    '#e08888',
  // Status
  actual:   '#1a6b3a',  actualBg:  '#d8f0e4',
  proj:     '#8a5010',  projBg:    '#fde8d0',
  est:      '#6a5e4e',  estBg:     '#ede4d0',
  // Night badge
  nightFg:  '#1a4f8a',  nightBg:  '#ddeaf8',  nightBdr: '#88b8e8',
  // Typography
  mono:     '"JetBrains Mono", "Fira Mono", monospace',
  serif:    '"Fraunces", Georgia, serif',
  rMd:      '6px',
  rLg:      '10px',
};

// ─── Atoms ──────────────────────────────────────────────────────
const TabBtn = ({ active, onClick, children }) => (
  <button onClick={onClick} style={{
    background: active ? T.gold : T.bg,
    color: active ? '#fff8ee' : T.sub,
    border: `1px solid ${active ? T.gold : T.border}`,
    padding: '8px 16px', fontFamily: T.mono, fontSize: '11px', fontWeight: 600,
    letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', borderRadius: T.rMd,
    transition: 'all 0.1s',
  }}>{children}</button>
);

const Card = ({ children, style = {} }) => (
  <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: T.rLg, padding: '16px 20px', ...style }}>
    {children}
  </div>
);

const Surf = ({ children, style = {} }) => (
  <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: T.rLg, padding: '16px 20px', ...style }}>
    {children}
  </div>
);

const Lbl = ({ children, style = {} }) => (
  <div style={{ fontFamily: T.mono, fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.hint, marginBottom: '6px', ...style }}>{children}</div>
);

const StatCard = ({ label, value, sub, color }) => (
  <Surf>
    <Lbl>{label}</Lbl>
    <div style={{ fontFamily: T.serif, fontSize: '26px', fontWeight: 600, color: color || T.text, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{value}</div>
    {sub && <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub, marginTop: '6px' }}>{sub}</div>}
  </Surf>
);

const StatusPill = ({ status }) => {
  const map = {
    estimated: { bg: T.estBg,   color: T.est    },
    projected: { bg: T.projBg,  color: T.proj   },
    actual:    { bg: T.actualBg,color: T.actual  },
  };
  const s = map[status] || map.estimated;
  return (
    <span style={{ fontFamily: T.mono, fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', background: s.bg, color: s.color, padding: '2px 7px', borderRadius: T.rMd }}>
      {status}
    </span>
  );
};

const VanBadge = ({ support }) => {
  const map = {
    Full:    { bg: T.actualBg, color: T.actual, label: 'Full'    },
    Partial: { bg: T.projBg,   color: T.proj,   label: 'Partial' },
    None:    { bg: T.vhBg,     color: T.vhFg,   label: 'None'    },
  };
  const s = map[support] || map.Full;
  return (
    <span style={{ fontFamily: T.mono, fontSize: '9px', letterSpacing: '0.07em', textTransform: 'uppercase', background: s.bg, color: s.color, padding: '2px 6px', borderRadius: T.rMd, whiteSpace: 'nowrap', display: 'inline-block' }}>
      {s.label}
    </span>
  );
};

const NightBadge = () => (
  <span style={{ fontFamily: T.mono, fontSize: '9px', letterSpacing: '0.07em', textTransform: 'uppercase', background: T.nightBg, color: T.nightFg, padding: '2px 6px', borderRadius: T.rMd, display: 'inline-block' }}>
    Night
  </span>
);

// ─── Main app ───────────────────────────────────────────────────
export default function RagnarTracker() {
  const [tab, setTab] = useState('overview');
  const [runners, setRunners] = useState(DEFAULT_RUNNERS);
  const [legs, setLegs] = useState(DEFAULT_LEGS);
  const [startTime, setStartTime] = useState(estimateStartTime(450));
  const [actualTimes, setActualTimes] = useState({});
  const [paceOverrides, setPaceOverrides] = useState({});
  const [diffAdj, setDiffAdj] = useState(DEFAULT_DIFF_ADJ);
  const [fatigue, setFatigue] = useState(DEFAULT_FATIGUE);
  const [loaded, setLoaded] = useState(false);
  // Sync status: 'idle' | 'saving' | 'saved' | 'error'
  const [syncStatus, setSyncStatus] = useState('idle');

  // Apply a loaded state object to the local state. Used by initial load
  // and by the periodic refresh.
  const applyLoadedState = (saved) => {
    if (!saved) return;
    if (saved.runners)       setRunners(saved.runners);
    if (saved.legs)          setLegs(saved.legs);
    if (saved.startTime)     setStartTime(saved.startTime);
    if (saved.actualTimes)   setActualTimes(saved.actualTimes);
    if (saved.paceOverrides) setPaceOverrides(saved.paceOverrides);
    if (saved.diffAdj)       setDiffAdj(saved.diffAdj);
    if (saved.fatigue)       setFatigue(saved.fatigue);
  };

  // Initial load
  useEffect(() => {
    (async () => {
      const saved = await loadState();
      applyLoadedState(saved);
      setLoaded(true);
    })();
  }, []);

  // Debounced save: wait 1.5 s after the last change before writing.
  // This batches rapid edits (typing into a name field, dragging a slider)
  // into a single Sheet append.
  useEffect(() => {
    if (!loaded) return;
    setSyncStatus('saving');
    const handle = setTimeout(async () => {
      await saveState({ runners, legs, startTime, actualTimes, paceOverrides, diffAdj, fatigue });
      setSyncStatus('saved');
      // Drop back to idle after a moment so the indicator doesn't linger
      setTimeout(() => setSyncStatus('idle'), 1500);
    }, 1500);
    return () => clearTimeout(handle);
  }, [runners, legs, startTime, actualTimes, paceOverrides, diffAdj, fatigue, loaded]);

  // Periodic refresh from the sheet so teammates' edits show up. We only
  // refresh when not actively saving, to avoid clobbering local in-flight
  // edits with stale sheet data.
  useEffect(() => {
    if (!loaded) return;
    const interval = setInterval(async () => {
      if (syncStatus === 'saving') return;
      const saved = await loadState();
      applyLoadedState(saved);
    }, 30_000); // every 30 seconds
    return () => clearInterval(interval);
  }, [loaded, syncStatus]);

  // ─── Calc ──────────────────────────────────────────────────────
  const calc = useMemo(() => {
    const startDate = new Date(startTime);
    const runnerLegCounts = {};
    let cumEst = 0, cumAct = 0, anyActual = false;

    const enriched = legs.map((leg) => {
      const runner = runners.find(r => r.id === leg.runner);
      const legIdx = runnerLegCounts[leg.runner] ?? 0;
      runnerLegCounts[leg.runner] = legIdx + 1;

      const override  = paceOverrides[leg.n] ?? null;
      const estDur    = predictLegSeconds(runner, leg, legIdx, override, diffAdj, fatigue);
      const actualDur = actualTimes[leg.n] ?? null;

      const estStart  = new Date(startDate.getTime() + cumEst * 1000);
      cumEst += estDur;

      const liveStart = new Date(startDate.getTime() + cumAct * 1000);
      let liveEnd;
      if (actualDur != null) { liveEnd = new Date(liveStart.getTime() + actualDur * 1000); cumAct += actualDur; anyActual = true; }
      else                    { liveEnd = new Date(liveStart.getTime() + estDur * 1000);    cumAct += estDur; }

      const status = actualDur != null ? 'actual' : anyActual ? 'projected' : 'estimated';
      return {
        ...leg, runner, legIndexForRunner: legIdx,
        estDur, actualDur, estStart, liveStart, liveEnd,
        adjustedPace: estDur / leg.miles,
        formulaPaceSec: formulaPace(runner, leg, legIdx, diffAdj, fatigue),
        hasOverride: override != null, status,
        delta: actualDur != null ? actualDur - estDur : null,
      };
    });

    const totalMiles    = legs.reduce((s, l) => s + l.miles, 0);
    const totalEstSec   = enriched.reduce((s, l) => s + l.estDur, 0);
    const completed     = enriched.filter(l => l.actualDur != null);
    const cumDelta      = completed.reduce((s, l) => s + l.actualDur, 0) - completed.reduce((s, l) => s + l.estDur, 0);
    const estFinish     = new Date(startDate.getTime() + totalEstSec * 1000);
    const projectedFinish = new Date(estFinish.getTime() + cumDelta * 1000);
    const avgPaceSec    = totalEstSec / totalMiles;

    return { enriched, startDate, totalMiles, totalEstSec, cumDelta, estFinish, projectedFinish, avgPaceSec, completedCount: completed.length, hasAnyActual: completed.length > 0 };
  }, [runners, legs, startTime, actualTimes, paceOverrides, diffAdj, fatigue]);

  // ─── Overview ──────────────────────────────────────────────────
  const renderOverview = () => {
    const { hasAnyActual, cumDelta, completedCount, avgPaceSec } = calc;
    const van1 = calc.enriched.filter(l => l.van === 1);
    const van2 = calc.enriched.filter(l => l.van === 2);
    const finishTime  = hasAnyActual ? calc.projectedFinish : calc.estFinish;
    const finishLabel = hasAnyActual ? 'Projected finish' : 'Estimated finish';

    return (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '10px', marginBottom: '18px' }}>
          <StatCard label="Total distance" value={`${calc.totalMiles.toFixed(1)} mi`} />
          <StatCard label="Estimated time" value={formatDuration(calc.totalEstSec)} sub={`Avg ${secToPace(Math.round(avgPaceSec))}/mi`} />
          <StatCard
            label={completedCount === 0 ? 'vs Estimated finish' : cumDelta <= 0 ? 'Ahead of estimate' : 'Behind estimate'}
            value={completedCount === 0 ? '—' : formatDuration(Math.abs(cumDelta))}
            sub={completedCount === 0 ? 'No legs complete' : `${completedCount} leg${completedCount === 1 ? '' : 's'} in`}
            color={completedCount === 0 ? T.text : cumDelta <= 0 ? T.actual : T.vhFg}
          />
          <StatCard label={finishLabel} value={formatClock(finishTime)} sub={formatDay(finishTime, calc.startDate)} color={hasAnyActual ? T.proj : T.text} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '18px' }}>
          {[{ vLegs: van1, n: '01', r: '1–6' }, { vLegs: van2, n: '02', r: '7–12' }].map(({ vLegs, n, r }) => (
            <Card key={n}>
              <Lbl>Van {n} — Runners {r}</Lbl>
              <div style={{ fontFamily: T.serif, fontSize: '21px', fontWeight: 500, color: T.text }}>{vLegs.reduce((s, l) => s + l.miles, 0).toFixed(1)} mi</div>
              <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub, marginTop: '4px' }}>{formatDuration(vLegs.reduce((s, l) => s + l.estDur, 0))} estimated</div>
            </Card>
          ))}
        </div>

        <Card style={{ padding: 0 }}>
          <div style={{ padding: '12px 20px', borderBottom: `1px solid ${T.border}` }}><Lbl style={{ marginBottom: 0 }}>Van handoff schedule</Lbl></div>
          {[6, 12, 18, 24, 30, 36].map((legNum, i) => {
            const leg = calc.enriched.find(l => l.n === legNum);
            if (!leg) return null;
            const { status } = leg;
            const fromVan = leg.van, toVan = legNum === 36 ? null : fromVan === 1 ? 2 : 1;
            const loc = legNum === 36 ? 'Whidbey Island Fairgrounds' : MAJOR_EXCHANGE_NAMES[legNum];
            const isNight = LEG_META[legNum]?.night ?? false;
            const timeColor = status === 'actual' ? T.actual : status === 'projected' ? T.proj : T.text;
            return (
              <div key={legNum} style={{ display: 'grid', gridTemplateColumns: '48px 1fr auto', alignItems: 'center', padding: '12px 20px', borderBottom: i < 5 ? `1px solid ${T.border}` : undefined, gap: '12px' }}>
                <div style={{ fontFamily: T.mono, fontSize: '13px', fontWeight: 500, color: T.sub }}>L{legNum}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: T.serif, fontSize: '14px', fontWeight: 500, color: T.text }}>{toVan ? `Van ${fromVan} → Van ${toVan}` : 'Finish line'}</span>
                    {isNight && <NightBadge />}
                  </div>
                  <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.hint, marginTop: '2px' }}>{loc}</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '78px 80px', alignItems: 'center', columnGap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}><StatusPill status={status} /></div>
                  <div>
                    <div style={{ fontFamily: T.mono, fontSize: '14px', fontWeight: 500, color: timeColor, textAlign: 'right' }}>{formatClock(leg.liveEnd)}</div>
                    <div style={{ fontFamily: T.mono, fontSize: '10px', color: T.hint, marginTop: '2px', textAlign: 'right' }}>{formatDay(leg.liveEnd, calc.startDate)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    );
  };

  // ─── Runners ───────────────────────────────────────────────────
  const renderRunners = () => {
    const fmtPct = v => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(0)}%`;
    return (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: '12px' }}>
          {runners.map(r => {
            const rLegs      = calc.enriched.filter(l => l.runner.id === r.id);
            const totalMiles = rLegs.reduce((s, l) => s + l.miles, 0);
            const totalTime  = rLegs.reduce((s, l) => s + l.estDur, 0);
            return (
              <Card key={r.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontFamily: T.mono, fontSize: '10px', letterSpacing: '0.1em', color: T.hint }}>Van {String(r.van).padStart(2, '0')} · R{String(r.id).padStart(2, '0')}</span>
                  <span style={{ fontFamily: T.mono, fontSize: '9px', padding: '2px 8px', borderRadius: T.rMd, background: r.van === 1 ? T.van1Bg : T.van2Bg, color: r.van === 1 ? T.van1 : T.van2 }}>Van {r.van}</span>
                </div>
                <input type="text" value={r.name}
                  onChange={e => setRunners(runners.map(x => x.id === r.id ? { ...x, name: e.target.value } : x))}
                  style={{ width: '100%', border: 'none', borderBottom: `1px solid ${T.borderMd}`, background: 'transparent', fontFamily: T.serif, fontSize: '16px', fontWeight: 500, color: T.text, padding: '3px 0', marginBottom: '12px', outline: 'none' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <Lbl style={{ marginBottom: 0, whiteSpace: 'nowrap' }}>Baseline</Lbl>
                  <PaceInput valueSec={r.paceSec} onChange={secs => { if (!secs || secs <= 0) return; setRunners(runners.map(x => x.id === r.id ? { ...x, paceSec: secs } : x)); }} width="68px" />
                  <span style={{ fontFamily: T.mono, fontSize: '10px', color: T.hint }}>min/mi</span>
                </div>
                <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: '10px', marginBottom: '10px' }}>
                  <Lbl style={{ marginBottom: '6px' }}>Leg targets</Lbl>
                  {rLegs.map(leg => {
                    const ds = DIFF_STYLE[leg.diff];
                    const override = paceOverrides[leg.n];
                    return (
                      <div key={leg.n} style={{ display: 'grid', gridTemplateColumns: '28px 60px 1fr auto', alignItems: 'center', gap: '7px', padding: '5px 0', borderBottom: `1px solid ${T.border}` }}>
                        <span style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub }}>L{leg.n}</span>
                        <span style={{ fontFamily: T.mono, fontSize: '9px', letterSpacing: '0.06em', textTransform: 'uppercase', background: ds.bg, color: ds.fg, padding: '2px 4px', borderRadius: T.rMd, textAlign: 'center' }}>{leg.diff}</span>
                        <span style={{ fontFamily: T.mono, fontSize: '10px', color: T.sub }}>{leg.miles.toFixed(2)} mi · {formatDuration(leg.estDur)}</span>
                        <PaceInput valueSec={leg.adjustedPace} placeholderSec={leg.formulaPaceSec} isOverride={override != null}
                          onChange={secs => { if (secs == null) { const n = { ...paceOverrides }; delete n[leg.n]; setPaceOverrides(n); } else setPaceOverrides({ ...paceOverrides, [leg.n]: secs }); }}
                          width="58px" allowClear />
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: T.mono, fontSize: '11px', color: T.sub }}>
                  <span>{totalMiles.toFixed(2)} mi total</span>
                  <span>{formatDuration(totalTime)}</span>
                </div>
              </Card>
            );
          })}
        </div>
        <div style={{ marginTop: '14px', fontFamily: T.mono, fontSize: '10px', color: T.hint, lineHeight: 1.7 }}>
          Baseline pace (MM:SS/mi) adjusts per leg by difficulty ({fmtPct(diffAdj.Easy)} / {fmtPct(diffAdj.Moderate)} / {fmtPct(diffAdj.Hard)} / {fmtPct(diffAdj['Very Hard'])}) and fatigue (leg 2 {fmtPct(fatigue[1])}, leg 3 {fmtPct(fatigue[2])}). Override any leg's pace directly. Adjust multipliers in Settings.
        </div>
      </div>
    );
  };

  // ─── Legs ──────────────────────────────────────────────────────
  const renderLegs = () => {
    const hdr = { fontFamily: T.mono, fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', color: T.hint };
    const cols = '40px 40px 1.1fr 66px 104px 92px 76px 76px 68px 58px';
    return (
      <div>
        <Card style={{ padding: 0, overflowX: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: cols, padding: '10px 16px', borderBottom: `1px solid ${T.border}`, gap: '8px', minWidth: '840px' }}>
            {['Leg','Van','Runner','Miles','Difficulty','Start','Pace','Time','Support','Night'].map(h => <div key={h} style={hdr}>{h}</div>)}
          </div>
          {calc.enriched.map((leg, i) => {
            const ds = DIFF_STYLE[leg.diff];
            const meta = LEG_META[leg.n] ?? {};
            const { status } = leg;
            const prevDone = i > 0 && calc.enriched[i - 1].actualDur != null;
            const startStatus = leg.actualDur != null ? 'actual' : prevDone ? 'actual' : status;
            const startColor  = startStatus === 'actual' ? T.actual : startStatus === 'projected' ? T.proj : T.sub;
            const startLabel  = startStatus === 'actual' ? 'actual' : startStatus === 'projected' ? 'proj.' : 'est.';
            return (
              <div key={leg.n} style={{ display: 'grid', gridTemplateColumns: cols, padding: '9px 16px', borderBottom: i < calc.enriched.length - 1 ? `1px solid ${T.border}` : undefined, alignItems: 'center', gap: '8px', minWidth: '840px' }}>
                <div style={{ fontFamily: T.mono, fontSize: '13px', fontWeight: 500, color: T.text }}>{leg.n}</div>
                <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub }}>V{leg.van}</div>
                <div style={{ fontFamily: T.serif, fontSize: '13px', color: T.text }}>
                  {leg.runner.name} <span style={{ fontSize: '10px', color: T.hint }}>· {leg.legIndexForRunner + 1}/3</span>
                </div>
                <input type="number" step="0.1" value={leg.miles}
                  onChange={e => setLegs(legs.map(x => x.n === leg.n ? { ...x, miles: parseFloat(e.target.value) || 0 } : x))}
                  style={{ width: '56px', border: `1px solid ${T.borderMd}`, borderRadius: T.rMd, background: T.bg, fontFamily: T.mono, fontSize: '12px', padding: '4px 5px', color: T.text, outline: 'none' }}
                />
                <select value={leg.diff} onChange={e => setLegs(legs.map(x => x.n === leg.n ? { ...x, diff: e.target.value } : x))}
                  style={{ background: ds.bg, border: `1px solid ${ds.border}`, color: ds.fg, fontFamily: T.mono, fontSize: '10px', padding: '4px 5px', borderRadius: T.rMd, outline: 'none', width: '96px', appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer' }}>
                  {['Easy', 'Moderate', 'Hard', 'Very Hard'].map(d => <option key={d}>{d}</option>)}
                </select>
                <div>
                  <div style={{ fontFamily: T.mono, fontSize: '12px', color: startColor }}>{formatClock(leg.liveStart)}</div>
                  <div style={{ fontFamily: T.mono, fontSize: '9px', color: startColor, opacity: 0.7, marginTop: '1px', letterSpacing: '0.06em' }}>{startLabel}</div>
                </div>
                <div style={{ fontFamily: T.mono, fontSize: '12px', color: T.sub }}>{secToPace(leg.adjustedPace)}/mi</div>
                <div style={{ fontFamily: T.mono, fontSize: '12px', color: T.sub }}>{formatDuration(leg.estDur)}</div>
                <VanBadge support={meta.van ?? 'Full'} />
                <div style={{ lineHeight: 1 }}>{meta.night ? <NightBadge /> : null}</div>
              </div>
            );
          })}
        </Card>
        <div style={{ marginTop: '12px', fontFamily: T.mono, fontSize: '10px', color: T.hint, lineHeight: 1.7 }}>
          Distances from the runner packet (post-5/4 update, new routing for Legs 1, 17, 18); difficulty from RunGo. Van support from packet exchange info. Night tag: Ragnar's 8PM–6AM rule, sunrise ~5:23 AM / sunset ~9:07 PM Jul 10–11. Edit any field to override.
        </div>
      </div>
    );
  };

  // ─── Live ──────────────────────────────────────────────────────
  const renderLive = () => {
    const nextLeg = calc.enriched.find(l => l.actualDur == null);
    const { hasAnyActual } = calc;
    const hdr = { fontFamily: T.mono, fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', color: T.hint };
    const cols = '38px 1fr 96px 96px 110px';
    return (
      <div>
        {nextLeg && (
          <div style={{ background: T.goldBg, borderRadius: T.rLg, padding: '14px 18px', marginBottom: '14px', borderLeft: `3px solid ${T.gold}`, border: `1px solid ${T.goldBdr}` }}>
            <div style={{ fontFamily: T.mono, fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase', color: T.gold, marginBottom: '4px' }}>Up next · Leg {nextLeg.n}</div>
            <div style={{ fontFamily: T.serif, fontSize: '20px', fontWeight: 500, color: T.text, marginBottom: '4px' }}>{nextLeg.runner.name}</div>
            <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub }}>
              {nextLeg.miles} mi · {nextLeg.diff} · {hasAnyActual ? 'Projected' : 'Estimated'} start {formatClock(nextLeg.liveStart)} · Estimated time {formatDuration(nextLeg.estDur)}
            </div>
          </div>
        )}
        <Card style={{ padding: 0, overflowX: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: cols, padding: '10px 16px', borderBottom: `1px solid ${T.border}`, gap: '8px', minWidth: '540px' }}>
            <div style={hdr}></div>
            {['Runner', 'Start', 'Est. time', 'Actual'].map(h => <div key={h} style={hdr}>{h}</div>)}
          </div>
          {calc.enriched.map((leg, i) => {
            const isComplete = leg.actualDur != null;
            const isNext     = leg.n === nextLeg?.n;
            const { status } = leg;
            const prevDone   = i > 0 && calc.enriched[i - 1].actualDur != null;
            const startStatus = isComplete ? 'actual' : i === 0 ? 'estimated' : prevDone ? 'actual' : status;
            const startColor  = startStatus === 'actual' ? T.actual : startStatus === 'projected' ? T.proj : T.sub;
            const startLabel  = startStatus === 'actual' ? 'actual' : startStatus === 'projected' ? 'projected' : 'estimated';
            return (
              <div key={leg.n} style={{ display: 'grid', gridTemplateColumns: cols, padding: '9px 16px', borderBottom: i < calc.enriched.length - 1 ? `1px solid ${T.border}` : undefined, alignItems: 'center', gap: '8px', minWidth: '540px', opacity: isComplete ? 0.48 : 1, background: isNext ? T.surf : 'transparent' }}>
                <div style={{ fontFamily: T.mono, fontSize: '13px', fontWeight: 500, color: isComplete ? T.actual : isNext ? T.proj : T.sub }}>
                  {isComplete ? '✓' : leg.n}
                </div>
                <div>
                  <div style={{ fontFamily: T.serif, fontSize: '13px', fontWeight: 500, color: T.text }}>{leg.runner.name}</div>
                  <div style={{ fontFamily: T.mono, fontSize: '9px', color: T.hint, marginTop: '2px' }}>L{leg.n} · V{leg.van} · {leg.miles}mi · {leg.diff}</div>
                </div>
                <div>
                  <div style={{ fontFamily: T.mono, fontSize: '12px', color: startColor }}>{formatClock(leg.liveStart)}</div>
                  <div style={{ fontFamily: T.mono, fontSize: '9px', color: startColor, opacity: 0.7, marginTop: '1px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{startLabel}</div>
                </div>
                <div style={{ fontFamily: T.mono, fontSize: '12px', color: T.sub }}>{formatDuration(leg.estDur)}</div>
                <ActualInput legNum={leg.n} current={leg.actualDur}
                  onChange={secs => { if (secs == null) { const n = { ...actualTimes }; delete n[leg.n]; setActualTimes(n); } else setActualTimes({ ...actualTimes, [leg.n]: secs }); }}
                />
              </div>
            );
          })}
        </Card>
        <div style={{ marginTop: '12px', fontFamily: T.mono, fontSize: '10px', color: T.hint, lineHeight: 1.7 }}>
          Log actual leg times as runners finish. Estimated times are from the plan; once actuals exist, remaining legs switch to projected.
        </div>
      </div>
    );
  };

  // ─── Resources ─────────────────────────────────────────────────
  const renderResources = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Race Command */}
        <Card>
          <Lbl>Race Command</Lbl>
          <div style={{ fontFamily: T.serif, fontSize: '20px', fontWeight: 600, color: T.text, marginBottom: '4px' }}>Text {RACE_COMMAND.pretty}</div>
          <div style={{ fontFamily: T.mono, fontSize: '14px', color: T.gold, marginBottom: '10px' }}>
            <a href={`sms:${RACE_COMMAND.phone}`} style={{ color: T.gold, textDecoration: 'none', borderBottom: `1px dashed ${T.goldBdr}` }}>{RACE_COMMAND.phone}</a>
          </div>
          <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub, lineHeight: 1.6 }}>
            Ragnar's texting hotline for course questions, lost slap bracelets, missing signs, runner skips, and emergencies. At least one cell number per van must be registered at check-in. Updates and weather adjustments come through this number throughout the race.
          </div>
          <div style={{ marginTop: '10px', padding: '8px 12px', background: T.nightBg, borderRadius: T.rMd, fontFamily: T.mono, fontSize: '11px', color: T.nightFg }}>
            {RACE_COMMAND.hours}. Reflective vest, headlamp, and tail light required for active runners; safety vest required for any non-runner outside the vehicle.
          </div>
        </Card>

        {/* Water refill stations */}
        <Card style={{ padding: 0 }}>
          <div style={{ padding: '14px 20px', borderBottom: `1px solid ${T.border}` }}>
            <Lbl style={{ marginBottom: '4px' }}>Water refill stations</Lbl>
            <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub, lineHeight: 1.6 }}>
              Ragnar is a CUPLESS race — bring your own bottles. Stations available at all major exchanges plus mid-leg points below.
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            {WATER_REFILL.map((w, i) => {
              const isLeftCol = i % 2 === 0;
              const isLastRow = i >= WATER_REFILL.length - 2;
              return (
                <div key={i} style={{
                  padding: '10px 20px',
                  borderBottom: !isLastRow ? `1px solid ${T.border}` : undefined,
                  borderRight: isLeftCol ? `1px solid ${T.border}` : undefined,
                }}>
                  <div style={{ fontFamily: T.serif, fontSize: '13px', fontWeight: 500, color: T.text }}>{w.where}</div>
                  <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.hint, marginTop: '2px' }}>{w.detail}</div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* On-course amenities */}
        <Card style={{ padding: 0 }}>
          <div style={{ padding: '14px 20px', borderBottom: `1px solid ${T.border}` }}>
            <Lbl style={{ marginBottom: '4px' }}>On-course amenities</Lbl>
            <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub, lineHeight: 1.6 }}>
              Sleeping areas, showers, food, and other services available at major exchanges (mostly volunteer-run, supporting various causes).
            </div>
          </div>
          {AMENITIES.map((a, i) => (
            <div key={i} style={{
              padding: '14px 20px',
              borderBottom: i < AMENITIES.length - 1 ? `1px solid ${T.border}` : undefined,
            }}>
              <div style={{ fontFamily: T.serif, fontSize: '15px', fontWeight: 500, color: T.text, marginBottom: '8px' }}>{a.where}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {a.amenities.map((item, j) => (
                  <span key={j} style={{
                    fontFamily: T.mono, fontSize: '10px', letterSpacing: '0.04em',
                    background: T.surf, color: T.sub, border: `1px solid ${T.border}`,
                    padding: '4px 9px', borderRadius: T.rMd, whiteSpace: 'nowrap',
                  }}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </Card>

        <div style={{ fontFamily: T.mono, fontSize: '10px', color: T.hint, lineHeight: 1.7 }}>
          Source: Ragnar Northwest Passage 2026 runner packet (last updated May 4, 2026). Subject to change — confirm via Race Command during the race.
        </div>
      </div>
    );
  };

  // ─── Settings ──────────────────────────────────────────────────
  const renderSettings = () => {
    const overrideCount = Object.keys(paceOverrides).length;
    const btnStyle = { fontFamily: T.mono, fontSize: '9px', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '4px 10px', borderRadius: T.rMd, border: `1px solid ${T.borderMd}`, background: 'transparent', color: T.sub, cursor: 'pointer' };
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <Lbl style={{ marginBottom: 0 }}>Race start</Lbl>
            <button style={btnStyle} onClick={() => { const avg = runners.reduce((s, r) => s + r.paceSec, 0) / runners.length; setStartTime(estimateStartTime(avg)); }}>Estimate from team pace</button>
          </div>
          <input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)}
            style={{ fontFamily: T.mono, fontSize: '13px', padding: '6px 10px', borderRadius: T.rMd, border: `1px solid ${T.borderMd}`, background: T.bg, color: T.text, outline: 'none' }} />
          <div style={{ marginTop: '8px', fontFamily: T.mono, fontSize: '10px', color: T.hint, lineHeight: 1.6 }}>
            Waves 5 AM–3 PM in 30-min intervals, fastest teams last. Actual time from Ragnar mid-June.
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <Lbl style={{ marginBottom: 0 }}>Difficulty adjustments</Lbl>
            <button style={btnStyle} onClick={() => setDiffAdj(DEFAULT_DIFF_ADJ)}>Reset</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '10px' }}>
            {['Easy', 'Moderate', 'Hard', 'Very Hard'].map(k => {
              const ds = DIFF_STYLE[k], v = diffAdj[k] ?? 0;
              return (
                <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', borderRadius: T.rMd, background: ds.bg, border: `1px solid ${ds.border}` }}>
                  <span style={{ fontFamily: T.serif, fontSize: '13px', color: ds.fg }}>{k}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input type="number" step="1" value={Math.round(v * 100)}
                      onChange={e => setDiffAdj({ ...diffAdj, [k]: (parseFloat(e.target.value) || 0) / 100 })}
                      style={{ width: '46px', fontFamily: T.mono, fontSize: '12px', textAlign: 'right', padding: '3px 5px', borderRadius: T.rMd, border: `1px solid ${ds.border}`, background: T.bg, color: T.text, outline: 'none' }} />
                    <span style={{ fontFamily: T.mono, fontSize: '11px', color: ds.fg }}>%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <Lbl style={{ marginBottom: 0 }}>Fatigue by leg number</Lbl>
            <button style={btnStyle} onClick={() => setFatigue(DEFAULT_FATIGUE)}>Reset</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px' }}>
            {['1st leg', '2nd leg', '3rd leg'].map((label, idx) => {
              const v = fatigue[idx] ?? 0;
              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', borderRadius: T.rMd, background: T.surf, border: `1px solid ${T.border}` }}>
                  <span style={{ fontFamily: T.serif, fontSize: '13px', color: T.text }}>{label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input type="number" step="1" value={Math.round(v * 100)}
                      onChange={e => { const n = [...fatigue]; n[idx] = (parseFloat(e.target.value) || 0) / 100; setFatigue(n); }}
                      style={{ width: '46px', fontFamily: T.mono, fontSize: '12px', textAlign: 'right', padding: '3px 5px', borderRadius: T.rMd, border: `1px solid ${T.borderMd}`, background: T.bg, color: T.text, outline: 'none' }} />
                    <span style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub }}>%</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: '10px', fontFamily: T.mono, fontSize: '10px', color: T.hint, lineHeight: 1.6 }}>
            Pace = baseline × (1 + difficulty% + fatigue%). Changes recalculate all non-overridden legs.
          </div>
        </Card>

        {overrideCount > 0 && (
          <Card>
            <Lbl>Manual pace overrides</Lbl>
            <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.sub, marginBottom: '10px' }}>
              {overrideCount} leg{overrideCount === 1 ? '' : 's'} using a manual pace.
            </div>
            <button style={btnStyle} onClick={() => { if (confirm(`Clear all ${overrideCount} overrides?`)) setPaceOverrides({}); }}>Clear all overrides</button>
          </Card>
        )}

        <div>
          <button onClick={async () => {
            if (confirm('Reset everything to defaults?')) {
              setRunners(DEFAULT_RUNNERS); setLegs(DEFAULT_LEGS); setActualTimes({});
              setPaceOverrides({}); setDiffAdj(DEFAULT_DIFF_ADJ); setFatigue(DEFAULT_FATIGUE);
              setStartTime(estimateStartTime(450));
              await clearState();
            }
          }} style={{ fontFamily: T.mono, fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', padding: '8px 16px', borderRadius: T.rMd, border: `1px solid ${T.vhFg}`, background: T.vhBg, color: T.vhFg, cursor: 'pointer' }}>
            Reset all data
          </button>
        </div>
      </div>
    );
  };

  // ─── Layout ────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: T.page, color: T.text, fontFamily: T.serif }}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght@9..144,0,400;9..144,0,500;9..144,0,600;9..144,1,400&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '32px 24px 60px' }}>
        <header style={{ marginBottom: '24px', paddingBottom: '18px', borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: T.hint, marginBottom: '6px' }}>Ragnar · Northwest Passage · 2026</div>
              <h1 style={{ fontFamily: T.serif, fontSize: '40px', fontWeight: 500, letterSpacing: '-0.02em', margin: 0, lineHeight: 1, color: T.text }}>
                Blaine — Langley
              </h1>
              <div style={{ fontFamily: T.mono, fontSize: '11px', color: T.hint, marginTop: '14px' }}>12 runners · 2 vans · 36 legs · ~200 miles</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Lbl style={{ marginBottom: '4px' }}>Status</Lbl>
              <div style={{ fontFamily: T.serif, fontSize: '15px', fontWeight: 500, color: calc.completedCount === 0 ? T.sub : calc.completedCount === 36 ? T.actual : T.proj }}>
                {calc.completedCount === 0 ? 'Pre-race' : calc.completedCount === 36 ? 'Finished' : `${calc.completedCount} / 36 legs`}
              </div>
              <div style={{ fontFamily: T.mono, fontSize: '10px', color: syncStatus === 'saving' ? T.proj : syncStatus === 'saved' ? T.actual : T.hint, marginTop: '4px', letterSpacing: '0.06em' }}>
                {syncStatus === 'saving' ? 'syncing…' : syncStatus === 'saved' ? '✓ synced' : !SHEETDB_URL ? 'local only' : 'synced'}
              </div>
            </div>
          </div>
        </header>

        <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {['overview', 'runners', 'legs', 'live', 'resources', 'settings'].map(t => (
            <TabBtn key={t} active={tab === t} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase() + t.slice(1)}</TabBtn>
          ))}
        </div>

        {tab === 'overview'  && renderOverview()}
        {tab === 'runners'   && renderRunners()}
        {tab === 'legs'      && renderLegs()}
        {tab === 'live'      && renderLive()}
        {tab === 'resources' && renderResources()}
        {tab === 'settings'  && renderSettings()}
      </div>
    </div>
  );
}

// ─── PaceInput ─────────────────────────────────────────────────
function PaceInput({ valueSec, placeholderSec, isOverride, onChange, width = '70px', allowClear = false }) {
  const [text, setText] = useState(valueSec != null ? secToPace(Math.round(valueSec)) : '');
  const [editing, setEditing] = useState(false);
  useEffect(() => { if (!editing) setText(valueSec != null ? secToPace(Math.round(valueSec)) : ''); }, [valueSec, editing]);
  function commit() {
    setEditing(false);
    if (allowClear && !text.trim()) { onChange(null); return; }
    const secs = parsePace(text);
    if (!secs || secs <= 0) { setText(valueSec != null ? secToPace(Math.round(valueSec)) : ''); return; }
    onChange(secs);
  }
  return (
    <input type="text"
      placeholder={placeholderSec != null ? secToPace(Math.round(placeholderSec)) : 'M:SS'}
      value={text}
      onChange={e => { setEditing(true); setText(e.target.value); }}
      onFocus={() => setEditing(true)}
      onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { setText(valueSec != null ? secToPace(Math.round(valueSec)) : ''); e.target.blur(); } }}
      style={{
        border: `1px solid ${isOverride ? T.goldBdr : T.borderMd}`,
        background: isOverride ? T.goldBg : T.input,
        color: isOverride ? T.gold : T.text,
        fontFamily: T.mono, fontSize: '12px', padding: '4px 6px',
        borderRadius: T.rMd, outline: 'none', width, textAlign: 'center',
      }}
      title={isOverride ? 'Manual override — clear to revert to formula' : 'Click to override formula'}
    />
  );
}

// ─── ActualInput ────────────────────────────────────────────────
function ActualInput({ current, onChange }) {
  const fmt = sec => { const m = Math.floor(sec / 60), s = Math.round(sec % 60); return `${m}:${String(s).padStart(2, '0')}`; };
  const [text, setText] = useState(current != null ? fmt(current) : '');
  useEffect(() => setText(current != null ? fmt(current) : ''), [current]);
  function commit() {
    if (!text.trim()) { onChange(null); return; }
    const parts = text.split(':').map(p => parseInt(p, 10));
    if (parts.some(isNaN)) return;
    let s = 0;
    if (parts.length === 2) s = parts[0] * 60 + parts[1];
    else if (parts.length === 3) s = parts[0] * 3600 + parts[1] * 60 + parts[2];
    else return;
    onChange(s);
  }
  return (
    <input type="text" placeholder="MM:SS" value={text}
      onChange={e => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); }}
      style={{
        border: `1px solid ${current != null ? T.actualBg : T.borderMd}`,
        background: current != null ? T.actualBg : T.input,
        color: current != null ? T.actual : T.text,
        fontFamily: T.mono, fontSize: '12px', padding: '5px 8px',
        borderRadius: T.rMd, outline: 'none', width: '86px', textAlign: 'center', marginRight: '8px',
      }}
    />
  );
}
