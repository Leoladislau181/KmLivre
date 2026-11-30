import { TripBackupPayload, TripRecord, TripSummary } from '../types/trip';
import { calculateDistance, roundKm } from '../utils/kmMath';

const STORAGE_KEY = 'km_particular_records_v1';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `trip_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeDescription(desc?: string): string | undefined {
  if (typeof desc !== 'string') return undefined;
  const cleaned = desc.trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

export function loadTrips(): TripRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTripRecord);
  } catch {
    return [];
  }
}

export function saveTrips(records: TripRecord[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function computeSummary(records: TripRecord[]): TripSummary {
  const completed = getCompletedTripsSorted(records);
  const totalKm = roundKm(
    completed.reduce((acc, item) => {
      const dist =
        typeof item.distanceKm === 'number'
          ? item.distanceKm
          : typeof item.endKm === 'number'
            ? calculateDistance(item.startKm, item.endKm)
            : 0;
      return acc + Math.max(0, dist);
    }, 0)
  );

  const activeTrip =
    records.find((item) => item.status === 'in_progress') ?? null;

  const lastTripDistance =
    completed.length > 0
      ? (completed[0].distanceKm ??
        (typeof completed[0].endKm === 'number'
          ? calculateDistance(completed[0].startKm, completed[0].endKm)
          : 0))
      : null;

  return {
    totalKm,
    completedCount: completed.length,
    lastTripDistance,
    activeTrip,
  };
}

export function getCompletedTripsSorted(records: TripRecord[]): TripRecord[] {
  return records
    .filter((item) => item.status === 'completed' && typeof item.endKm === 'number')
    .sort((a, b) => {
      const timeA = new Date(a.completedAt ?? a.createdAt).getTime();
      const timeB = new Date(b.completedAt ?? b.createdAt).getTime();
      return timeB - timeA;
    });
}

export function startNewTrip(
  records: TripRecord[],
  startKm: number,
  description?: string
): TripRecord[] {
  if (records.some((r) => r.status === 'in_progress')) {
    throw new Error('Já existe uma saída particular em andamento.');
  }
  if (!Number.isFinite(startKm) || startKm <= 0) {
    throw new Error('O quilômetro inicial deve ser um número positivo.');
  }

  const newTrip: TripRecord = {
    id: generateId(),
    startKm: roundKm(startKm),
    description: sanitizeDescription(description),
    status: 'in_progress',
    createdAt: new Date().toISOString(),
  };

  const next = [newTrip, ...records];
  saveTrips(next);
  return next;
}

export function finishActiveTrip(
  records: TripRecord[],
  endKm: number
): { updated: TripRecord[]; finishedTrip: TripRecord } {
  const active = records.find((r) => r.status === 'in_progress');
  if (!active) {
    throw new Error('Não há nenhuma saída particular em andamento para finalizar.');
  }
  if (!Number.isFinite(endKm) || endKm < 0) {
    throw new Error('O quilômetro final informado é inválido.');
  }
  if (endKm < active.startKm) {
    throw new Error('O quilômetro final não pode ser menor que o inicial.');
  }

  const roundedEnd = roundKm(endKm);
  const distanceKm = calculateDistance(active.startKm, roundedEnd);
  const finishedTrip: TripRecord = {
    ...active,
    endKm: roundedEnd,
    distanceKm,
    status: 'completed',
    completedAt: new Date().toISOString(),
  };

  const updated = records.map((r) => (r.id === active.id ? finishedTrip : r));
  saveTrips(updated);
  return { updated, finishedTrip };
}

export function updateCompletedTrip(
  records: TripRecord[],
  id: string,
  startKm: number,
  endKm: number,
  description?: string
): TripRecord[] {
  const target = records.find((r) => r.id === id && r.status === 'completed');
  if (!target) {
    throw new Error('Registro não encontrado.');
  }
  if (!Number.isFinite(startKm) || startKm <= 0) {
    throw new Error('O quilômetro inicial deve ser maior que zero.');
  }
  if (!Number.isFinite(endKm) || endKm < startKm) {
    throw new Error('O quilômetro final não pode ser menor que o inicial.');
  }

  const roundedStart = roundKm(startKm);
  const roundedEnd = roundKm(endKm);
  const distanceKm = calculateDistance(roundedStart, roundedEnd);

  const updated = records.map((r) =>
    r.id === id
      ? {
          ...r,
          startKm: roundedStart,
          endKm: roundedEnd,
          distanceKm,
          description: sanitizeDescription(description),
        }
      : r
  );

  saveTrips(updated);
  return updated;
}

export function deleteTrip(records: TripRecord[], id: string): TripRecord[] {
  const updated = records.filter((r) => r.id !== id);
  saveTrips(updated);
  return updated;
}

export function clearAllTrips(): TripRecord[] {
  saveTrips([]);
  return [];
}

export function exportBackupJson(records: TripRecord[]): string {
  const payload: TripBackupPayload = {
    app: 'KM Livre',
    version: 1,
    exportedAt: new Date().toISOString(),
    records,
  };
  return JSON.stringify(payload, null, 2);
}

function isValidTripRecord(item: unknown): item is TripRecord {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;

  if (typeof r.id !== 'string' || r.id.trim().length === 0) return false;
  if (typeof r.startKm !== 'number' || !Number.isFinite(r.startKm) || r.startKm <= 0) {
    return false;
  }
  if (r.status !== 'in_progress' && r.status !== 'completed') return false;
  if (typeof r.createdAt !== 'string' || Number.isNaN(new Date(r.createdAt).getTime())) {
    return false;
  }
  if (r.description !== undefined && typeof r.description !== 'string') {
    return false;
  }

  if (r.status === 'completed') {
    if (typeof r.endKm !== 'number' || !Number.isFinite(r.endKm) || r.endKm < r.startKm) {
      return false;
    }
    if (
      r.distanceKm !== undefined &&
      (typeof r.distanceKm !== 'number' || !Number.isFinite(r.distanceKm) || r.distanceKm < 0)
    ) {
      return false;
    }
    if (
      r.completedAt !== undefined &&
      (typeof r.completedAt !== 'string' || Number.isNaN(new Date(r.completedAt).getTime()))
    ) {
      return false;
    }
  }

  return true;
}

export type BackupParseResult =
  | { valid: true; records: TripRecord[] }
  | { valid: false; error: string };

export function parseAndValidateBackup(jsonText: string): BackupParseResult {
  try {
    const parsed: unknown = JSON.parse(jsonText);

    let rawRecords: unknown;
    if (Array.isArray(parsed)) {
      rawRecords = parsed;
    } else if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as { records?: unknown }).records)
    ) {
      rawRecords = (parsed as { records: unknown[] }).records;
    } else {
      return {
        valid: false,
        error: 'Arquivo JSON inválido. Estrutura de backup não reconhecida.',
      };
    }

    const list = rawRecords as unknown[];
    const seenIds = new Set<string>();
    let inProgressCount = 0;
    const normalized: TripRecord[] = [];

    for (const entry of list) {
      if (!isValidTripRecord(entry)) {
        return {
          valid: false,
          error: 'O arquivo contém registros inválidos ou corrompidos.',
        };
      }
      if (seenIds.has(entry.id)) {
        return {
          valid: false,
          error: 'O arquivo contém registros com identificadores duplicados.',
        };
      }
      seenIds.add(entry.id);

      if (entry.status === 'in_progress') {
        inProgressCount += 1;
        if (inProgressCount > 1) {
          return {
            valid: false,
            error: 'O arquivo contém mais de uma saída em andamento simultaneamente.',
          };
        }
        normalized.push({
          id: entry.id,
          startKm: roundKm(entry.startKm),
          description: sanitizeDescription(entry.description),
          status: 'in_progress',
          createdAt: entry.createdAt,
        });
      } else {
        const endKm = roundKm(entry.endKm!);
        const startKm = roundKm(entry.startKm);
        normalized.push({
          id: entry.id,
          startKm,
          endKm,
          distanceKm: calculateDistance(startKm, endKm),
          description: sanitizeDescription(entry.description),
          status: 'completed',
          createdAt: entry.createdAt,
          completedAt: entry.completedAt ?? entry.createdAt,
        });
      }
    }

    return { valid: true, records: normalized };
  } catch {
    return {
      valid: false,
      error: 'Não foi possível ler o arquivo. Verifique se é um arquivo JSON válido.',
    };
  }
}
