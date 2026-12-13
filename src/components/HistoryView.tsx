import { useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { CATEGORY_LABELS, HistoryEntry } from '../types/challenge';

interface HistoryViewProps {
  history: HistoryEntry[];
  onReEquip: (cardId: string) => void;
  onClearHistory: () => void;
  onGoToDeck: () => void;
}

export function HistoryView({
  history,
  onReEquip,
  onClearHistory,
  onGoToDeck,
}: HistoryViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <section aria-labelledby="history-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E2DD] pb-5">
        <div>
          <h1
            id="history-heading"
            className="font-display text-2xl font-bold text-[#141413] sm:text-3xl"
          >
            История выполненных безумств
          </h1>
          <p className="mt-1 text-sm text-[#5C5C57]">
            Закрытые задачи дня и завершённые семидневные вызовы сохраняются локально в браузере.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D8D8D2] bg-white px-3.5 text-xs font-medium text-[#52524E] hover:text-[#DC2626]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Очистить историю</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] rounded-lg bg-[#DC2626] px-3.5 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                >
                  Подтвердить очистку
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] rounded-lg border border-[#D8D8D2] bg-white px-3 text-xs font-medium text-[#141413]"
                >
                  Отмена
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div className="rounded-xl border border-[#DFDFDA] bg-white px-6 py-14 text-center">
          <p className="font-display text-xl font-semibold text-[#141413]">
            Пока ни одного закрытого вызова
          </p>
          <p className="mt-2 text-sm text-[#5C5C57]">
            Вытяните карту на день или закройте все 7 дней недели — и достижение появится здесь.
          </p>
          <button
            type="button"
            onClick={onGoToDeck}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            Перейти к картам
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-[#E7E7E2] rounded-xl border border-[#DFDFDA] bg-white">
          {history.map((entry, idx) => {
            const dateLabel = new Date(entry.completedAt).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <li
                key={`${entry.cardId}-${entry.completedAt}-${idx}`}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C5C57]">
                    <span className="font-semibold text-[#141413]">
                      {entry.scope === 'daily' ? 'Задача дня' : 'Вызов недели'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_LABELS[entry.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">#{entry.cardId}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{dateLabel}</span>
                  </div>
                  <p className="mt-1.5 font-display text-lg font-semibold text-[#141413]">
                    {entry.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onReEquip(entry.cardId)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-lg border border-[#D8D8D2] bg-[#F8F8F6] px-3.5 text-xs font-medium text-[#141413] hover:bg-[#EFEFEB] whitespace-nowrap shrink-0 sm:self-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Повторить</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
