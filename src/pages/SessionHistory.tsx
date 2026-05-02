import { useState } from 'react';
import { useMonthSessions, useSessions } from '../hooks/useSessions';
import { useAuth } from '../context/AuthContext';
import { Session, OutreachOutputs, ProspectingOutputs, SalesOutputs, BuildingOutputs } from '../types';
import { History, Clock, User, LayoutGrid, Calendar, X, ChevronLeft, ChevronRight } from 'lucide-react';

const GRAD = 'linear-gradient(90deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)';

const KAMIL_COLOR = { solid: '#3b82f6', bg: 'rgba(59,130,246,0.18)', border: 'rgba(59,130,246,0.35)', text: '#93c5fd' };
const WILL_COLOR  = { solid: '#14b8a6', bg: 'rgba(20,184,166,0.18)', border: 'rgba(20,184,166,0.35)', text: '#5eead4' };

function userColor(name: string) {
  return name === 'Kamil' ? KAMIL_COLOR : WILL_COLOR;
}

/* ─────────────────────────────────────────────────────────────── */
/* Work Calendar                                                   */
/* ─────────────────────────────────────────────────────────────── */
interface CalendarProps {
  allSessions: Session[];
  calYear: number;
  calMonth: number;
  onChangeMonth: (year: number, month: number) => void;
  rangeStart: number | null;
  rangeEnd: number | null;
  onDayClick: (day: number) => void;
  onClear: () => void;
}

function WorkCalendar({
  allSessions,
  calYear,
  calMonth,
  onChangeMonth,
  rangeStart,
  rangeEnd,
  onDayClick,
  onClear,
}: CalendarProps) {
  const today    = new Date();
  const isCurrentMonth = calYear === today.getFullYear() && calMonth === today.getMonth();

  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDow    = new Date(calYear, calMonth, 1).getDay();

  const dayUsers: Record<number, Set<string>> = {};
  for (const s of allSessions) {
    const d = new Date(s.startTime);
    if (d.getFullYear() === calYear && d.getMonth() === calMonth) {
      const day = d.getDate();
      if (!dayUsers[day]) dayUsers[day] = new Set();
      dayUsers[day].add(s.userName);
    }
  }

  const lo = rangeStart !== null && rangeEnd !== null ? Math.min(rangeStart, rangeEnd) : rangeStart;
  const hi = rangeStart !== null && rangeEnd !== null ? Math.max(rangeStart, rangeEnd) : rangeStart;

  function isFutureDay(day: number) {
    if (!isCurrentMonth) {
      const then = new Date(calYear, calMonth, day);
      return then > today;
    }
    return calYear === today.getFullYear() && calMonth === today.getMonth() && day > today.getDate();
  }

  function isInRange(day: number) {
    if (lo === null || hi === null) return false;
    return day >= lo && day <= hi;
  }

  function isRangeEdge(day: number) {
    return day === lo || day === hi;
  }

  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthName = new Date(calYear, calMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  function prevMonth() {
    if (calMonth === 0) onChangeMonth(calYear - 1, 11);
    else onChangeMonth(calYear, calMonth - 1);
  }

  function nextMonth() {
    const nextDate = new Date(calYear, calMonth + 1, 1);
    if (nextDate > today) return;
    if (calMonth === 11) onChangeMonth(calYear + 1, 0);
    else onChangeMonth(calYear, calMonth + 1);
  }

  const canGoNext = new Date(calYear, calMonth + 1, 1) <= today;

  function getDayBg(day: number): React.CSSProperties {
    const future  = isFutureDay(day);
    const isToday = isCurrentMonth && day === today.getDate();
    const edge    = isRangeEdge(day);
    const inRange = isInRange(day);
    const users   = dayUsers[day];

    if (future) return { color: '#374151' };

    if (edge) {
      return { background: GRAD, color: '#fff', boxShadow: '0 0 14px rgba(99,102,241,0.45)', zIndex: 1 };
    }

    if (inRange) {
      return { background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)' };
    }

    if (isToday && !users) {
      return { background: 'rgba(99,102,241,0.12)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)' };
    }

    if (!users) {
      return { background: 'rgba(239,68,68,0.06)', color: '#4B5563', border: '1px solid rgba(239,68,68,0.1)' };
    }

    const hasKamil = users.has('Kamil');
    const hasWill  = users.has('Will');

    if (hasKamil && hasWill) {
      return {
        background: `linear-gradient(135deg, ${KAMIL_COLOR.solid} 0%, ${KAMIL_COLOR.solid} 48%, #0f172a 48%, #0f172a 52%, ${WILL_COLOR.solid} 52%, ${WILL_COLOR.solid} 100%)`,
        color: '#fff',
        boxShadow: isToday ? '0 0 10px rgba(59,130,246,0.3)' : undefined,
      };
    }
    if (hasKamil) {
      return {
        background: KAMIL_COLOR.bg,
        color: KAMIL_COLOR.text,
        border: `1px solid ${KAMIL_COLOR.border}`,
        boxShadow: isToday ? `0 0 10px ${KAMIL_COLOR.solid}40` : undefined,
      };
    }
    return {
      background: WILL_COLOR.bg,
      color: WILL_COLOR.text,
      border: `1px solid ${WILL_COLOR.border}`,
      boxShadow: isToday ? `0 0 10px ${WILL_COLOR.solid}40` : undefined,
    };
  }

  const hasSelection = rangeStart !== null;

  return (
    <div
      className="rounded-2xl p-5 mb-8"
      style={{ background: '#111827', border: '1px solid #1F2937', boxShadow: '0 4px 20px rgba(0,0,0,0.25)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}
          >
            <Calendar size={12} style={{ color: '#818cf8' }} />
          </div>
          <div>
            <p className="text-white text-sm font-semibold leading-none">Work Calendar</p>
            <p className="text-gray-600 text-xs mt-0.5">
              {hasSelection
                ? lo === hi
                  ? `${new Date(calYear, calMonth, lo!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                  : `${new Date(calYear, calMonth, lo!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${new Date(calYear, calMonth, hi!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                : 'Click a day or drag a range'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasSelection && (
            <button
              onClick={onClear}
              className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors"
              style={{ background: 'rgba(255,255,255,0.05)', color: '#9CA3AF', border: '1px solid #1F2937' }}
            >
              <X size={11} /> Clear
            </button>
          )}
          {/* Month nav */}
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
              style={{ color: '#6B7280' }}
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-gray-400 text-xs font-semibold min-w-[110px] text-center">{monthName}</span>
            <button
              onClick={nextMonth}
              disabled={!canGoNext}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5 disabled:opacity-30 disabled:cursor-default"
              style={{ color: '#6B7280' }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {dayLabels.map((d, i) => (
          <div key={i} className="text-center text-gray-600 text-[10px] font-medium py-1">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={i} />;
          const future = isFutureDay(day);
          return (
            <button
              key={i}
              onClick={() => !future ? onDayClick(day) : undefined}
              disabled={future}
              className="aspect-square rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-100 relative"
              style={{ ...getDayBg(day), cursor: future ? 'default' : 'pointer' }}
              onMouseEnter={(e) => {
                if (!future && !isRangeEdge(day)) {
                  (e.currentTarget as HTMLElement).style.opacity = '0.8';
                  (e.currentTarget as HTMLElement).style.transform = 'scale(1.06)';
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.opacity = '1';
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
              }}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center flex-wrap gap-x-5 gap-y-2 mt-4 pt-4" style={{ borderTop: '1px solid #1F2937' }}>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm" style={{ background: KAMIL_COLOR.bg, border: `1px solid ${KAMIL_COLOR.border}` }} />
          <span className="text-xs font-medium" style={{ color: KAMIL_COLOR.text }}>Kamil</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm" style={{ background: WILL_COLOR.bg, border: `1px solid ${WILL_COLOR.border}` }} />
          <span className="text-xs font-medium" style={{ color: WILL_COLOR.text }}>Will</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-sm"
            style={{ background: `linear-gradient(135deg, ${KAMIL_COLOR.solid} 0%, ${KAMIL_COLOR.solid} 48%, #0f172a 48%, #0f172a 52%, ${WILL_COLOR.solid} 52%)` }}
          />
          <span className="text-gray-500 text-xs">Both worked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm" style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.2)' }} />
          <span className="text-gray-600 text-xs">No sessions</span>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <div className="w-3 h-3 rounded-sm" style={{ background: GRAD }} />
          <span className="text-gray-500 text-xs">Selected</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Output Pills                                                    */
/* ─────────────────────────────────────────────────────────────── */
function OutputPills({ session }: { session: Session }) {
  const items: string[] = [];

  if (session.type === 'Outreach') {
    const o = session.outputs as OutreachOutputs;
    if (o.emailsSent)  items.push(`${o.emailsSent} emails`);
    if (o.callsMade)   items.push(`${o.callsMade} calls`);
    if (o.replies)     items.push(`${o.replies} replies`);
  } else if (session.type === 'Prospecting') {
    const o = session.outputs as ProspectingOutputs;
    if (o.leadsFound)  items.push(`${o.leadsFound} leads`);
  } else if (session.type === 'Sales') {
    const o = session.outputs as SalesOutputs;
    if (o.callsDone)   items.push(`${o.callsDone} calls`);
    if (o.dealsClosed) items.push(`${o.dealsClosed} deals`);
  } else if (session.type === 'Building') {
    const o = session.outputs as BuildingOutputs;
    items.push(o.taskCompleted ? 'Task completed' : 'Incomplete');
  }

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {items.map((item) => (
        <span
          key={item}
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{ background: '#1F2937', color: '#9CA3AF', border: '1px solid #374151' }}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Session Card                                                    */
/* ─────────────────────────────────────────────────────────────── */
function SessionCard({ session }: { session: Session }) {
  const badgeClass: Record<string, string> = {
    Building:    'badge-building',
    Outreach:    'badge-outreach',
    Prospecting: 'badge-prospecting',
    Sales:       'badge-sales',
  };
  const building = session.type === 'Building' ? session.outputs as BuildingOutputs : null;
  const date = new Date(session.startTime);
  const uc = userColor(session.userName);

  return (
    <div
      className="rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5"
      style={{ background: '#111827', border: '1px solid #1F2937', boxShadow: '0 2px 12px rgba(0,0,0,0.25)' }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,0.3)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.35), 0 0 20px rgba(99,102,241,0.08)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = '#1F2937';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.25)';
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            <span className={`badge ${badgeClass[session.type]}`}>{session.type}</span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={{ background: uc.bg, color: uc.text, border: `1px solid ${uc.border}` }}
            >
              {session.userName}
            </span>
          </div>
          <p className="text-gray-100 text-sm font-medium leading-snug">{session.mission}</p>
          <OutputPills session={session} />
          {session.notes && (
            <p className="text-gray-600 text-xs mt-2 italic">"{session.notes}"</p>
          )}
          {building?.notes && (
            <p className="text-gray-600 text-xs mt-1 italic">"{building.notes}"</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="text-gray-400 text-xs font-medium">
            {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
          <p className="text-gray-600 text-xs mt-0.5">
            {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
          <div className="flex items-center justify-end gap-1 mt-1.5">
            <Clock size={10} className="text-gray-700" />
            <span className="text-gray-700 text-xs">{session.duration}m</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Session History Page                                            */
/* ─────────────────────────────────────────────────────────────── */
export default function SessionHistory() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'mine' | 'all'>('mine');

  /* Calendar month state */
  const today = new Date();
  const [calYear,  setCalYear]  = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  /* Range selection: first click = rangeStart, second click = rangeEnd */
  const [rangeStart, setRangeStart] = useState<number | null>(null);
  const [rangeEnd,   setRangeEnd]   = useState<number | null>(null);
  const [pickingEnd, setPickingEnd] = useState(false);

  function handleDayClick(day: number) {
    if (!pickingEnd) {
      setRangeStart(day);
      setRangeEnd(null);
      setPickingEnd(true);
    } else {
      setRangeEnd(day);
      setPickingEnd(false);
    }
  }

  function handleClear() {
    setRangeStart(null);
    setRangeEnd(null);
    setPickingEnd(false);
  }

  function handleChangeMonth(y: number, m: number) {
    setCalYear(y);
    setCalMonth(m);
    handleClear();
  }

  /* All sessions for the displayed calendar month (always all users for the calendar dots) */
  const { sessions: calendarSessions } = useMonthSessions(calYear, calMonth);

  /* Session list: filtered by Mine/All and by the selected month */
  const { sessions: allMonthSessions, loading } = useMonthSessions(
    calYear,
    calMonth,
    filter === 'mine' ? user?.uid : undefined,
  );

  /* Apply date range filter on top */
  const lo = rangeStart !== null && rangeEnd !== null ? Math.min(rangeStart, rangeEnd) : rangeStart;
  const hi = rangeStart !== null && rangeEnd !== null ? Math.max(rangeStart, rangeEnd) : rangeStart;

  const visibleSessions = lo !== null
    ? allMonthSessions.filter((s) => {
        const d = new Date(s.startTime).getDate();
        return d >= lo && d <= (hi ?? lo);
      })
    : allMonthSessions;

  const grouped = visibleSessions.reduce<Record<string, Session[]>>((acc, s) => {
    const key = new Date(s.startTime).toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric',
    });
    if (!acc[key]) acc[key] = [];
    acc[key].push(s);
    return acc;
  }, {});

  const selectionLabel = (() => {
    if (lo === null) return `${allMonthSessions.length} sessions recorded`;
    const loStr = new Date(calYear, calMonth, lo).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (hi === null || hi === lo) return `${visibleSessions.length} session${visibleSessions.length !== 1 ? 's' : ''} on ${loStr}`;
    const hiStr = new Date(calYear, calMonth, hi).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${visibleSessions.length} session${visibleSessions.length !== 1 ? 's' : ''} from ${loStr} – ${hiStr}`;
  })();

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1 grad-text">Session Log</p>
          <h1 className="text-white text-2xl font-bold">History</h1>
          <p className="text-gray-500 text-sm mt-0.5">{selectionLabel}</p>
          {pickingEnd && rangeStart !== null && (
            <p className="text-xs mt-1" style={{ color: '#818cf8' }}>
              Now click an end date to complete the range
            </p>
          )}
        </div>

        {/* Filter toggle */}
        <div
          className="flex p-1 rounded-xl gap-1"
          style={{ background: '#111827', border: '1px solid #1F2937' }}
        >
          {(['mine', 'all'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5"
              style={
                filter === f
                  ? { background: GRAD, color: '#fff', boxShadow: '0 0 14px rgba(99,102,241,0.35)' }
                  : { color: '#6B7280' }
              }
            >
              {f === 'mine' ? <User size={10} /> : <LayoutGrid size={10} />}
              {f === 'mine' ? 'Mine' : 'All'}
            </button>
          ))}
        </div>
      </div>

      <WorkCalendar
        allSessions={calendarSessions}
        calYear={calYear}
        calMonth={calMonth}
        onChangeMonth={handleChangeMonth}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        onDayClick={handleDayClick}
        onClear={handleClear}
      />

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div
            className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: '#4F46E5', borderTopColor: 'transparent' }}
          />
        </div>
      ) : visibleSessions.length === 0 ? (
        <div className="text-center py-16">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: '#111827', border: '1px solid #1F2937' }}
          >
            <History size={22} className="text-gray-700" />
          </div>
          <p className="text-gray-500 text-sm font-medium">
            {lo !== null ? 'No sessions in selected range' : 'No sessions this month'}
          </p>
          <p className="text-gray-700 text-xs mt-1">
            {lo !== null ? 'Clear the filter or pick a different range.' : 'Start a session to build your history.'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([date, daySessions]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-3">
                <p className="text-gray-500 text-xs font-semibold whitespace-nowrap">{date}</p>
                <div className="flex-1 h-px" style={{ background: '#1F2937' }} />
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
                  style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)' }}
                >
                  {daySessions.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {daySessions.map((s) => <SessionCard key={s.id} session={s} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
