import { useEffect, useMemo, useState } from 'react';
import { Plus, Volume2, VolumeX } from 'lucide-react';
import {
  CHALLENGES_LIBRARY,
  DAILY_CHALLENGES_COUNT,
  WEEKLY_CHALLENGES_COUNT,
} from './data/challenges';
import {
  CATEGORY_LABELS,
  ChallengeCard,
  ChallengeCategory,
  ChallengeIntensity,
  DeckState,
  INTENSITY_LABELS,
} from './types/challenge';
import {
  assignCardToDeck,
  createCustomChallenge,
  findCardById,
  getAllCards,
  loadDeckState,
  rerollAllUnlocked,
  rerollSingleScope,
  saveDeckState,
  toggleDailyCompletion,
  toggleWeeklyDay,
} from './utils/challengeEngine';
import { playCompleteSound, playShuffleSound } from './utils/sound';
import { ActiveTab, TopBar } from './components/TopBar';
import { ChallengeCardView } from './components/ChallengeCardView';
import { LibraryView } from './components/LibraryView';
import { HistoryView } from './components/HistoryView';
import { CustomCardModal } from './components/CustomCardModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

export default function App() {
  const [deckState, setDeckState] = useState<DeckState>(() => loadDeckState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('deck');
  const [categoryFilter, setCategoryFilter] = useState<ChallengeCategory | 'all'>('all');
  const [intensityFilter, setIntensityFilter] = useState<ChallengeIntensity | 'all'>('all');
  const [dailyAnimKey, setDailyAnimKey] = useState(0);
  const [weeklyAnimKey, setWeeklyAnimKey] = useState(0);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  useEffect(() => {
    saveDeckState(deckState);
  }, [deckState]);

  const allCards = useMemo(
    () => getAllCards(deckState.customCards),
    [deckState.customCards]
  );

  const dailyCard = useMemo(
    () =>
      findCardById(deckState.dailyCardId, deckState.customCards) ??
      CHALLENGES_LIBRARY[0],
    [deckState.dailyCardId, deckState.customCards]
  );

  const weeklyCard = useMemo(
    () =>
      findCardById(deckState.weeklyCardId, deckState.customCards) ??
      CHALLENGES_LIBRARY.find((c) => c.scope === 'weekly') ??
      CHALLENGES_LIBRARY[0],
    [deckState.weeklyCardId, deckState.customCards]
  );

  const activeCriteria = useMemo(
    () => ({
      category: categoryFilter,
      intensity: intensityFilter,
    }),
    [categoryFilter, intensityFilter]
  );

  const handleRerollDaily = () => {
    playShuffleSound(deckState.soundEnabled);
    setDeckState((prev) => rerollSingleScope(prev, 'daily', activeCriteria));
    setDailyAnimKey((k) => k + 1);
  };

  const handleRerollWeekly = () => {
    playShuffleSound(deckState.soundEnabled);
    setDeckState((prev) => rerollSingleScope(prev, 'weekly', activeCriteria));
    setWeeklyAnimKey((k) => k + 1);
  };

  const handleRerollAll = () => {
    if (deckState.dailyLocked && deckState.weeklyLocked) return;
    playShuffleSound(deckState.soundEnabled);
    setDeckState((prev) => rerollAllUnlocked(prev, activeCriteria));
    if (!deckState.dailyLocked) setDailyAnimKey((k) => k + 1);
    if (!deckState.weeklyLocked) setWeeklyAnimKey((k) => k + 1);
    setActiveTab('deck');
  };

  const handleToggleDailyComplete = () => {
    setDeckState((prev) => {
      const next = toggleDailyCompletion(prev);
      if (next.dailyCompleted) {
        playCompleteSound(prev.soundEnabled);
      }
      return next;
    });
  };

  const handleToggleWeeklyDay = (dayIndex: number) => {
    setDeckState((prev) => {
      const next = toggleWeeklyDay(prev, dayIndex);
      if (next.weeklyDays[dayIndex]) {
        playCompleteSound(prev.soundEnabled);
      }
      return next;
    });
  };

  const handleSelectCardFromLibrary = (card: ChallengeCard) => {
    playShuffleSound(deckState.soundEnabled);
    setDeckState((prev) => assignCardToDeck(prev, card));
    if (card.scope === 'daily') setDailyAnimKey((k) => k + 1);
    else setWeeklyAnimKey((k) => k + 1);
    setActiveTab('deck');
  };

  const handleReEquipFromHistory = (cardId: string) => {
    const card = findCardById(cardId, deckState.customCards);
    if (!card) return;
    handleSelectCardFromLibrary(card);
  };

  const handleAddCustomCard = (params: {
    scope: 'daily' | 'weekly';
    category: ChallengeCategory;
    intensity: ChallengeIntensity;
    title: string;
    twist: string;
    cadenceLabel?: string;
  }) => {
    playCompleteSound(deckState.soundEnabled);
    setDeckState((prev) => createCustomChallenge(prev, params).state);
    if (params.scope === 'daily') setDailyAnimKey((k) => k + 1);
    else setWeeklyAnimKey((k) => k + 1);
    setActiveTab('deck');
  };

  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#141413]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalLibraryCount={allCards.length}
        historyCount={deckState.history.length}
        bothLocked={deckState.dailyLocked && deckState.weeklyLocked}
        onRerollAll={handleRerollAll}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        {activeTab === 'deck' && (
          <div className="space-y-5">
            {/* Editorial Intro + Workspace Controls */}
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <h1
                  className="font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl lg:text-[2.15rem]"
                  style={{ textWrap: 'balance' }}
                >
                  Сломай автопилот: действие на день и вызов на неделю
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-[#52524E] sm:text-[15px]">
                  Нелогичные, смелые и творческие сценарии из колоды на{' '}
                  <span className="font-semibold tabular-nums text-[#141413]">
                    {allCards.length.toLocaleString('ru-RU')}
                  </span>{' '}
                  идей. Не нравится карта — реролль в один клик.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <PWAInstallButton />

                <button
                  type="button"
                  onClick={() =>
                    setDeckState((prev) => ({
                      ...prev,
                      soundEnabled: !prev.soundEnabled,
                    }))
                  }
                  aria-pressed={deckState.soundEnabled}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D8D8D2] bg-white px-3.5 text-xs font-medium text-[#141413] hover:bg-[#EFEFEB] whitespace-nowrap shrink-0"
                >
                  {deckState.soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-[#6B6B65]" aria-hidden="true" />
                  )}
                  <span>{deckState.soundEnabled ? 'Звук вкл' : 'Звук выкл'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsCustomModalOpen(true)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#D8D8D2] bg-white px-3.5 text-xs font-semibold text-[#141413] hover:border-[#141413] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Своё действие</span>
                </button>
              </div>
            </div>

            {/* Category & Chaos Filters for Reroll */}
            <div className="flex flex-col gap-3 border-y border-[#E2E2DD] py-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="group"
                aria-label="Тематика случайного выбора"
                className="flex flex-wrap items-center gap-1"
              >
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  aria-pressed={categoryFilter === 'all'}
                  className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === 'all'
                      ? 'bg-[#141413] text-white'
                      : 'bg-transparent text-[#52524E] hover:bg-[#E7E7E2] hover:text-[#141413]'
                  }`}
                >
                  Полный хаос
                </button>
                {(Object.keys(CATEGORY_LABELS) as ChallengeCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    aria-pressed={categoryFilter === cat}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      categoryFilter === cat
                        ? 'bg-[#141413] text-white'
                        : 'bg-transparent text-[#52524E] hover:bg-[#E7E7E2] hover:text-[#141413]'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="chaos-intensity-select"
                  className="text-xs font-medium text-[#5C5C57] whitespace-nowrap"
                >
                  Градус:
                </label>
                <select
                  id="chaos-intensity-select"
                  value={String(intensityFilter)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setIntensityFilter(
                      v === 'all' ? 'all' : (Number(v) as ChallengeIntensity)
                    );
                  }}
                  className="min-h-[34px] rounded-md border border-[#D8D8D2] bg-white px-2.5 text-xs font-medium text-[#141413] focus:border-[#1D4ED8] focus:outline-none"
                >
                  <option value="all">Любой</option>
                  <option value="1">{INTENSITY_LABELS[1]}</option>
                  <option value="2">{INTENSITY_LABELS[2]}</option>
                  <option value="3">{INTENSITY_LABELS[3]}</option>
                </select>
              </div>
            </div>

            {/* Two Primary Sections: Daily Action & Weekly Challenge */}
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
              <ChallengeCardView
                card={dailyCard}
                isLocked={deckState.dailyLocked}
                onToggleLock={() =>
                  setDeckState((prev) => ({
                    ...prev,
                    dailyLocked: !prev.dailyLocked,
                  }))
                }
                onReroll={handleRerollDaily}
                animationKey={dailyAnimKey}
                dailyCompleted={deckState.dailyCompleted}
                onToggleDailyComplete={handleToggleDailyComplete}
              />

              <ChallengeCardView
                card={weeklyCard}
                isLocked={deckState.weeklyLocked}
                onToggleLock={() =>
                  setDeckState((prev) => ({
                    ...prev,
                    weeklyLocked: !prev.weeklyLocked,
                  }))
                }
                onReroll={handleRerollWeekly}
                animationKey={weeklyAnimKey}
                weeklyDays={deckState.weeklyDays}
                onToggleWeeklyDay={handleToggleWeeklyDay}
              />
            </div>

            {/* Quiet Unboxed Deck Summary Strip */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E2DD] pt-4 text-xs text-[#5C5C57]">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span>
                  Всего в базе:{' '}
                  <strong className="font-mono-num text-[#141413]">
                    {allCards.length.toLocaleString('ru-RU')}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  На день:{' '}
                  <strong className="font-mono-num text-[#141413]">
                    {(
                      DAILY_CHALLENGES_COUNT +
                      deckState.customCards.filter((c) => c.scope === 'daily').length
                    ).toLocaleString('ru-RU')}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  На неделю:{' '}
                  <strong className="font-mono-num text-[#141413]">
                    {(
                      WEEKLY_CHALLENGES_COUNT +
                      deckState.customCards.filter((c) => c.scope === 'weekly').length
                    ).toLocaleString('ru-RU')}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-x-2.5">
                <span>
                  Рероллов:{' '}
                  <strong
                    data-testid="reroll-counter"
                    className="font-mono-num text-[#141413]"
                  >
                    {deckState.rerollCount}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Закрыто:{' '}
                  <strong className="font-mono-num text-[#141413]">
                    {deckState.history.length}
                  </strong>
                </span>
              </div>
            </footer>
          </div>
        )}

        {activeTab === 'library' && (
          <LibraryView
            cards={allCards}
            activeDailyId={deckState.dailyCardId}
            activeWeeklyId={deckState.weeklyCardId}
            onSelectCard={handleSelectCardFromLibrary}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={deckState.history}
            onReEquip={handleReEquipFromHistory}
            onClearHistory={() =>
              setDeckState((prev) => ({
                ...prev,
                history: [],
              }))
            }
            onGoToDeck={() => setActiveTab('deck')}
          />
        )}
      </main>

      <CustomCardModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onSubmit={handleAddCustomCard}
      />

      <OfflineIndicator />
    </div>
  );
}
