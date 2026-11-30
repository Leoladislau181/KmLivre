export function roundKm(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function parseOdometerInput(raw: string): number | null {
  const trimmed = raw.trim().replace(/\s+/g, '');
  if (!trimmed) return null;

  let normalized = trimmed;
  if (normalized.includes('.') && normalized.includes(',')) {
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else {
    normalized = normalized.replace(',', '.');
  }

  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return null;
  }

  return roundKm(num);
}

export function calculateDistance(startKm: number, endKm: number): number {
  if (!Number.isFinite(startKm) || !Number.isFinite(endKm)) {
    return 0;
  }
  const diff = endKm - startKm;
  return diff <= 0 ? 0 : roundKm(diff);
}

export function formatKm(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(roundKm(value));
}

export function formatDatePtBr(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Data indisponível';
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export type StartValidationResult =
  | { valid: true; value: number }
  | { valid: false; error: string };

export function validateStartOdometer(raw: string): StartValidationResult {
  if (!raw.trim()) {
    return { valid: false, error: 'Informe o quilômetro inicial do hodômetro.' };
  }

  const parsed = parseOdometerInput(raw);
  if (parsed === null) {
    return {
      valid: false,
      error: 'Digite um número válido para o hodômetro (ex: 125080 ou 125080,5).',
    };
  }

  if (parsed < 0) {
    return {
      valid: false,
      error: 'O quilômetro inicial não pode ser negativo.',
    };
  }

  if (parsed === 0) {
    return {
      valid: false,
      error: 'O quilômetro inicial deve ser um número positivo maior que zero.',
    };
  }

  return { valid: true, value: parsed };
}

export type EndValidationResult =
  | {
      valid: true;
      value: number;
      distanceKm: number;
      requiresZeroConfirmation: boolean;
    }
  | { valid: false; error: string };

export function validateEndOdometer(
  raw: string,
  startKm: number
): EndValidationResult {
  if (!raw.trim()) {
    return { valid: false, error: 'Informe o quilômetro final do hodômetro.' };
  }

  const parsed = parseOdometerInput(raw);
  if (parsed === null) {
    return {
      valid: false,
      error: 'Digite um número válido para o hodômetro final (ex: 125105).',
    };
  }

  if (parsed < 0) {
    return {
      valid: false,
      error: 'O quilômetro final não pode ser negativo.',
    };
  }

  if (parsed < startKm) {
    return {
      valid: false,
      error: `O quilômetro final não pode ser menor que o inicial (${formatKm(startKm)} km).`,
    };
  }

  const distanceKm = calculateDistance(startKm, parsed);
  return {
    valid: true,
    value: parsed,
    distanceKm,
    requiresZeroConfirmation: distanceKm === 0,
  };
}
