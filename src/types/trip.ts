export type TripStatus = 'in_progress' | 'completed';

export interface TripRecord {
  id: string;
  startKm: number;
  endKm?: number;
  distanceKm?: number;
  description?: string;
  status: TripStatus;
  createdAt: string;
  completedAt?: string;
}

export interface TripSummary {
  totalKm: number;
  completedCount: number;
  lastTripDistance: number | null;
  activeTrip: TripRecord | null;
}

export interface TripBackupPayload {
  app: 'KM Livre';
  version: 1;
  exportedAt: string;
  records: TripRecord[];
}

export type AppTab = 'home' | 'history' | 'settings';
