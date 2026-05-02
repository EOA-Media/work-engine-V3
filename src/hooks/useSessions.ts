import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Session, TimeRange } from '../types';

function getRangeTimestamps(range: TimeRange): { start: number; end: number } | null {
  const now = new Date();
  if (range === 'all') return null;

  const start = new Date();
  const end   = new Date();
  end.setHours(23, 59, 59, 999);

  if (range === 'today') {
    start.setHours(0, 0, 0, 0);
  } else if (range === 'week') {
    const day = now.getDay(); // 0=Sun
    start.setDate(now.getDate() - day);
    start.setHours(0, 0, 0, 0);
  } else if (range === 'month') {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }

  return { start: start.getTime(), end: end.getTime() };
}

export function useRangedSessions(range: TimeRange) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    setLoading(true);
    const bounds = getRangeTimestamps(range);

    const q = bounds
      ? query(
          collection(db, 'sessions'),
          where('startTime', '>=', bounds.start),
          where('startTime', '<=', bounds.end),
          orderBy('startTime', 'desc'),
        )
      : query(collection(db, 'sessions'), orderBy('startTime', 'desc'));

    const unsub = onSnapshot(q, (snap) => {
      setSessions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Session)));
      setLoading(false);
    });

    return unsub;
  }, [range]);

  return { sessions, loading };
}

export function useSessions(filterUserId?: string) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = filterUserId
      ? query(collection(db, 'sessions'), where('userId', '==', filterUserId), orderBy('startTime', 'desc'))
      : query(collection(db, 'sessions'), orderBy('startTime', 'desc'));

    const unsub = onSnapshot(q, (snap) => {
      setSessions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Session)));
      setLoading(false);
    });

    return unsub;
  }, [filterUserId]);

  return { sessions, loading };
}

export function useTodaySessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, 'sessions'),
      where('startTime', '>=', start.getTime()),
      where('startTime', '<=', end.getTime()),
      orderBy('startTime', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      setSessions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Session)));
      setLoading(false);
    });

    return unsub;
  }, []);

  return { sessions, loading };
}

export function useWeeklySessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    const start = new Date();
    const day = now.getDay();
    start.setDate(now.getDate() - day);
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, 'sessions'),
      where('startTime', '>=', start.getTime()),
      where('startTime', '<=', end.getTime()),
      orderBy('startTime', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      setSessions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Session)));
      setLoading(false);
    });

    return unsub;
  }, []);

  return { sessions, loading };
}

export function useCurrentMonthSessions(userId?: string) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const q = userId
      ? query(
          collection(db, 'sessions'),
          where('userId', '==', userId),
          where('startTime', '>=', start.getTime()),
          where('startTime', '<=', end.getTime()),
          orderBy('startTime', 'desc')
        )
      : query(
          collection(db, 'sessions'),
          where('startTime', '>=', start.getTime()),
          where('startTime', '<=', end.getTime()),
          orderBy('startTime', 'desc')
        );

    const unsub = onSnapshot(q, (snap) => {
      setSessions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Session)));
      setLoading(false);
    });

    return unsub;
  }, [userId]);

  return { sessions, loading };
}

export function useMonthSessions(year: number, month: number, userId?: string) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end   = new Date(year, month + 1, 0, 23, 59, 59, 999);

    const q = userId
      ? query(
          collection(db, 'sessions'),
          where('userId', '==', userId),
          where('startTime', '>=', start.getTime()),
          where('startTime', '<=', end.getTime()),
          orderBy('startTime', 'desc')
        )
      : query(
          collection(db, 'sessions'),
          where('startTime', '>=', start.getTime()),
          where('startTime', '<=', end.getTime()),
          orderBy('startTime', 'desc')
        );

    const unsub = onSnapshot(q, (snap) => {
      setSessions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Session)));
      setLoading(false);
    });

    return unsub;
  }, [year, month, userId]);

  return { sessions, loading };
}

export function useRecentUserSessions(userId: string, limit = 5) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const q = query(
      collection(db, 'sessions'),
      where('userId', '==', userId),
      orderBy('startTime', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      setSessions(snap.docs.slice(0, limit).map((d) => ({ id: d.id, ...d.data() } as Session)));
      setLoading(false);
    });

    return unsub;
  }, [userId, limit]);

  return { sessions, loading };
}
