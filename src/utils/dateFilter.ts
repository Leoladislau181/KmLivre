import { TripRecord } from '../types/trip';
import { calculateDistance, formatDatePtBr, roundKm } from './kmMath';

export type HistoryTimeFilter =
  | 'all'
  | 'today'
  | 'week'
  | 'month'
  | 'custom';

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateInputStart(value: string): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function parseDateInputEnd(value: string): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

export function getFilterDateRange(
  filter: HistoryTimeFilter,
  customStart: string,
  customEnd: string,
  now: Date = new Date()
): DateRange {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  if (filter === 'all') {
    return { start: null, end: null };
  }

  if (filter === 'today') {
    return {
      start: new Date(year, month, date, 0, 0, 0, 0),
      end: new Date(year, month, date, 23, 59, 59, 999),
    };
  }

  if (filter === 'week') {
    // Semana inicia na segunda-feira (1) e finaliza no domingo (0 -> +6 dias da segunda)
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(year, month, date - diffToMonday, 0, 0, 0, 0);
    const sunday = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + 6,
      23,
      59,
      59,
      999
    );
    return { start: monday, end: sunday };
  }

  if (filter === 'month') {
    return {
      start: new Date(year, month, 1, 0, 0, 0, 0),
      end: new Date(year, month + 1, 0, 23, 59, 59, 999),
    };
  }

  return {
    start: parseDateInputStart(customStart),
    end: parseDateInputEnd(customEnd),
  };
}

export function getFilterPeriodLabel(
  filter: HistoryTimeFilter,
  range: DateRange
): string | null {
  if (filter === 'all') return null;

  if (filter === 'today' && range.start) {
    return `Hoje: ${formatDatePtBr(range.start.toISOString())}`;
  }

  if (filter === 'week' && range.start && range.end) {
    return `Seg a Dom: ${formatDatePtBr(range.start.toISOString())} – ${formatDatePtBr(range.end.toISOString())}`;
  }

  if (filter === 'month' && range.start) {
    const label = new Intl.DateTimeFormat('pt-BR', {
      month: 'long',
      year: 'numeric',
    }).format(range.start);
    return `Mês: ${label.charAt(0).toUpperCase() + label.slice(1)}`;
  }

  if (filter === 'custom') {
    if (range.start && range.end) {
      return `Período: ${formatDatePtBr(range.start.toISOString())} – ${formatDatePtBr(range.end.toISOString())}`;
    }
    if (range.start) {
      return `A partir de ${formatDatePtBr(range.start.toISOString())}`;
    }
    if (range.end) {
      return `Até ${formatDatePtBr(range.end.toISOString())}`;
    }
  }

  return null;
}

export function filterTripsByDateRange(
  trips: TripRecord[],
  range: DateRange
): TripRecord[] {
  if (!range.start && !range.end) return trips;

  const startMs = range.start ? range.start.getTime() : null;
  const endMs = range.end ? range.end.getTime() : null;

  if (startMs !== null && endMs !== null && startMs > endMs) {
    return [];
  }

  return trips.filter((trip) => {
    const tripTime = new Date(trip.completedAt ?? trip.createdAt).getTime();
    if (Number.isNaN(tripTime)) return false;
    if (startMs !== null && tripTime < startMs) return false;
    if (endMs !== null && tripTime > endMs) return false;
    return true;
  });
}

export function sumTripsDistance(trips: TripRecord[]): number {
  return roundKm(
    trips.reduce((acc, item) => {
      const dist =
        typeof item.distanceKm === 'number'
          ? item.distanceKm
          : typeof item.endKm === 'number'
            ? calculateDistance(item.startKm, item.endKm)
            : 0;
      return acc + Math.max(0, dist);
    }, 0)
  );
}
