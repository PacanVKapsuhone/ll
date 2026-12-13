import { useEffect, useState } from 'react';
import { Check, Copy, Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [singleHtml, setSingleHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    if (!showGuide || singleHtml !== null) return;
    fetch('./github-index.html')
      .then((res) => (res.ok ? res.text() : null))
      .then((text) => {
        if (text) setSingleHtml(text);
      })
      .catch(() => {});
  }, [showGuide, singleHtml]);

  const handleCopyHtml = () => {
    if (!singleHtml) return;
    setCopyError('');
    navigator.clipboard
      .writeText(singleHtml)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      })
      .catch(() => {
        setCopyError('Не удалось скопировать — нажмите «Скачать index.html».');
      });
  };

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-[#EFF6FF] px-3.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE] whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Установить приложение</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#D8D8D2] bg-white px-3.5 text-xs font-medium text-[#141413] hover:bg-[#EFEFEB] whitespace-nowrap shrink-0"
      >
        <Smartphone className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
        <span>{isIOS ? 'На экран iPhone' : 'На экран телефона'}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-[#DFDFDA] bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between gap-3 border-b border-[#EFEFEB] pb-4">
              <div>
                <h2
                  id="ios-install-title"
                  className="font-display text-xl font-bold text-[#141413]"
                >
                  На экран iPhone и GitHub
                </h2>
                <p className="mt-1 text-xs text-[#5C5C57]">
                  Скачайте один готовый файл для GitHub Pages, чтобы открывать приложение без ошибок и оффлайн.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Закрыть инструкцию"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#5C5C57] hover:bg-[#F4F4F2] hover:text-[#141413]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 border-b border-[#EFEFEB] pb-4">
              <p className="text-xs font-semibold text-[#141413]">
                1. Получить один файл index.html для GitHub
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="./github-index.html"
                  download="index.html"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Скачать index.html</span>
                </a>

                <button
                  type="button"
                  disabled={!singleHtml}
                  onClick={handleCopyHtml}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D8D8D2] bg-white px-3.5 text-xs font-semibold text-[#141413] hover:bg-[#F4F4F2] disabled:opacity-45 whitespace-nowrap"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Скопировано!' : 'Скопировать код'}</span>
                </button>
              </div>
              {copyError && (
                <p className="text-xs text-[#DC2626]">{copyError}</p>
              )}
              <p className="text-xs leading-relaxed text-[#5C5C57]">
                На GitHub в браузере нажмите <strong>Add file → Upload files</strong> (или <strong>Create new file</strong> → вставьте скопированный код в <span className="font-mono-num">index.html</span>), затем включите <strong>Settings → Pages → main / (root)</strong>.
              </p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold text-[#141413]">
                2. Добавить на экран «Домой» в Safari
              </p>
              <ol className="mt-2.5 space-y-2.5 text-sm text-[#141413]">
                <li className="flex items-start gap-3">
                  <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F4F4F2] text-xs font-semibold">
                    1
                  </span>
                  <span>
                    Откройте свою ссылку GitHub Pages в <strong>Safari</strong> на iPhone.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F4F4F2] text-xs font-semibold">
                    2
                  </span>
                  <span className="flex flex-wrap items-center gap-1">
                    Нажмите <strong>Поделиться</strong>{' '}
                    <Share className="inline h-4 w-4 text-[#1D4ED8]" aria-hidden="true" /> → <strong>«На экран «Домой»»</strong>.
                  </span>
                </li>
              </ol>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 min-h-[44px] w-full rounded-lg bg-[#141413] text-sm font-semibold text-white hover:bg-[#2E2E2B]"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-lg border border-[#D97706] bg-[#FFFBEB] px-3.5 py-2 text-xs font-medium text-[#92400E] shadow-sm"
    >
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Офлайн-режим — колода работает из кэша</span>
    </div>
  );
}
