import { useEffect, useState, useRef } from 'react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Session, DailyTargets, DEFAULT_TARGETS } from '../types';
import { aggregateStats, checkTargets } from '../utils/sessionStats';

function localDateStr(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function localYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return localDateStr(d);
}

interface StreakDoc {
  userId: string;
  userEmail: string;
  userName: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string;
  updatedAt: unknown;
}

export function useStreak(
  userId: string,
  userEmail: string,
  userName: string,
  todaySessions: Session[],
  targets: DailyTargets = DEFAULT_TARGETS,
) {
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);

  /* Track latest streak doc fields in a ref so the write effect can read them
     without needing them as dependencies (avoids update loops). */
  const docRef = useRef<Partial<StreakDoc>>({});

  /* ── 1. Listen to the streak doc ── */
  useEffect(() => {
    if (!userId) return;
    const ref = doc(db, 'streaks', userId);
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data() as StreakDoc;
        docRef.current = data;
        setCurrentStreak(data.currentStreak ?? 0);
        setLongestStreak(data.longestStreak ?? 0);
      } else {
        docRef.current = {};
        setCurrentStreak(0);
        setLongestStreak(0);
      }
    });
    return unsub;
  }, [userId]);

  /* ── 2. Write when targets are met ── */
  useEffect(() => {
    if (!userId) return;

    const stats  = aggregateStats(todaySessions);
    const checks = checkTargets(stats, targets);
    const allMet = checks.outreach && checks.prospecting && checks.building;

    if (!allMet) return;

    const todayStr     = localDateStr();
    const yesterdayStr = localYesterdayStr();
    const stored       = docRef.current;

    /* Already recorded today — nothing to write */
    if (stored.lastCompletedDate === todayStr) return;

    const prevStreak =
      stored.lastCompletedDate === yesterdayStr
        ? (stored.currentStreak ?? 0)
        : 0;

    const newCurrent = prevStreak + 1;
    const newLongest = Math.max(stored.longestStreak ?? 0, newCurrent);

    const ref = doc(db, 'streaks', userId);
    setDoc(ref, {
      userId,
      userEmail,
      userName,
      currentStreak: newCurrent,
      longestStreak: newLongest,
      lastCompletedDate: todayStr,
      updatedAt: serverTimestamp(),
    } satisfies Omit<StreakDoc, 'updatedAt'> & { updatedAt: unknown });
  }, [userId, userEmail, userName, todaySessions, targets]);

  return { currentStreak, longestStreak };
}
