import { Check, Lock, RefreshCw, Unlock } from 'lucide-react';
import {
  CATEGORY_LABELS,
  ChallengeCard,
  INTENSITY_LABELS,
} from '../types/challenge';

interface ChallengeCardViewProps {
  card: ChallengeCard;
  isLocked: boolean;
  onToggleLock: () => void;
  onReroll: () => void;
  animationKey: number;
  // Daily props
  dailyCompleted?: boolean;
  onToggleDailyComplete?: () => void;
  // Weekly props
  weeklyDays?: boolean[];
  onToggleWeeklyDay?: (dayIndex: number) => void;
}

export function ChallengeCardView({
  card,
  isLocked,
  onToggleLock,
  onReroll,
  animationKey,
  dailyCompleted = false,
  onToggleDailyComplete,
  weeklyDays,
  onToggleWeeklyDay,
}: ChallengeCardViewProps) {
  const isDaily = card.scope === 'daily';
  const weeklyDoneCount = weeklyDays ? weeklyDays.filter(Boolean).length : 0;
  const isWeeklyAllDone = !isDaily && weeklyDoneCount === 7;
  const isDone = isDaily ? dailyCompleted : isWeeklyAllDone;

  return (
    <article
      data-testid={isDaily ? 'daily-card' : 'weekly-card'}
      className="flex h-full flex-col justify-between rounded-xl border border-[#DFDFDA] bg-white p-5 shadow-xs sm:p-6"
    >
      <div>
        {/* Card header metadata (zero-pill unboxed typography) */}
        <div className="flex items-start justify-between gap-4 border-b border-[#EFEFEB] pb-3.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#5C5C57]">
            <span className="font-semibold text-[#141413]">
              {isDaily ? 'Задача на день' : 'Вызов на неделю'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[card.category]}</span>
            <span aria-hidden="true">·</span>
            <span>{card.cadenceLabel || INTENSITY_LABELS[card.intensity]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-[#6B6B65]">#{card.id}</span>
          </div>

          <button
            type="button"
            onClick={onToggleLock}
            aria-pressed={isLocked}
            aria-label={
              isLocked
                ? `Снять фиксацию: ${isDaily ? 'задача на день' : 'вызов на неделю'}`
                : `Зафиксировать: ${isDaily ? 'задача на день' : 'вызов на неделю'}`
            }
            className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              isLocked
                ? 'border-[#141413] bg-[#141413] text-white'
                : 'border-[#E2E2DD] bg-[#F8F8F6] text-[#52524E] hover:border-[#C9C9C2] hover:text-[#141413]'
            }`}
          >
            {isLocked ? (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isLocked ? 'Закреплено' : 'Закрепить'}</span>
          </button>
        </div>

        {/* Animated Card Body */}
        <div key={`${card.id}-${animationKey}`} className="animate-card-in pt-5">
          <h2
            className="font-display text-2xl font-bold leading-snug text-[#141413] sm:text-[1.65rem]"
            style={{ textWrap: 'balance' }}
          >
            {card.title}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#52524E] sm:text-[15px]">
            {card.twist}
          </p>
        </div>
      </div>

      {/* Bottom Interactive Zone */}
      <div className="mt-6 space-y-4 border-t border-[#EFEFEB] pt-4">
        {!isDaily && weeklyDays && onToggleWeeklyDay && (
          <div>
            <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-[#52524E]">
              <span>Ритм на 7 дней</span>
              <span className="font-mono-num text-[#141413]">
                {weeklyDoneCount} из 7 дней
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {weeklyDays.map((done, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onToggleWeeklyDay(idx)}
                  aria-pressed={done}
                  aria-label={`День ${idx + 1} вызова недели`}
                  className={`flex min-h-[44px] flex-col items-center justify-center rounded-lg border text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                    done
                      ? 'border-[#15803D] bg-[#ECFDF3] text-[#15803D]'
                      : 'border-[#E2E2DD] bg-[#F8F8F6] text-[#52524E] hover:border-[#B8B8B0] hover:text-[#141413]'
                  }`}
                >
                  <span className="font-mono-num">Д{idx + 1}</span>
                  {done && <Check className="mt-0.5 h-3 w-3" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReroll}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:flex-initial ${
              isDaily
                ? 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
                : 'bg-[#141413] hover:bg-[#2E2E2B]'
            }`}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{isDaily ? 'Реролл дня' : 'Реролл недели'}</span>
          </button>

          {isDaily && onToggleDailyComplete && (
            <button
              type="button"
              onClick={onToggleDailyComplete}
              aria-pressed={dailyCompleted}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                dailyCompleted
                  ? 'border-[#15803D] bg-[#ECFDF3] text-[#15803D]'
                  : 'border-[#D5D5CE] bg-white text-[#141413] hover:bg-[#F4F4F2]'
              }`}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{dailyCompleted ? 'Выполнено' : 'Отметить выполненным'}</span>
            </button>
          )}

          {!isDaily && (
            <div
              className={`inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium ${
                isDone ? 'text-[#15803D]' : 'text-[#5C5C57]'
              }`}
            >
              {isDone && <Check className="h-4 w-4" aria-hidden="true" />}
              <span>{isDone ? 'Неделя закрыта' : 'В процессе'}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
