import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { useAuth } from '../context/AuthContext';
import { WorkType } from '../types';
import { Play, Clock, Target, Code2, Mail, Search, TrendingUp, RotateCcw } from 'lucide-react';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

const GRAD = 'linear-gradient(90deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)';

const workTypes: {
  type: WorkType;
  icon: React.ElementType;
  desc: string;
  activeStyle: React.CSSProperties;
}[] = [
  {
    type: 'Building',
    icon: Code2,
    desc: 'Coding, design, systems, content',
    activeStyle: {
      background: 'rgba(14,165,233,0.1)',
      border: '1px solid rgba(14,165,233,0.35)',
      boxShadow: '0 0 20px rgba(14,165,233,0.15)',
    },
  },
  {
    type: 'Outreach',
    icon: Mail,
    desc: 'Emails, calls, follow-ups, replies',
    activeStyle: {
      background: 'rgba(99,102,241,0.12)',
      border: '1px solid rgba(99,102,241,0.4)',
      boxShadow: '0 0 20px rgba(99,102,241,0.2)',
    },
  },
  {
    type: 'Prospecting',
    icon: Search,
    desc: 'Lead research, database building',
    activeStyle: {
      background: 'rgba(245,158,11,0.1)',
      border: '1px solid rgba(245,158,11,0.35)',
      boxShadow: '0 0 20px rgba(245,158,11,0.12)',
    },
  },
  {
    type: 'Sales',
    icon: TrendingUp,
    desc: 'Calls, deal closing, negotiations',
    activeStyle: {
      background: 'rgba(16,185,129,0.1)',
      border: '1px solid rgba(16,185,129,0.35)',
      boxShadow: '0 0 20px rgba(16,185,129,0.12)',
    },
  },
];

const durations = [
  { mins: 30, label: '30 min', sub: 'Sprint' },
  { mins: 60, label: '60 min', sub: 'Deep work' },
  { mins: 90, label: '90 min', sub: 'Flow state' },
];

export default function StartSession() {
  const navigate = useNavigate();
  const { setActiveSession } = useSession();
  const { user } = useAuth();
  const [type, setType]       = useState<WorkType>('Building');
  const [mission, setMission] = useState('');
  const [duration, setDuration] = useState(30);
  const [lastSession, setLastSession] = useState<{ type: WorkType; mission: string } | null>(null);
  const [loadingLast, setLoadingLast] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    setLoadingLast(true);
    const q = query(
      collection(db, 'sessions'),
      where('userId', '==', user.uid),
      orderBy('startTime', 'desc'),
      limit(1)
    );
    getDocs(q).then((snap) => {
      if (!snap.empty) {
        const data = snap.docs[0].data();
        setLastSession({ type: data.type as WorkType, mission: data.mission as string });
      }
      setLoadingLast(false);
    }).catch(() => setLoadingLast(false));
  }, [user?.uid]);

  function handleRepeatLast() {
    if (!lastSession) return;
    setType(lastSession.type);
    setMission(lastSession.mission);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!mission.trim()) return;
    setActiveSession({ type, mission: mission.trim(), duration, startTime: Date.now() });
    navigate('/focus');
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto animate-fade-in">

      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest mb-1 grad-text">New Session</p>
        <h1 className="text-white text-2xl font-bold">Start a Focus Block</h1>
        <p className="text-gray-500 text-sm mt-0.5">Lock in your mission. Execute with intent.</p>
      </div>

      {/* Repeat Last Session */}
      {lastSession && !loadingLast && (
        <button
          type="button"
          onClick={handleRepeatLast}
          className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl mb-7 transition-all duration-200 hover:-translate-y-0.5 text-left"
          style={{
            background: 'rgba(37,99,235,0.06)',
            border: '1px solid rgba(37,99,235,0.25)',
            boxShadow: '0 2px 12px rgba(37,99,235,0.08)',
          }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}
          >
            <RotateCcw size={14} style={{ color: '#818cf8' }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider mb-0.5 grad-text">Repeat Last Session</p>
            <p className="text-gray-300 text-sm font-medium truncate">{lastSession.mission}</p>
            <p className="text-gray-600 text-xs">{lastSession.type}</p>
          </div>
          <span
            className="text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0"
            style={{ background: 'rgba(99,102,241,0.12)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)' }}
          >
            Use This
          </span>
        </button>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">

        {/* Work type */}
        <div>
          <label className="text-gray-400 text-xs font-medium uppercase tracking-wider block mb-3">
            Work Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            {workTypes.map(({ type: t, icon: Icon, desc, activeStyle }) => {
              const isSelected = type === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className="text-left p-4 rounded-2xl transition-all duration-200 hover:-translate-y-0.5"
                  style={
                    isSelected
                      ? activeStyle
                      : { background: '#111827', border: '1px solid #1F2937' }
                  }
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center mb-2.5"
                    style={isSelected ? { background: GRAD } : { background: '#1F2937' }}
                  >
                    <Icon size={13} className="text-white" />
                  </div>
                  <p className={`font-semibold text-sm mb-0.5 ${isSelected ? 'text-white' : 'text-gray-400'}`}>{t}</p>
                  <p className={`text-xs leading-snug ${isSelected ? 'text-gray-300' : 'text-gray-600'}`}>{desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mission */}
        <div>
          <label className="text-gray-400 text-xs font-medium uppercase tracking-wider block mb-2">
            <Target size={11} className="inline mr-1.5 mb-0.5" />
            Mission
          </label>
          <input
            type="text"
            value={mission}
            onChange={(e) => setMission(e.target.value)}
            required
            placeholder="What exactly will you accomplish this session?"
            className="input-field"
          />
          <p className="text-gray-700 text-xs mt-1.5">Be specific — vague missions produce vague results.</p>
        </div>

        {/* Duration */}
        <div>
          <label className="text-gray-400 text-xs font-medium uppercase tracking-wider block mb-3">
            <Clock size={11} className="inline mr-1.5 mb-0.5" />
            Duration
          </label>
          <div className="flex gap-3">
            {durations.map(({ mins, label, sub }) => (
              <button
                key={mins}
                type="button"
                onClick={() => setDuration(mins)}
                className="flex-1 py-3.5 rounded-xl text-center transition-all duration-200 hover:-translate-y-0.5"
                style={
                  duration === mins
                    ? {
                        background: 'rgba(99,102,241,0.12)',
                        border: '1px solid rgba(99,102,241,0.4)',
                        boxShadow: '0 0 20px rgba(99,102,241,0.2)',
                      }
                    : { background: '#111827', border: '1px solid #1F2937' }
                }
              >
                <p className={`font-bold text-sm ${duration === mins ? 'text-white' : 'text-gray-400'}`}>{label}</p>
                <p className={`text-xs mt-0.5 ${duration === mins ? 'text-indigo-300' : 'text-gray-700'}`}>{sub}</p>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary w-full py-4 text-base gap-2 mt-2"
        >
          <Play size={16} fill="currentColor" />
          Start Session — {duration} min
        </button>
      </form>
    </div>
  );
}
