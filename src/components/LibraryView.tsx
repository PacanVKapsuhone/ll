import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  ChallengeCard,
  ChallengeCategory,
  ChallengeIntensity,
  ChallengeScope,
  INTENSITY_LABELS,
} from '../types/challenge';
import { filterCards } from '../utils/challengeEngine';

interface LibraryViewProps {
  cards: ChallengeCard[];
  activeDailyId: string;
  activeWeeklyId: string;
  onSelectCard: (card: ChallengeCard) => void;
}

const PAGE_SIZE = 24;

export function LibraryView({
  cards,
  activeDailyId,
  activeWeeklyId,
  onSelectCard,
}: LibraryViewProps) {
  const [scope, setScope] = useState<ChallengeScope | 'all'>('all');
  const [category, setCategory] = useState<ChallengeCategory | 'all'>('all');
  const [intensity, setIntensity] = useState<ChallengeIntensity | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      filterCards(cards, scope, {
        category,
        intensity,
        searchQuery,
      }),
    [cards, scope, category, intensity, searchQuery]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageCards = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleResetFilters = () => {
    setScope('all');
    setCategory('all');
    setIntensity('all');
    setSearchQuery('');
    setPage(1);
  };

  return (
    <section aria-labelledby="library-heading" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E2DD] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1
            id="library-heading"
            className="font-display text-2xl font-bold text-[#141413] sm:text-3xl"
          >
            Вся библиотека действий
          </h1>
          <p className="mt-1 text-sm text-[#5C5C57]">
            Найдено{' '}
            <span className="font-semibold tabular-nums text-[#141413]">
              {filtered.length.toLocaleString('ru-RU')}
            </span>{' '}
            из{' '}
            <span className="tabular-nums">
              {cards.length.toLocaleString('ru-RU')}
            </span>{' '}
            сценариев для дня и недели.
          </p>
        </div>

        {/* Scope segmented buttons */}
        <div
          role="group"
          aria-label="Фильтр по сроку"
          className="inline-flex items-center gap-1 rounded-lg bg-[#E9E9E4] p-1 self-start sm:self-auto"
        >
          {(
            [
              { id: 'all', label: 'Все' },
              { id: 'daily', label: 'На день' },
              { id: 'weekly', label: 'На неделю' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setScope(item.id);
                setPage(1);
              }}
              className={`min-h-[38px] rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                scope === item.id
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#5C5C57] hover:text-[#141413]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Select Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <label htmlFor="library-search" className="sr-only">
            Поиск по действиям
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B6B65]"
            aria-hidden="true"
          />
          <input
            id="library-search"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Поиск по словам: стул, танец, агент, комплимент..."
            className="min-h-[44px] w-full rounded-lg border border-[#D8D8D2] bg-white pr-10 pl-10 text-sm text-[#141413] placeholder:text-[#787871] focus:border-[#1D4ED8] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setPage(1);
              }}
              aria-label="Очистить поиск"
              className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#5C5C57] hover:text-[#141413]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="library-category" className="sr-only">
            Категория
          </label>
          <select
            id="library-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as ChallengeCategory | 'all');
              setPage(1);
            }}
            className="min-h-[44px] w-full rounded-lg border border-[#D8D8D2] bg-white px-3 text-sm text-[#141413] focus:border-[#1D4ED8] focus:outline-none"
          >
            <option value="all">Все категории</option>
            {(Object.keys(CATEGORY_LABELS) as ChallengeCategory[]).map((key) => (
              <option key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="library-intensity" className="sr-only">
            Уровень абсурда
          </label>
          <select
            id="library-intensity"
            value={String(intensity)}
            onChange={(e) => {
              const val = e.target.value;
              setIntensity(val === 'all' ? 'all' : (Number(val) as ChallengeIntensity));
              setPage(1);
            }}
            className="min-h-[44px] w-full rounded-lg border border-[#D8D8D2] bg-white px-3 text-sm text-[#141413] focus:border-[#1D4ED8] focus:outline-none"
          >
            <option value="all">Любой градус</option>
            <option value="1">{INTENSITY_LABELS[1]}</option>
            <option value="2">{INTENSITY_LABELS[2]}</option>
            <option value="3">{INTENSITY_LABELS[3]}</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {pageCards.length === 0 ? (
        <div className="rounded-xl border border-[#DFDFDA] bg-white px-6 py-12 text-center">
          <p className="font-display text-xl font-semibold text-[#141413]">
            Ничего не нашлось
          </p>
          <p className="mt-2 text-sm text-[#5C5C57]">
            Попробуйте изменить запрос или сбросить фильтры категорий.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#141413] px-5 py-2 text-sm font-medium text-white hover:bg-[#2E2E2B]"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pageCards.map((card) => {
              const isEquipped =
                card.id === activeDailyId || card.id === activeWeeklyId;
              return (
                <article
                  key={card.id}
                  className="flex flex-col justify-between rounded-xl border border-[#DFDFDA] bg-white p-5 transition-colors hover:border-[#BFC0B8]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C5C57]">
                      <span className="font-semibold text-[#141413]">
                        {card.scope === 'daily' ? 'День' : 'Неделя'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABELS[card.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">#{card.id}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold leading-snug text-[#141413]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5C5C57]">
                      {card.twist}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#EFEFEB] pt-3">
                    <span className="text-xs text-[#6B6B65]">
                      {card.cadenceLabel || INTENSITY_LABELS[card.intensity]}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectCard(card)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isEquipped
                          ? 'bg-[#ECFDF3] text-[#15803D]'
                          : 'bg-[#F4F4F2] text-[#141413] hover:bg-[#1D4ED8] hover:text-white'
                      }`}
                    >
                      <span>
                        {isEquipped
                          ? 'Уже активно'
                          : card.scope === 'daily'
                          ? 'Выбрать на день'
                          : 'Выбрать на неделю'}
                      </span>
                      {!isEquipped && (
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E2DD] pt-4 text-sm">
              <span className="font-mono-num text-xs text-[#5C5C57]">
                Страница {safePage} из {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="min-h-[40px] rounded-lg border border-[#D8D8D2] bg-white px-4 text-xs font-medium text-[#141413] hover:bg-[#F4F4F2] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Назад
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="min-h-[40px] rounded-lg border border-[#D8D8D2] bg-white px-4 text-xs font-medium text-[#141413] hover:bg-[#F4F4F2] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Вперёд
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
