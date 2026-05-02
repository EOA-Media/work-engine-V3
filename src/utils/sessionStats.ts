import { Session, OutreachOutputs, ProspectingOutputs, SalesOutputs, BuildingOutputs, DailyTargets, DEFAULT_TARGETS } from '../types';

export interface CategoryStats {
  emailsSent: number;
  callsMade: number;
  leadsFound: number;
  tasksDone: number;
}

export function aggregateStats(sessions: Session[]): CategoryStats {
  const stats: CategoryStats = {
    emailsSent: 0,
    callsMade: 0,
    leadsFound: 0,
    tasksDone: 0,
  };

  for (const s of sessions) {
    if (s.type === 'Outreach') {
      const o = s.outputs as OutreachOutputs;
      stats.emailsSent += o.emailsSent || 0;
      stats.callsMade  += o.callsMade  || 0;
    }
    if (s.type === 'Prospecting') {
      const o = s.outputs as ProspectingOutputs;
      stats.leadsFound += o.leadsFound || 0;
    }
    if (s.type === 'Sales') {
      const o = s.outputs as SalesOutputs;
      stats.callsMade += o.callsDone || 0;
    }
    if (s.type === 'Building') {
      const o = s.outputs as BuildingOutputs;
      if (o.taskCompleted) stats.tasksDone += 1;
    }
  }

  return stats;
}

export function checkTargets(stats: CategoryStats, targets: DailyTargets = DEFAULT_TARGETS) {
  return {
    outreach:    stats.emailsSent >= targets.emails || stats.callsMade >= targets.calls,
    prospecting: stats.leadsFound >= targets.leads,
    building:    stats.tasksDone  >= targets.building,
  };
}

export function totalHours(sessions: Session[]): number {
  return sessions.reduce((acc, s) => acc + (s.duration || 0), 0) / 60;
}
