import { useState, useEffect } from 'react';
import { useTodaySessions, useRangedSessions, useWeeklySessions } from '../hooks/useSessions';
import { useAuth } from '../context/AuthContext';
import { useSession } from '../context/SessionContext';
import { useStreak } from '../hooks/useStreak';
import { useDailyTargets } from '../hooks/useDailyTargets';
import { aggregateStats, checkTargets, totalHours } from '../utils/sessionStats';
import { DailyTargets, Session, TimeRange } from '../types';
import {
  Flame, Clock, CheckCircle, XCircle, TrendingUp,
  Users, Target, Pencil, X, Play, AlertTriangle,
  Mail, Phone, Search, Wrench,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const GRAD = 'linear-gradient(90deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)';
const GLOW = '0 0 24px rgba(99,102,241,0.4)';

/* ─────────────────────────────────────────────────────────────── */
/* Stat Card                                                       */
/* ─────────────────────────────────────────────────────────────── */
function StatCard({
  label, value, sub, highlight,
}: {
  label: string; value: string | number; sub?: string; highlight?: boolean;
}) {
  return (
    <div
      className="rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5"
      style={{
        background: '#111827',
        border: `1px solid ${highlight ? 'rgba(99,102,241,0.35)' : '#1F2937'}`,
        boxShadow: highlight ? `0 4px 20px rgba(0,0,0,0.3), ${GLOW}` : '0 4px 20px rgba(0,0,0,0.25)',
      }}
    >
      <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-2">{label}</p>
      {highlight
        ? <p className="text-2xl font-bold grad-text">{value}</p>
        : <p className="text-white text-2xl font-bold">{value}</p>}
      {sub && <p className="text-gray-600 text-xs mt-1">{sub}</p>}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Section heading                                                 */
/* ─────────────────────────────────────────────────────────────── */
function SectionHeading({
  icon: Icon, title, sub, action,
}: {
  icon: React.ElementType; title: string; sub?: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2.5">
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}
        >
          <Icon size={12} style={{ color: '#818cf8' }} />
        </div>
        <div>
          <p className="text-white text-sm font-semibold leading-none">{title}</p>
          {sub && <p className="text-gray-600 text-xs mt-0.5">{sub}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Target Row                                                      */
/* ─────────────────────────────────────────────────────────────── */
function TargetRow({ label, met, detail }: { label: string; met: boolean; detail: string }) {
  return (
    <div
      className="flex items-center justify-between py-3.5"
      style={{ borderBottom: '1px solid #1F2937' }}
    >
      <div className="flex items-center gap-3">
        {met ? (
          <div className="w-5 h-5 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }}>
            <CheckCircle size={11} className="text-emerald-400" />
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid #1F2937' }}>
            <XCircle size={11} className="text-gray-600" />
          </div>
        )}
        <span className={`text-sm ${met ? 'text-gray-200' : 'text-gray-500'}`}>{label}</span>
      </div>
      <span
        className="text-xs px-2.5 py-1 rounded-full font-medium"
        style={met
          ? { background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }
          : { background: 'rgba(255,255,255,0.03)', color: '#6B7280', border: '1px solid #1F2937' }}
      >
        {detail}
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Edit Targets Modal                                              */
/* ─────────────────────────────────────────────────────────────── */
function EditTargetsModal({
  current,
  onSave,
  onClose,
}: {
  current: DailyTargets;
  onSave: (t: DailyTargets) => Promise<void>;
  onClose: () => void;
}) {
  const [emails,   setEmails]   = useState(current.emails);
  const [calls,    setCalls]    = useState(current.calls);
  const [leads,    setLeads]    = useState(current.leads);
  const [building, setBuilding] = useState(current.building);
  const [saving,   setSaving]   = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave({ emails, calls, leads, building });
    setSaving(false);
    onClose();
  }

  function NumField({
    label, value, setter,
  }: { label: string; value: number; setter: (v: number) => void }) {
    return (
      <div>
        <label className="text-gray-400 text-xs font-medium uppercase tracking-wider block mb-2">
          {label}
        </label>
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) => setter(Math.max(0, Number(e.target.value)))}
          className="input-field"
        />
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ background: 'rgba(11,15,26,0.88)', backdropFilter: 'blur(12px)' }}
    >
      <div
        className="w-full max-w-sm rounded-2xl animate-slide-up"
        style={{
          background: '#111827',
          border: '1px solid rgba(99,102,241,0.3)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 48px rgba(99,102,241,0.12)',
        }}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="h-1 w-10 rounded-full mb-3" style={{ background: GRAD }} />
              <h2 className="text-white text-base font-bold">Edit Daily Targets</h2>
              <p className="text-gray-500 text-xs mt-0.5">Changes apply globally for both users</p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid #1F2937' }}
            >
              <X size={14} />
            </button>
          </div>

          <div className="space-y-4">
            <NumField label="Emails Target"        value={emails}   setter={setEmails}   />
            <NumField label="Calls Target"         value={calls}    setter={setCalls}    />
            <NumField label="Leads Target"         value={leads}    setter={setLeads}    />
            <NumField label="Building Tasks Target" value={building} setter={setBuilding} />
          </div>

          <div className="flex gap-3 mt-6">
            <button onClick={onClose} className="btn-ghost flex-1 py-3">Cancel</button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary flex-1 py-3 disabled:opacity-50"
            >
              {saving
                ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : 'Save Targets'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Gradient progress bar                                           */
/* ─────────────────────────────────────────────────────────────── */
function GradBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: '#1F2937' }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: GRAD }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Time range toggle                                               */
/* ─────────────────────────────────────────────────────────────── */
const TIME_RANGES: { value: TimeRange; label: string }[] = [
  { value: 'today', label: 'Today'    },
  { value: 'week',  label: 'Week'     },
  { value: 'month', label: 'Month'    },
  { value: 'all',   label: 'All Time' },
];

function RangeToggle({
  active, onChange,
}: {
  active: TimeRange;
  onChange: (r: TimeRange) => void;
}) {
  return (
    <div
      className="flex p-1 rounded-xl gap-0.5"
      style={{ background: '#0B0F1A', border: '1px solid #1F2937' }}
    >
      {TIME_RANGES.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap"
          style={
            active === value
              ? { background: GRAD, color: '#fff', boxShadow: '0 0 12px rgba(99,102,241,0.35)' }
              : { color: '#6B7280' }
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Head-to-Head User Card                                          */
/* ─────────────────────────────────────────────────────────────── */
function UserCard({
  name, sessions, streak, targets, rival,
}: {
  name: string;
  sessions: Session[];
  streak: number;
  targets: DailyTargets;
  rival: ReturnType<typeof aggregateStats>;
}) {
  const stats  = aggregateStats(sessions);
  const hours  = totalHours(sessions);
  const tgts   = checkTargets(stats, targets);
  const allMet = tgts.outreach && tgts.prospecting && tgts.building;

  const metrics: { label: string; val: number; rivalVal: number; max: number }[] = [
    { label: 'Emails', val: stats.emailsSent, rivalVal: rival.emailsSent, max: targets.emails },
    { label: 'Calls',  val: stats.callsMade,  rivalVal: rival.callsMade,  max: targets.calls  },
    { label: 'Leads',  val: stats.leadsFound, rivalVal: rival.leadsFound, max: targets.leads  },
    { label: 'Built',  val: stats.tasksDone,  rivalVal: rival.tasksDone,  max: targets.building },
  ];

  return (
    <div
      className="rounded-2xl p-5 transition-all duration-200"
      style={{ background: '#111827', border: '1px solid #1F2937', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
            style={{ background: GRAD }}
          >
            {name[0]}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex items-center gap-1">
                <Clock size={10} className="text-gray-600" />
                <span className="text-gray-500 text-xs">{hours.toFixed(1)}h</span>
              </div>
              <span className="text-gray-700 text-xs">·</span>
              <span className="text-gray-500 text-xs">{sessions.length} sessions</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
            style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.2)' }}
          >
            <Flame size={11} className="text-orange-400" />
            <span className="text-orange-400 text-xs font-bold">{streak}</span>
          </div>
          {allMet && (
            <span
              className="text-xs px-2 py-1 rounded-lg font-medium"
              style={{ background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }}
            >
              Done
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {metrics.map(({ label, val, rivalVal, max }) => {
          const winning = val > rivalVal;
          const tied    = val === rivalVal && val > 0;
          return (
            <div key={label}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-gray-500 text-xs">{label}</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-xs font-bold tabular-nums"
                    style={winning ? { color: '#818cf8' } : { color: '#9CA3AF' }}
                  >
                    {val}
                  </span>
                  {winning && (
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                      style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.25)' }}
                    >
                      ↑
                    </span>
                  )}
                  {tied && (
                    <span className="text-[10px] text-gray-600">tied</span>
                  )}
                </div>
              </div>
              <GradBar value={val} max={Math.max(max, rivalVal, 1)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}


/* ─────────────────────────────────────────────────────────────── */
/* Active Session Indicator                                        */
/* ─────────────────────────────────────────────────────────────── */
function ActiveSessionBanner({
  session,
  onEnd,
}: {
  session: { type: string; mission: string; duration: number; startTime: number };
  onEnd: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
    return Math.max(session.duration * 60 - elapsed, 0);
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(s - 1, 0)), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pad  = (n: number) => n.toString().padStart(2, '0');
  const isUrgent = secondsLeft < 60;

  const typeMeta: Record<string, { color: string }> = {
    Building:    { color: '#38bdf8' },
    Outreach:    { color: '#818cf8' },
    Prospecting: { color: '#fbbf24' },
    Sales:       { color: '#34d399' },
  };
  const color = typeMeta[session.type]?.color ?? '#818cf8';

  return (
    <div
      className="rounded-2xl p-4 mb-6 animate-fade-in"
      style={{
        background: 'linear-gradient(135deg, rgba(37,99,235,0.08) 0%, rgba(124,58,237,0.08) 100%)',
        border: '1px solid rgba(99,102,241,0.35)',
        boxShadow: '0 4px 24px rgba(99,102,241,0.15)',
      }}
    >
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
            style={{ background: color, boxShadow: `0 0 8px ${color}` }}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider"
                style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}
              >
                {session.type}
              </span>
              <span className="text-gray-300 text-sm font-medium truncate">{session.mission}</span>
            </div>
            <p className="text-gray-500 text-xs mt-0.5">Session in progress</p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span
            className="text-2xl font-mono font-bold tabular-nums"
            style={isUrgent ? { color: '#f87171' } : { color: '#fff' }}
          >
            {pad(mins)}:{pad(secs)}
          </span>
          <button
            onClick={onEnd}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5"
            style={{
              background: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.3)',
              color: '#f87171',
            }}
          >
            End Session
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Weekly Summary Card                                             */
/* ─────────────────────────────────────────────────────────────── */
function WeeklySummaryCard({ sessions }: { sessions: Session[] }) {
  const stats = aggregateStats(sessions);
  const hours = totalHours(sessions);

  const items = [
    { icon: Clock,  label: 'Hours',  value: hours.toFixed(1) },
    { icon: Mail,   label: 'Emails', value: stats.emailsSent },
    { icon: Phone,  label: 'Calls',  value: stats.callsMade  },
    { icon: Search, label: 'Leads',  value: stats.leadsFound },
    { icon: Wrench, label: 'Tasks',  value: stats.tasksDone  },
  ];

  return (
    <div className="card p-5 mb-6">
      <SectionHeading
        icon={TrendingUp}
        title="This Week"
        sub="Running total since Sunday"
      />
      <div className="grid grid-cols-5 gap-3">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label} className="text-center">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center mx-auto mb-2"
              style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              <Icon size={13} style={{ color: '#818cf8' }} />
            </div>
            <p className="text-white text-lg font-bold">{value}</p>
            <p className="text-gray-600 text-xs">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Targets Alert Banner                                            */
/* ─────────────────────────────────────────────────────────────── */
function TargetsAlertBanner({
  allMet, targets: tgts,
}: {
  allMet: boolean;
  targets: { outreach: boolean; prospecting: boolean; building: boolean };
}) {
  if (allMet) {
    return (
      <div
        className="rounded-2xl p-4 mb-6 flex items-center gap-3"
        style={{
          background: 'rgba(16,185,129,0.06)',
          border: '1px solid rgba(16,185,129,0.3)',
          boxShadow: '0 4px 16px rgba(16,185,129,0.08)',
        }}
      >
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}
        >
          <CheckCircle size={15} className="text-emerald-400" />
        </div>
        <div>
          <p className="text-emerald-300 text-sm font-bold">All targets met today</p>
          <p className="text-emerald-600 text-xs">Outstanding work. Streak extended.</p>
        </div>
      </div>
    );
  }

  const missed = [
    !tgts.outreach    && 'Outreach',
    !tgts.prospecting && 'Prospecting',
    !tgts.building    && 'Building',
  ].filter(Boolean).join(', ');

  return (
    <div
      className="rounded-2xl p-4 mb-6 flex items-center gap-3"
      style={{
        background: 'rgba(239,68,68,0.06)',
        border: '1px solid rgba(239,68,68,0.35)',
        boxShadow: '0 4px 20px rgba(239,68,68,0.1)',
      }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}
      >
        <AlertTriangle size={15} style={{ color: '#f87171' }} />
      </div>
      <div>
        <p className="text-sm font-bold" style={{ color: '#f87171' }}>Targets missed today</p>
        <p className="text-xs mt-0.5" style={{ color: '#ef4444', opacity: 0.7 }}>
          Behind on: {missed}
        </p>
      </div>
    </div>
  );
}


/* ─────────────────────────────────────────────────────────────── */
/* Dashboard                                                       */
/* ─────────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const { user, userName } = useAuth();
  const { activeSession, setActiveSession } = useSession();
  const { sessions, loading } = useTodaySessions();
  const { targets, saveTargets } = useDailyTargets();
  const { sessions: weeklySessions } = useWeeklySessions();
  const navigate    = useNavigate();
  const [showEdit,  setShowEdit]  = useState(false);
  const [h2hRange,  setH2hRange]  = useState<TimeRange>('today');

  const mySessions = sessions.filter((s) => s.userId === user?.uid);
  const myStats    = aggregateStats(mySessions);
  const myTargets  = checkTargets(myStats, targets);
  const myHours    = totalHours(mySessions);
  const { currentStreak: myStreak } = useStreak(
    user?.uid    || '',
    user?.email  || '',
    userName     || '',
    mySessions,
    targets,
  );

  const allMet = myTargets.outreach && myTargets.prospecting && myTargets.building;

  const kamilTodaySessions = sessions.filter((s) => s.userName === 'Kamil');
  const willTodaySessions  = sessions.filter((s) => s.userName === 'Will');
  const { currentStreak: kamilStreak } = useStreak(
    kamilTodaySessions[0]?.userId || 'kamil',
    '',
    'Kamil',
    kamilTodaySessions,
    targets,
  );
  const { currentStreak: willStreak } = useStreak(
    willTodaySessions[0]?.userId || 'will',
    '',
    'Will',
    willTodaySessions,
    targets,
  );

  const { sessions: rangedSessions } = useRangedSessions(h2hRange);
  const kamilSessions = rangedSessions.filter((s) => s.userName === 'Kamil');
  const willSessions  = rangedSessions.filter((s) => s.userName === 'Will');
  const kamilStats    = aggregateStats(kamilSessions);
  const willStats     = aggregateStats(willSessions);

  const myWeeklySessions = weeklySessions.filter((s) => s.userId === user?.uid);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ backgroundColor: '#0B0F1A' }}>
        <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: '#4F46E5', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1 grad-text">Live Dashboard</p>
          <h1 className="text-white text-2xl font-bold">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}.
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Large Start Session button */}
      <button
        onClick={() => navigate('/start')}
        className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold text-white mb-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl"
        style={{
          background: GRAD,
          boxShadow: '0 4px 24px rgba(99,102,241,0.35)',
        }}
      >
        <Play size={18} fill="currentColor" />
        Start Session
      </button>

      {/* Active session indicator */}
      {activeSession && (
        <ActiveSessionBanner
          session={activeSession}
          onEnd={() => navigate('/focus')}
        />
      )}

      {/* Targets alert */}
      <TargetsAlertBanner allMet={allMet} targets={myTargets} />

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Sessions Today" value={mySessions.length} />
        <StatCard label="Hours Worked"   value={`${myHours.toFixed(1)}h`} />
        <StatCard label="Day Streak"     value={myStreak} sub="consecutive days" highlight />
        <StatCard label="Emails Sent"    value={myStats.emailsSent} sub={`Goal: ${targets.emails}`} />
      </div>

      {/* Weekly summary */}
      <WeeklySummaryCard sessions={myWeeklySessions} />

      {/* Daily targets */}
      <div className="card p-5 mb-6">
        <SectionHeading
          icon={Target}
          title="Daily Targets"
          sub="Hit all three to extend your streak"
          action={
            <button
              onClick={() => setShowEdit(true)}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-200"
              style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              <Pencil size={11} />
              Edit Targets
            </button>
          }
        />
        <TargetRow
          label={`Outreach — ${targets.emails} emails or ${targets.calls} calls`}
          met={myTargets.outreach}
          detail={`${myStats.emailsSent} emails · ${myStats.callsMade} calls`}
        />
        <TargetRow
          label={`Prospecting — ${targets.leads} leads`}
          met={myTargets.prospecting}
          detail={`${myStats.leadsFound} / ${targets.leads}`}
        />
        <div className="flex items-center justify-between pt-3.5">
          <div className="flex items-center gap-3">
            {myTargets.building ? (
              <div className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }}>
                <CheckCircle size={11} className="text-emerald-400" />
              </div>
            ) : (
              <div className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid #1F2937' }}>
                <XCircle size={11} className="text-gray-600" />
              </div>
            )}
            <span className={`text-sm ${myTargets.building ? 'text-gray-200' : 'text-gray-500'}`}>
              Building — {targets.building} {targets.building === 1 ? 'task' : 'tasks'}
            </span>
          </div>
          <span
            className="text-xs px-2.5 py-1 rounded-full font-medium"
            style={myTargets.building
              ? { background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }
              : { background: 'rgba(255,255,255,0.03)', color: '#6B7280', border: '1px solid #1F2937' }}
          >
            {myStats.tasksDone} / {targets.building} tasks
          </span>
        </div>
      </div>

      {/* Head-to-head */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}
            >
              <Users size={12} style={{ color: '#818cf8' }} />
            </div>
            <div>
              <p className="text-white text-sm font-semibold leading-none">Head-to-Head</p>
              <p className="text-gray-600 text-xs mt-0.5">Real-time performance comparison</p>
            </div>
          </div>
          <RangeToggle active={h2hRange} onChange={setH2hRange} />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <UserCard
            name="Kamil"
            sessions={kamilSessions}
            streak={kamilStreak}
            targets={targets}
            rival={willStats}
          />
          <UserCard
            name="Will"
            sessions={willSessions}
            streak={willStreak}
            targets={targets}
            rival={kamilStats}
          />
        </div>
      </div>

      {/* Edit targets modal */}
      {showEdit && (
        <EditTargetsModal
          current={targets}
          onSave={saveTargets}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  );
}
