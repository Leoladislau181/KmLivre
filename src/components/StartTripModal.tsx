import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { validateStartOdometer } from '../utils/kmMath';

interface StartTripModalProps {
  open: boolean;
  onClose: () => void;
  onStart: (startKm: number, description?: string) => void;
}

const DESCRIPTION_SUGGESTIONS = [
  'Mercado',
  'Banco',
  'Buscar alguém',
  'Consulta',
  'Compromisso pessoal',
  'Outros',
];

export const StartTripModal: React.FC<StartTripModalProps> = ({
  open,
  onClose,
  onStart,
}) => {
  const [startKmInput, setStartKmInput] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setStartKmInput('');
      setDescription('');
      setError(null);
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

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateStartOdometer(startKmInput);
    if (!validation.valid) {
      setError(validation.error);
      inputRef.current?.focus();
      return;
    }
    onStart(validation.value, description);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-trip-title"
    >
      <div className="w-full max-w-[440px] rounded-t-2xl bg-white border-t border-gray-200 px-5 pt-3 pb-6 pb-safe shadow-lg max-h-[92vh] overflow-y-auto">
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-300"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3">
          <h2
            id="start-trip-title"
            className="text-lg font-bold text-gray-900"
          >
            Registrar saída particular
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

        <p className="mt-1 text-xs text-gray-600">
          Informe a quilometragem atual exibida no hodômetro.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div>
            <label
              htmlFor="start-km-input"
              className="block text-sm font-medium text-gray-900"
            >
              Quilômetro inicial do hodômetro <span className="text-[#EF4444]">*</span>
            </label>
            <div className="relative mt-1.5">
              <input
                ref={inputRef}
                id="start-km-input"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Ex: 125080"
                value={startKmInput}
                onChange={(e) => {
                  setStartKmInput(e.target.value);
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
            <p className="mt-1 text-xs text-gray-500">
              Aceita valores inteiros ou decimais (ex: 125080 ou 125080,5).
            </p>
          </div>

          <div>
            <label
              htmlFor="start-description-input"
              className="block text-sm font-medium text-gray-900"
            >
              Descrição <span className="text-gray-500 font-normal">(opcional)</span>
            </label>
            <input
              id="start-description-input"
              type="text"
              maxLength={80}
              placeholder="Ex: Mercado, Banco, Consulta..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full min-h-[48px] rounded-xl border border-gray-300 bg-[#F9FAFB] px-3.5 text-base text-gray-900 placeholder:text-gray-400 focus:border-[#059568] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059568]/20"
            />
            <div className="mt-2 flex flex-wrap gap-2" aria-label="Sugestões rápidas">
              {DESCRIPTION_SUGGESTIONS.map((item) => {
                const isSelected = description.trim() === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setDescription(isSelected ? '' : item)}
                    className={`min-h-[38px] rounded-lg border px-3 text-xs font-medium whitespace-nowrap ${
                      isSelected
                        ? 'border-[#059568] bg-emerald-50 text-[#047857]'
                        : 'border-gray-200 bg-[#F9FAFB] text-gray-700 active:bg-gray-100'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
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

          <div className="space-y-2.5 pt-1">
            <button
              type="submit"
              className="w-full min-h-[54px] rounded-xl bg-[#059568] px-6 text-base font-semibold text-white active:bg-[#047857]"
            >
              Iniciar registro
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] rounded-xl border border-gray-200 bg-white px-5 text-sm font-medium text-gray-700 active:bg-[#F9FAFB]"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
