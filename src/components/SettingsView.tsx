import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Trash2,
  Upload,
} from 'lucide-react';
import { TripRecord } from '../types/trip';
import {
  exportBackupJson,
  parseAndValidateBackup,
} from '../services/tripStorage';
import { ConfirmDialog } from './ConfirmDialog';
import { PWAInstallSection } from './PWAInstallSection';

interface SettingsViewProps {
  records: TripRecord[];
  onImportRecords: (imported: TripRecord[]) => void;
  onClearAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  records,
  onImportRecords,
  onClearAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingImport, setPendingImport] = useState<TripRecord[] | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleExport = () => {
    try {
      const json = exportBackupJson(records);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const today = new Date().toISOString().slice(0, 10);
      const link = document.createElement('a');
      link.href = url;
      link.download = `km-livre-backup-${today}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setFeedback({
        type: 'success',
        text: `Backup exportado com ${records.length} ${
          records.length === 1 ? 'registro' : 'registros'
        }.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Não foi possível gerar o arquivo de backup.',
      });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.valid) {
        setFeedback({ type: 'error', text: result.error });
        return;
      }

      if (records.length > 0) {
        setPendingImport(result.records);
      } else {
        onImportRecords(result.records);
        setFeedback({
          type: 'success',
          text: `Backup importado com sucesso (${result.records.length} ${
            result.records.length === 1 ? 'registro' : 'registros'
          }).`,
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Erro ao ler o arquivo selecionado.',
      });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          Configurações e Backup
        </h2>
        <p className="mt-0.5 text-xs text-gray-500">
          Os dados ficam salvos localmente no celular.
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-[#B91C1C]'
              : 'border-emerald-200 bg-emerald-50 text-gray-900'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle
              className="h-5 w-5 shrink-0 text-[#EF4444]"
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-[#059568]"
              aria-hidden="true"
            />
          )}
          <span className="font-medium">{feedback.text}</span>
        </div>
      )}

      {/* Instalação PWA */}
      <section aria-label="Instalar aplicativo">
        <PWAInstallSection />
      </section>

      {/* Exportar e Importar */}
      <section
        aria-labelledby="backup-heading"
        className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3"
      >
        <div>
          <h3 id="backup-heading" className="text-sm font-semibold text-gray-900">
            Backup dos registros (JSON)
          </h3>
          <p className="mt-0.5 text-xs text-gray-600">
            Exporte seus registros ou restaure um arquivo salvo anteriormente.
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl border border-gray-300 bg-[#F9FAFB] px-4 text-sm font-semibold text-gray-900 active:bg-gray-100"
          >
            <Download className="h-4 w-4 text-[#059568]" aria-hidden="true" />
            Exportar dados
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl border border-gray-300 bg-[#F9FAFB] px-4 text-sm font-semibold text-gray-900 active:bg-gray-100"
          >
            <Upload className="h-4 w-4 text-gray-700" aria-hidden="true" />
            Importar dados
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Selecionar arquivo JSON de backup"
          />
        </div>
      </section>

      {/* Apagar todos os registros */}
      <section
        aria-labelledby="danger-heading"
        className="rounded-2xl border border-red-200 bg-white p-4 space-y-3"
      >
        <div>
          <h3
            id="danger-heading"
            className="text-sm font-semibold text-gray-900"
          >
            Apagar todos os registros
          </h3>
          <p className="mt-0.5 text-xs text-gray-600">
            Remove permanentemente todo o histórico e qualquer saída em andamento.
          </p>
        </div>

        <button
          type="button"
          disabled={records.length === 0}
          onClick={() => setConfirmClearOpen(true)}
          className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#EF4444] px-4 text-sm font-semibold text-white active:bg-red-600 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Apagar todos os registros
        </button>
      </section>

      <ConfirmDialog
        open={pendingImport !== null}
        title="Substituir dados existentes?"
        message={
          pendingImport
            ? `Você já possui ${records.length} ${
                records.length === 1 ? 'registro salvo' : 'registros salvos'
              }. Ao importar este arquivo (${pendingImport.length} ${
                pendingImport.length === 1 ? 'registro' : 'registros'
              }), os dados atuais serão substituídos. Deseja continuar?`
            : ''
        }
        confirmLabel="Substituir e importar"
        variant="warning"
        onCancel={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) {
            onImportRecords(pendingImport);
            setFeedback({
              type: 'success',
              text: `Dados restaurados com sucesso (${pendingImport.length} ${
                pendingImport.length === 1 ? 'registro' : 'registros'
              }).`,
            });
            setPendingImport(null);
          }
        }}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        title="Apagar todos os registros?"
        message="Esta ação apagará todos os registros salvos neste celular e não poderá ser desfeita. Recomendamos exportar um backup antes."
        confirmLabel="Sim, apagar tudo"
        variant="danger"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          onClearAll();
          setConfirmClearOpen(false);
          setFeedback({
            type: 'success',
            text: 'Todos os registros foram apagados deste dispositivo.',
          });
        }}
      />
    </div>
  );
};
