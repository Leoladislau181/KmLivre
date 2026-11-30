import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, X } from 'lucide-react';
import { TripRecord } from '../types/trip';
import {
  calculateDistance,
  formatKm,
  parseOdometerInput,
  validateEndOdometer,
} from '../utils/kmMath';

interface FinishTripModalProps {
  open: boolean;
  activeTrip: TripRecord | null;
  onClose: () => void;
  onFinish: (endKm: number) => void;
}

export const FinishTripModal: React.FC<FinishTripModalProps> = ({
  open,
  activeTrip,
  onClose,
  onFinish,
}) => {
  const [endKmInput, setEndKmInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmZeroKm, setConfirmZeroKm] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setEndKmInput('');
      setError(null);
      setConfirmZeroKm(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const previewDistance = useMemo(() => {
    if (!activeTrip) return null;
    const parsed = parseOdometerInput(endKmInput);
    if (parsed === null || parsed < activeTrip.startKm) return null;
    return calculateDistance(activeTrip.startKm, parsed);
  }, [activeTrip, endKmInput]);

  if (!open || !activeTrip) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateEndOdometer(endKmInput, activeTrip.startKm);
    if (!validation.valid) {
      setError(validation.error);
      setConfirmZeroKm(false);
      inputRef.current?.focus();
      return;
    }

    if (validation.requiresZeroConfirmation && !confirmZeroKm) {
      setConfirmZeroKm(true);
      setError(null);
      return;
    }

    onFinish(validation.value);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="finish-trip-title"
    >
      <div className="w-full max-w-[440px] rounded-t-2xl bg-white border-t border-gray-200 px-5 pt-3 pb-6 pb-safe shadow-lg max-h-[92vh] overflow-y-auto">
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-300"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3">
          <h2
            id="finish-trip-title"
            className="text-lg font-bold text-gray-900"
          >
            Finalizar saída particular
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-500 active:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 rounded-xl border border-gray-200 bg-[#F9FAFB] p-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs font-medium text-gray-500">
              Quilômetro inicial
            </span>
            <span className="font-mono text-lg font-semibold tabular-nums text-gray-900">
              {formatKm(activeTrip.startKm)} km
            </span>
          </div>
          {activeTrip.description && (
            <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-gray-200 pt-2">
              <span className="text-xs font-medium text-gray-500">
                Compromisso
              </span>
              <span className="text-sm font-medium text-gray-900 text-right">
                {activeTrip.description}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div>
            <label
              htmlFor="end-km-input"
              className="block text-sm font-medium text-gray-900"
            >
              Quilômetro final do hodômetro <span className="text-[#EF4444]">*</span>
            </label>
            <div className="relative mt-1.5">
              <input
                ref={inputRef}
                id="end-km-input"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Ex: 125105"
                value={endKmInput}
                onChange={(e) => {
                  setEndKmInput(e.target.value);
                  setConfirmZeroKm(false);
                  if (error) setError(null);
                }}
                className={`w-full min-h-[54px] rounded-xl border bg-[#F9FAFB] px-4 pr-14 font-mono text-xl font-semibold tabular-nums text-gray-900 placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 ${
                  error
                    ? 'border-[#EF4444] focus:ring-[#EF4444]/25'
                    : 'border-gray-300 focus:border-[#059568] focus:ring-[#059568]/20'
                }`}
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-gray-500">
                km
              </span>
            </div>

            {previewDistance !== null && (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                <span className="text-sm font-medium text-gray-700">
                  Distância percorrida
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-[#047857]">
                  {formatKm(previewDistance)} km
                </span>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-[#B91C1C]"
            >
              <AlertCircle className="h-5 w-5 shrink-0 text-[#EF4444]" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {confirmZeroKm && (
            <div
              role="alert"
              className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="h-5 w-5 shrink-0 text-[#B45309] mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-sm text-gray-800">
                  <p className="font-semibold text-gray-900">
                    Distância de 0 km detectada
                  </p>
                  <p className="mt-1 text-xs text-gray-700">
                    O quilômetro final é igual ao inicial. Deseja finalizar esta saída
                    com 0 km percorridos?
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[#F59E0B] px-4 text-sm font-semibold text-gray-950 active:bg-amber-600"
                >
                  Confirmar com 0 km
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmZeroKm(false);
                    inputRef.current?.focus();
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 active:bg-gray-50"
                >
                  Corrigir valor
                </button>
              </div>
            </div>
          )}

          {!confirmZeroKm && (
            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                className="w-full min-h-[54px] rounded-xl bg-[#059568] px-6 text-base font-semibold text-white active:bg-[#047857]"
              >
                Finalizar e salvar
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[48px] rounded-xl border border-gray-200 bg-white px-5 text-sm font-medium text-gray-700 active:bg-[#F9FAFB]"
              >
                Cancelar
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
