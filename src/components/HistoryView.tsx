import React, { useMemo, useState } from 'react';
import { AlertCircle, Calendar, Pencil, Route, Trash2 } from 'lucide-react';
import { TripRecord } from '../types/trip';
import {
  HistoryTimeFilter,
  filterTripsByDateRange,
  getFilterDateRange,
  getFilterPeriodLabel,
  sumTripsDistance,
  toDateInputValue,
} from '../utils/dateFilter';
import { formatDatePtBr, formatKm } from '../utils/kmMath';
import { ConfirmDialog } from './ConfirmDialog';
import { EditTripModal } from './EditTripModal';

interface HistoryViewProps {
  completedTrips: TripRecord[];
  onEditTrip: (
    id: string,
    startKm: number,
    endKm: number,
    description?: string
  ) => void;
  onDeleteTrip: (id: string) => void;
  onGoHome: () => void;
}

const FILTER_OPTIONS: { id: HistoryTimeFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'today', label: 'Hoje' },
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mês' },
  { id: 'custom', label: 'Personalizado' },
];

export const HistoryView: React.FC<HistoryViewProps> = ({
  completedTrips,
  onEditTrip,
  onDeleteTrip,
  onGoHome,
}) => {
  const [editingTrip, setEditingTrip] = useState<TripRecord | null>(null);
  const [deletingTrip, setDeletingTrip] = useState<TripRecord | null>(null);

  const [timeFilter, setTimeFilter] = useState<HistoryTimeFilter>('all');
  const todayStr = useMemo(() => toDateInputValue(new Date()), []);
  const [customStart, setCustomStart] = useState<string>(todayStr);
  const [customEnd, setCustomEnd] = useState<string>(todayStr);

  const isCustomRangeInvalid =
    timeFilter === 'custom' &&
    Boolean(customStart) &&
    Boolean(customEnd) &&
    customStart > customEnd;

  const activeRange = useMemo(
    () => getFilterDateRange(timeFilter, customStart, customEnd),
    [timeFilter, customStart, customEnd]
  );

  const periodLabel = useMemo(
    () => getFilterPeriodLabel(timeFilter, activeRange),
    [timeFilter, activeRange]
  );

  const filteredTrips = useMemo(() => {
    if (isCustomRangeInvalid) return [];
    return filterTripsByDateRange(completedTrips, activeRange);
  }, [completedTrips, activeRange, isCustomRangeInvalid]);

  const filteredTotalKm = useMemo(
    () => sumTripsDistance(filteredTrips),
    [filteredTrips]
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Histórico</h2>
        <p className="mt-0.5 text-xs text-gray-500">
          {completedTrips.length === 0
            ? 'Nenhuma saída particular concluída'
            : completedTrips.length === 1
              ? '1 saída particular concluída'
              : `${completedTrips.length} saídas particulares concluídas`}
        </p>
      </div>

      {/* Filtro de tempo */}
      <section aria-label="Filtro de tempo" className="space-y-3">
        <div
          role="tablist"
          aria-label="Filtrar histórico por período"
          className="flex flex-wrap gap-1.5 rounded-xl border border-gray-200 bg-[#F9FAFB] p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = timeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setTimeFilter(option.id)}
                className={`min-h-[40px] flex-1 basis-auto rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-gray-900 shadow-xs border border-gray-200/80 font-semibold'
                    : 'text-gray-600 active:text-gray-900'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {timeFilter === 'custom' && (
          <div className="rounded-2xl border border-gray-200 bg-[#F9FAFB] p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-700">
              <Calendar className="h-4 w-4 text-[#059568]" aria-hidden="true" />
              <span>Escolha o intervalo de datas</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="custom-start-date"
                  className="block text-[11px] font-medium text-gray-600"
                >
                  Data inicial
                </label>
                <input
                  id="custom-start-date"
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-900 focus:border-[#059568] focus:outline-none focus:ring-2 focus:ring-[#059568]/20"
                />
              </div>
              <div>
                <label
                  htmlFor="custom-end-date"
                  className="block text-[11px] font-medium text-gray-600"
                >
                  Data final
                </label>
                <input
                  id="custom-end-date"
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-900 focus:border-[#059568] focus:outline-none focus:ring-2 focus:ring-[#059568]/20"
                />
              </div>
            </div>

            {isCustomRangeInvalid && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-[#B91C1C]"
              >
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-[#EF4444]"
                  aria-hidden="true"
                />
                <span>A data inicial não pode ser maior que a data final.</span>
              </div>
            )}
          </div>
        )}

        {/* Resumo do período selecionado */}
        {(periodLabel || completedTrips.length > 0) && !isCustomRangeInvalid && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-[#F9FAFB] px-3.5 py-2.5 text-xs">
            <span className="text-gray-600">
              {periodLabel ?? 'Todos os períodos'}
            </span>
            <span className="font-medium text-gray-900 tabular-nums">
              {filteredTrips.length}{' '}
              {filteredTrips.length === 1 ? 'saída' : 'saídas'}
              <span aria-hidden="true" className="mx-1.5 text-gray-300">
                ·
              </span>
              <strong className="font-mono font-semibold text-[#047857]">
                {formatKm(filteredTotalKm)} km
              </strong>
            </span>
          </div>
        )}
      </section>

      {completedTrips.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-[#F9FAFB] p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-400">
            <Route className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-semibold text-gray-900">
            Nenhum registro concluído
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            Quando você finalizar uma saída particular, ela aparecerá aqui.
          </p>
          <button
            type="button"
            onClick={onGoHome}
            className="mt-4 w-full min-h-[48px] rounded-xl bg-[#059568] px-5 text-sm font-semibold text-white active:bg-[#047857]"
          >
            Ir para início
          </button>
        </div>
      ) : filteredTrips.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-[#F9FAFB] p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-400">
            <Calendar className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-semibold text-gray-900">
            Nenhum registro neste período
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            Não há saídas particulares concluídas no filtro selecionado.
          </p>
          <button
            type="button"
            onClick={() => setTimeFilter('all')}
            className="mt-4 w-full min-h-[48px] rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-800 active:bg-gray-50"
          >
            Mostrar todos os registros
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredTrips.map((trip) => {
            const distance = trip.distanceKm ?? 0;
            return (
              <li
                key={trip.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 truncate">
                      {trip.description || 'Compromisso particular'}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {formatDatePtBr(trip.completedAt ?? trip.createdAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-lg font-bold tabular-nums text-[#047857]">
                      {formatKm(distance)} km
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-xs text-gray-600">
                  <span>
                    Km inicial:{' '}
                    <strong className="font-mono text-sm font-semibold tabular-nums text-gray-900">
                      {formatKm(trip.startKm)}
                    </strong>
                  </span>
                  <span>
                    Km final:{' '}
                    <strong className="font-mono text-sm font-semibold tabular-nums text-gray-900">
                      {typeof trip.endKm === 'number' ? formatKm(trip.endKm) : '—'}
                    </strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-gray-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingTrip(trip)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-[#F9FAFB] px-3 text-xs font-medium text-gray-700 active:bg-gray-100"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingTrip(trip)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 text-xs font-medium text-[#EF4444] active:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Excluir
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <EditTripModal
        trip={editingTrip}
        onClose={() => setEditingTrip(null)}
        onSave={(id, startKm, endKm, description) => {
          onEditTrip(id, startKm, endKm, description);
          setEditingTrip(null);
        }}
      />

      <ConfirmDialog
        open={!!deletingTrip}
        title="Excluir registro"
        message={
          deletingTrip
            ? `Deseja realmente excluir "${deletingTrip.description || 'Compromisso particular'}" (${formatKm(deletingTrip.distanceKm ?? 0)} km)? Os totais serão recalculados.`
            : ''
        }
        confirmLabel="Excluir registro"
        variant="danger"
        onCancel={() => setDeletingTrip(null)}
        onConfirm={() => {
          if (deletingTrip) {
            onDeleteTrip(deletingTrip.id);
            setDeletingTrip(null);
          }
        }}
      />
    </div>
  );
};
