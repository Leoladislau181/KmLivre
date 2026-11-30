import React, { useState } from 'react';
import { CheckCircle2, Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallSection: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#059568]" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-gray-900">
            KM Livre instalado
          </p>
          <p className="text-xs text-gray-600">
            Você já está usando o aplicativo diretamente da sua tela inicial.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-[#F9FAFB] p-4 space-y-3">
      <div className="flex items-start gap-3">
        <img
          src="/src/assets/images/km_livre_icon_1796043169313.jpg"
          onError={(e) => {
            e.currentTarget.src = '/icon.svg';
          }}
          alt="Ícone do aplicativo KM Livre"
          referrerPolicy="no-referrer"
          className="h-12 w-12 shrink-0 rounded-xl border border-gray-200 object-cover"
        />
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            Instalar KM Livre na tela inicial
          </h3>
          <p className="mt-0.5 text-xs text-gray-600">
            Acesse o KM Livre como aplicativo no celular e use mesmo sem
            internet.
          </p>
        </div>
      </div>

      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#059568] px-4 text-sm font-semibold text-white active:bg-[#047857]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Instalar aplicativo
        </button>
      ) : isIOS ? (
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 active:bg-gray-50"
        >
          <Share className="h-4 w-4" aria-hidden="true" />
          Como instalar no iPhone
        </button>
      ) : (
        <p className="text-xs font-medium text-gray-500">
          Use o menu do navegador do celular para adicionar à tela inicial.
        </p>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full max-w-[440px] rounded-t-2xl bg-white border-t border-gray-200 px-5 pt-3 pb-6 pb-safe shadow-lg">
            <div
              className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-300"
              aria-hidden="true"
            />
            <div className="flex items-center justify-between gap-3">
              <h3
                id="ios-install-title"
                className="text-lg font-bold text-gray-900"
              >
                Instalar KM Livre no iPhone
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Fechar"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-500 active:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ol className="mt-3 space-y-2.5 text-sm text-gray-700 list-decimal list-inside">
              <li>
                Toque no botão <strong>Compartilhar</strong> na barra do Safari.
              </li>
              <li>
                Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
              </li>
              <li>
                Confirme tocando em <strong>Adicionar</strong> no canto superior direito.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[50px] rounded-xl bg-[#059568] text-sm font-semibold text-white active:bg-[#047857]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
