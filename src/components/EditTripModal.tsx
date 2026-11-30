import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, X } from 'lucide-react';
import { TripRecord } from '../types/trip';
import {
  calculateDistance,
  formatKm,
  parseOdometerInput,
  validateEndOdometer,
  validateStartOdometer,
} from '../utils/kmMath';

interface EditTripModalProps {
  trip: TripRecord | null;
  onClose: () => void;
  onSave: (id: string, startKm: number, endKm: number, description?: string) => void;
}

export const EditTripModal: React.FC<EditTripModalProps> = ({
  trip,
  onClose,
  onSave,
}) => {
  const [startInput, setStartInput] = useState('');
  const [endInput, setEndInput] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmZeroKm, setConfirmZeroKm] = useState(false);
  const startRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (trip) {
      setStartInput(String(trip.startKm).replace('.', ','));
      setEndInput(
        typeof trip.endKm === 'number' ? String(trip.endKm).replace('.', ',') : ''
      );
      setDescription(trip.description ?? '');
      setError(null);
      setConfirmZeroKm(false);
      setTimeout(() => startRef.current?.focus(), 50);
    }
  }, [trip]);

  useEffect(() => {
    if (!trip) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [trip, onClose]);

  const previewDistance = useMemo(() => {
    const startVal = parseOdometerInput(startInput);
    const endVal = parseOdometerInput(endInput);
    if (startVal === null || endVal === null || startVal <= 0 || endVal < startVal) {
      return null;
    }
    return calculateDistance(startVal, endVal);
  }, [startInput, endInput]);

  if (!trip) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const startValidation = validateStartOdometer(startInput);
    if (!startValidation.valid) {
      setError(startValidation.error);
      setConfirmZeroKm(false);
      return;
    }

    const endValidation = validateEndOdometer(endInput, startValidation.value);
    if (!endValidation.valid) {
      setError(endValidation.error);
      setConfirmZeroKm(false);
      return;
    }

    if (endValidation.requiresZeroConfirmation && !confirmZeroKm) {
      setConfirmZeroKm(true);
      setError(null);
      return;
    }

    onSave(trip.id, startValidation.value, endValidation.value, description);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-trip-title"
    >
      <div className="w-full max-w-[440px] rounded-t-2xl bg-white border-t border-gray-200 px-5 pt-3 pb-6 pb-safe shadow-lg max-h-[92vh] overflow-y-auto">
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-300"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3">
          <h2
            id="edit-trip-title"
            className="text-lg font-bold text-gray-900"
          >
            Editar registro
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="edit-start-km"
                className="block text-sm font-medium text-gray-900"
              >
                KM inicial <span className="text-[#EF4444]">*</span>
              </label>
              <input
                ref={startRef}
                id="edit-start-km"
                type="text"
                inputMode="decimal"
                value={startInput}
                onChange={(e) => {
                  setStartInput(e.target.value);
                  setConfirmZeroKm(false);
                  if (error) setError(null);
                }}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-gray-300 bg-[#F9FAFB] px-3 font-mono text-base font-semibold tabular-nums text-gray-900 focus:border-[#059568] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059568]/20"
              />
            </div>

            <div>
              <label
                htmlFor="edit-end-km"
                className="block text-sm font-medium text-gray-900"
              >
                KM final <span className="text-[#EF4444]">*</span>
              </label>
              <input
                id="edit-end-km"
                type="text"
                inputMode="decimal"
                value={endInput}
                onChange={(e) => {
                  setEndInput(e.target.value);
                  setConfirmZeroKm(false);
                  if (error) setError(null);
                }}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-gray-300 bg-[#F9FAFB] px-3 font-mono text-base font-semibold tabular-nums text-gray-900 focus:border-[#059568] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059568]/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-description"
              className="block text-sm font-medium text-gray-900"
            >
              Descrição <span className="text-gray-500 font-normal">(opcional)</span>
            </label>
            <input
              id="edit-description"
              type="text"
              maxLength={80}
              placeholder="Ex: Mercado, Banco, Consulta..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full min-h-[48px] rounded-xl border border-gray-300 bg-[#F9FAFB] px-3.5 text-base text-gray-900 placeholder:text-gray-400 focus:border-[#059568] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059568]/20"
            />
          </div>

          {previewDistance !== null && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <span className="text-sm font-medium text-gray-700">
                Distância recalculada
              </span>
              <span className="font-mono text-base font-bold tabular-nums text-[#047857]">
                {formatKm(previewDistance)} km
              </span>
            </div>
          )}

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
                <p className="text-xs text-gray-800">
                  O quilômetro final é igual ao inicial (0 km). Deseja salvar este
                  registro com 0 km?
                </p>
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
                  onClick={() => setConfirmZeroKm(false)}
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
                className="w-full min-h-[52px] rounded-xl bg-[#059568] px-6 text-base font-semibold text-white active:bg-[#047857]"
              >
                Salvar alterações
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
