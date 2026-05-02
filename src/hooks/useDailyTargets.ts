import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DailyTargets, DEFAULT_TARGETS } from '../types';

const DOC_ID = 'global';

export function useDailyTargets() {
  const [targets, setTargets] = useState<DailyTargets>(DEFAULT_TARGETS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ref = doc(db, 'dailyTargets', DOC_ID);
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setTargets({ ...DEFAULT_TARGETS, ...(snap.data() as DailyTargets) });
      } else {
        setDoc(ref, DEFAULT_TARGETS);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  async function saveTargets(updated: DailyTargets) {
    await setDoc(doc(db, 'dailyTargets', DOC_ID), updated);
  }

  return { targets, loading, saveTargets };
}
