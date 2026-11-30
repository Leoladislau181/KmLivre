import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  History,
  Navigation,
  Plus,
  X,
} from 'lucide-react';
import { TripSummary } from '../types/trip';
import { formatDatePtBr, formatKm } from '../utils/kmMath';

interface HomeViewProps {
  summary: TripSummary;
  completionMessage: string | null;
  onDismissMessage: () => void;
  onOpenStartModal: () => void;
  onOpenFinishModal: () => void;
  onNavigateHistory: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  summary,
  completionMessage,
  onDismissMessage,
  onOpenStartModal,
  onOpenFinishModal,
  onNavigateHistory,
}) => {
  const { totalKm, completedCount, lastTripDistance, activeTrip } = summary;

  return (
    <div className="space-y-5">
      {completionMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-gray-900"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-[#059568]"
              aria-hidden="true"
            />
            <span className="font-medium text-gray-900">{completionMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissMessage}
            aria-label="Fechar aviso"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-gray-500 active:bg-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Resumo de quilômetros */}
      <section aria-labelledby="resumo-heading" className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="resumo-heading" className="text-xs font-medium text-gray-500">
            Resumo particular
          </h2>
          <span className="text-xs font-medium text-gray-500">
            {activeTrip ? 'Saída em andamento' : 'Nenhuma saída ativa'}
          </span>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-[#F9FAFB] p-4">
          <p className="text-xs font-medium text-gray-500">
            Total de KM particulares
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums tracking-tight text-gray-900">
            {formatKm(totalKm)}{' '}
            <span className="text-base font-medium text-gray-500">km</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-gray-200 bg-[#F9FAFB] p-4">
            <p className="text-xs font-medium text-gray-500">
              Quantidade de saídas
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums tracking-tight text-gray-900">
              {completedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-[#F9FAFB] p-4">
            <p className="text-xs font-medium text-gray-500">Última saída</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums tracking-tight text-gray-900">
              {lastTripDistance !== null ? (
                <>
                  {formatKm(lastTripDistance)}{' '}
                  <span className="text-sm font-medium text-gray-500">km</span>
                </>
              ) : (
                <span className="font-sans text-base font-medium text-gray-400">
                  Nenhuma
                </span>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Ação principal / Estado atual */}
      <section aria-labelledby="acao-principal-heading">
        {activeTrip ? (
          <div className="rounded-2xl border border-amber-300 bg-amber-50/45 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Clock
                  className="h-5 w-5 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <h2
                  id="acao-principal-heading"
                  className="text-base font-bold text-gray-900"
                >
                  Saída particular em andamento
                </h2>
              </div>
              <span className="text-xs font-medium text-[#B45309] whitespace-nowrap">
                Em aberto
              </span>
            </div>

            <div className="mt-3.5 space-y-2.5 rounded-xl border border-amber-200/80 bg-white p-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-gray-500">
                  Quilômetro inicial
                </span>
                <span className="font-mono text-xl font-bold tabular-nums text-gray-900">
                  {formatKm(activeTrip.startKm)} km
                </span>
              </div>
              {activeTrip.description && (
                <div className="flex items-baseline justify-between gap-2 border-t border-gray-100 pt-2.5">
                  <span className="text-xs font-medium text-gray-500">
                    Compromisso
                  </span>
                  <span className="text-sm font-medium text-gray-900 text-right">
                    {activeTrip.description}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-3 text-xs text-gray-600">
              Iniciada em {formatDatePtBr(activeTrip.createdAt)} · Finalize antes de
              iniciar outra saída.
            </p>

            <button
              type="button"
              onClick={onOpenFinishModal}
              className="mt-4 flex w-full min-h-[56px] items-center justify-center gap-2 rounded-xl bg-[#059568] px-5 text-base font-semibold text-white active:bg-[#047857]"
            >
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              Finalizar saída particular
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <Navigation
                className="h-4 w-4 text-[#059568]"
                aria-hidden="true"
              />
              <span>Situação atual: Nenhuma saída ativa</span>
            </div>

            <h2
              id="acao-principal-heading"
              className="mt-2 text-lg font-bold text-gray-900"
            >
              Registrar deslocamento particular
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Informe o hodômetro antes de sair e ao retornar.
            </p>

            <button
              type="button"
              onClick={onOpenStartModal}
              className="mt-4 flex w-full min-h-[58px] items-center justify-center gap-2 rounded-xl bg-[#059568] px-5 text-base font-semibold text-white active:bg-[#047857]"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              Registrar saída particular
            </button>
          </div>
        )}
      </section>

      {/* Acesso ao histórico */}
      <section aria-label="Acesso ao histórico">
        <button
          type="button"
          onClick={onNavigateHistory}
          className="flex w-full min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-[#F9FAFB] px-4 py-3.5 text-left active:bg-gray-100"
        >
          <div className="flex items-center gap-3">
            <History className="h-5 w-5 shrink-0 text-gray-700" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Histórico de registros
              </p>
              <p className="text-xs text-gray-500">
                {completedCount === 0
                  ? 'Nenhuma saída concluída ainda'
                  : completedCount === 1
                    ? '1 saída concluída'
                    : `${completedCount} saídas concluídas`}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
};
