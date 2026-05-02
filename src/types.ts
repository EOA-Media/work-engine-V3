export type WorkType = 'Building' | 'Outreach' | 'Prospecting' | 'Sales';

export interface OutreachOutputs {
  emailsSent: number;
  callsMade: number;
  replies: number;
}

export interface ProspectingOutputs {
  leadsFound: number;
}

export interface SalesOutputs {
  callsDone: number;
  dealsClosed: number;
}

export interface BuildingOutputs {
  taskCompleted: boolean;
  notes: string;
}

export type SessionOutputs = OutreachOutputs | ProspectingOutputs | SalesOutputs | BuildingOutputs;

export interface Session {
  id?: string;
  userId: string;
  userName: string;
  type: WorkType;
  mission: string;
  startTime: number;
  endTime: number;
  duration: number;
  outputs: SessionOutputs;
  notes: string;
}

export interface UserStreak {
  userId: string;
  currentStreak: number;
  lastDate: string;
}

export type TimeRange = 'today' | 'week' | 'month' | 'all';

export interface DailyTargets {
  emails: number;
  calls: number;
  leads: number;
  building: number;
}

export const DEFAULT_TARGETS: DailyTargets = {
  emails: 25,
  calls: 10,
  leads: 30,
  building: 1,
};
