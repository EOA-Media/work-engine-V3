import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { WorkType, OutreachOutputs, ProspectingOutputs, SalesOutputs, BuildingOutputs } from '../types';
import { Square, ChevronRight, CheckSquare } from 'lucide-react';

function pad(n: number) { return n.toString().padStart(2, '0'); }
function formatTime(secs: number) { return `${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`; }

/* ── Balanced grad ────────────────────────────────────── */
const GRAD_PRIMARY = 'linear-gradient(90deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)';
const GRAD_URGENT  = 'linear-gradient(90deg, #dc2626 0%, #ef4444 50%, #f97316 100%)';

/* ── Number input ─────────────────────────────────────── */
function NumInput({ label, value, setter }: { label: string; value: number; setter: (v: number) => void }) {
  return (
    <div>
      <label className="text-gray-400 text-xs font-medium block mb-1.5">{label}</label>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => setter(Number(e.target.value))}
        className="input-field"
      />
    </div>
  );
}

/* ── End session modal ────────────────────────────────── */
function EndSessionModal({
  type,
  onSave,
  onCancel,
}: {
  type: WorkType;
  onSave: (outputs: OutreachOutputs | ProspectingOutputs | SalesOutputs | BuildingOutputs, notes: string) => void;
  onCancel: () => void;
}) {
  const [notes,          setNotes]          = useState('');
  const [emailsSent,     setEmailsSent]     = useState(0);
  const [callsMade,      setCallsMade]      = useState(0);
  const [replies,        setReplies]        = useState(0);
  const [leadsFound,     setLeadsFound]     = useState(0);
  const [callsDone,      setCallsDone]      = useState(0);
  const [dealsClosed,    setDealsClosed]    = useState(0);
  const [taskCompleted,  setTaskCompleted]  = useState(false);
  const [buildingNotes,  setBuildingNotes]  = useState('');

  function handleSave() {
    let outputs: OutreachOutputs | ProspectingOutputs | SalesOutputs | BuildingOutputs;
    if      (type === 'Outreach')    outputs = { emailsSent, callsMade, replies };
    else if (type === 'Prospecting') outputs = { leadsFound };
    else if (type === 'Sales')       outputs = { callsDone, dealsClosed };
    else                             outputs = { taskCompleted, notes: buildingNotes };
    onSave(outputs, notes);
  }

  return (
    <div
      className="fixed inset-0 flex items-end md:items-center justify-center z-50 p-4"
      style={{ background: 'rgba(11,15,26,0.88)', backdropFilter: 'blur(12px)' }}
    >
      <div
        className="w-full max-w-md rounded-2xl animate-slide-up overflow-y-auto"
        style={{
          maxHeight: '90vh',
          background: '#111827',
          border: '1px solid rgba(99,102,241,0.3)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 48px rgba(99,102,241,0.15)',
        }}
      >
        <div className="p-6">
          {/* Header stripe */}
          <div
            className="h-1 w-16 rounded-full mb-5"
            style={{ background: GRAD_PRIMARY }}
          />
          <h2 className="text-white text-base font-bold mb-0.5">Session Complete</h2>
          <p className="text-gray-500 text-xs mb-5">Log your outputs for this {type} session</p>

          <div className="space-y-4">
            {type === 'Outreach' && (
              <>
                <NumInput label="Emails Sent"  value={emailsSent}  setter={setEmailsSent}  />
                <NumInput label="Calls Made"   value={callsMade}   setter={setCallsMade}   />
                <NumInput label="Replies"      value={replies}     setter={setReplies}     />
              </>
            )}
            {type === 'Prospecting' && (
              <NumInput label="Leads Found" value={leadsFound} setter={setLeadsFound} />
            )}
            {type === 'Sales' && (
              <>
                <NumInput label="Calls Done"    value={callsDone}   setter={setCallsDone}   />
                <NumInput label="Deals Closed"  value={dealsClosed} setter={setDealsClosed} />
              </>
            )}
            {type === 'Building' && (
              <>
                <div>
                  <label className="text-gray-400 text-xs font-medium block mb-2">Task Completed?</label>
                  <div className="flex gap-3">
                    {([true, false] as const).map((v) => (
                      <button
                        key={String(v)}
                        type="button"
                        onClick={() => setTaskCompleted(v)}
                        className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2"
                        style={
                          taskCompleted === v
                            ? { background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.4)', color: '#fff' }
                            : { background: 'rgba(255,255,255,0.03)', border: '1px solid #1F2937', color: '#6B7280' }
                        }
                      >
                        {v && <CheckSquare size={13} />}
                        {v ? 'Yes' : 'No'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-gray-400 text-xs font-medium block mb-1.5">What did you build?</label>
                  <textarea
                    value={buildingNotes}
                    onChange={(e) => setBuildingNotes(e.target.value)}
                    rows={2}
                    className="input-field resize-none"
                    placeholder="Describe what you built..."
                  />
                </div>
              </>
            )}
            <div>
              <label className="text-gray-400 text-xs font-medium block mb-1.5">General Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="input-field resize-none"
                placeholder="Blockers, wins, observations..."
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button onClick={onCancel} className="btn-ghost flex-1 py-3">Cancel</button>
            <button
              onClick={handleSave}
              className="btn-primary flex-1 py-3 gap-1.5"
            >
              Save Session
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Focus mode page ──────────────────────────────────── */
export default function FocusMode() {
  const { activeSession, setActiveSession } = useSession();
  const { user, userName } = useAuth();
  const navigate     = useNavigate();
  const [secondsLeft, setSecondsLeft] = useState(() =>
    activeSession ? activeSession.duration * 60 : 0
  );
  const [showModal, setShowModal] = useState(false);
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    if (!activeSession) navigate('/start');
  }, [activeSession, navigate]);

  useEffect(() => {
    if (secondsLeft <= 0) { setShowModal(true); return; }
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const handleSave = useCallback(
    async (outputs: OutreachOutputs | ProspectingOutputs | SalesOutputs | BuildingOutputs, notes: string) => {
      if (!activeSession || !user) return;
      setSaving(true);
      try {
        const endTime = Date.now();
        const actualDuration = Math.round((endTime - activeSession.startTime) / 60000);
        await addDoc(collection(db, 'sessions'), {
          userId: user.uid, userEmail: user.email, userName: userName ?? 'Unknown',
          type: activeSession.type, mission: activeSession.mission,
          startTime: activeSession.startTime, endTime,
          duration: actualDuration, outputs, notes,
        });
        setActiveSession(null);
        navigate('/');
      } catch (err) {
        console.error(err);
        setSaving(false);
      }
    },
    [activeSession, user, setActiveSession, navigate]
  );

  if (!activeSession) return null;

  const totalSecs = activeSession.duration * 60;
  const progress  = (secondsLeft / totalSecs) * 100;
  const isUrgent  = secondsLeft < 60;

  /* SVG ring */
  const r = 88;
  const circumference    = 2 * Math.PI * r;
  const strokeDashoffset = circumference * (1 - progress / 100);

  const typeMeta: Record<WorkType, { color: string; bg: string }> = {
    Building:    { color: '#38bdf8', bg: 'rgba(14,165,233,0.1)'  },
    Outreach:    { color: '#818cf8', bg: 'rgba(99,102,241,0.12)' },
    Prospecting: { color: '#fbbf24', bg: 'rgba(245,158,11,0.1)'  },
    Sales:       { color: '#34d399', bg: 'rgba(16,185,129,0.1)'  },
  };
  const { color, bg } = typeMeta[activeSession.type];

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{ backgroundColor: '#0B0F1A' }}
    >
      {/* Ambient glow — balanced blue+purple radial */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 55% 40% at 50% 50%, rgba(37,99,235,0.06) 0%, rgba(99,102,241,0.06) 50%, rgba(124,58,237,0.05) 100%, transparent 100%)',
        }}
      />

      <div className="max-w-xs w-full text-center relative z-10 animate-fade-in">

        {/* Type badge */}
        <div className="flex justify-center mb-4">
          <span
            className="text-xs font-semibold px-3 py-1.5 rounded-full tracking-widest uppercase"
            style={{ background: bg, color, border: `1px solid ${color}40` }}
          >
            {activeSession.type}
          </span>
        </div>

        <h2 className="text-gray-100 text-xl font-semibold leading-snug mb-10 px-4">
          {activeSession.mission}
        </h2>

        {/* SVG countdown ring */}
        <div className="relative w-56 h-56 mx-auto mb-10">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <defs>
              <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%"   stopColor="#2563EB" />
                <stop offset="50%"  stopColor="#4F46E5" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
              <linearGradient id="ringUrgent" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%"   stopColor="#dc2626" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
              <filter id="ringGlow">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            {/* Track */}
            <circle cx="100" cy="100" r={r} fill="none" stroke="#1F2937" strokeWidth="7" />
            {/* Progress */}
            <circle
              cx="100" cy="100" r={r}
              fill="none"
              stroke={`url(#${isUrgent ? 'ringUrgent' : 'ringGrad'})`}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              filter="url(#ringGlow)"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="text-5xl font-mono font-bold tabular-nums"
              style={isUrgent ? { color: '#f87171' } : { color: '#fff' }}
            >
              {formatTime(secondsLeft)}
            </span>
            <span className="text-gray-600 text-xs mt-1 uppercase tracking-widest">remaining</span>
          </div>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="btn-ghost flex items-center justify-center gap-2.5 mx-auto px-8 py-3.5"
        >
          <Square size={13} fill="currentColor" />
          End Session
        </button>

        <p className="text-xs mt-5 font-medium grad-text">
          Stay locked in. Every minute counts.
        </p>
      </div>

      {showModal && !saving && (
        <EndSessionModal
          type={activeSession.type}
          onSave={handleSave}
          onCancel={() => setShowModal(false)}
        />
      )}

      {saving && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: 'rgba(11,15,26,0.75)', backdropFilter: 'blur(8px)' }}
        >
          <div className="text-center">
            <div
              className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-3"
              style={{ borderColor: '#4F46E5', borderTopColor: 'transparent' }}
            />
            <p className="text-gray-400 text-sm">Saving session...</p>
          </div>
        </div>
      )}
    </div>
  );
}
