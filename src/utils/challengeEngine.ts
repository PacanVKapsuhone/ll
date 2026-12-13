import { CHALLENGES_LIBRARY } from '../data/challenges';
import {
  ChallengeCard,
  ChallengeCategory,
  ChallengeIntensity,
  ChallengeScope,
  DeckState,
  HistoryEntry,
} from '../types/challenge';

export const STORAGE_KEY = 'absurd_deck_state_v1';

export interface FilterCriteria {
  category?: ChallengeCategory | 'all';
  intensity?: ChallengeIntensity | 'all';
  searchQuery?: string;
}

export function getAllCards(customCards: ChallengeCard[] = []): ChallengeCard[] {
  return [...customCards, ...CHALLENGES_LIBRARY];
}

export function filterCards(
  cards: ChallengeCard[],
  scope: ChallengeScope | 'all',
  criteria: FilterCriteria = {}
): ChallengeCard[] {
  const { category = 'all', intensity = 'all', searchQuery = '' } = criteria;
  const query = searchQuery.trim().toLowerCase();

  return cards.filter((card) => {
    if (scope !== 'all' && card.scope !== scope) return false;
    if (category !== 'all' && card.category !== category) return false;
    if (intensity !== 'all' && card.intensity !== intensity) return false;
    if (query) {
      const hay = `${card.title} ${card.twist} ${card.id}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export function pickRandomCard(
  cards: ChallengeCard[],
  scope: ChallengeScope,
  excludeCardId?: string,
  criteria: FilterCriteria = {},
  rng: () => number = Math.random
): ChallengeCard {
  const pool = filterCards(cards, scope, criteria);
  const fallbackPool = pool.length > 0 ? pool : filterCards(cards, scope);
  const withoutCurrent =
    fallbackPool.length > 1 && excludeCardId
      ? fallbackPool.filter((c) => c.id !== excludeCardId)
      : fallbackPool;

  const index = Math.floor(rng() * withoutCurrent.length);
  return withoutCurrent[Math.max(0, Math.min(index, withoutCurrent.length - 1))];
}

export function createInitialDeckState(rng: () => number = Math.random): DeckState {
  const daily = pickRandomCard(CHALLENGES_LIBRARY, 'daily', undefined, {}, rng);
  const weekly = pickRandomCard(CHALLENGES_LIBRARY, 'weekly', undefined, {}, rng);

  return {
    dailyCardId: daily.id,
    weeklyCardId: weekly.id,
    dailyLocked: false,
    weeklyLocked: false,
    dailyCompleted: false,
    weeklyDays: [false, false, false, false, false, false, false],
    rerollCount: 0,
    soundEnabled: true,
    history: [],
    customCards: [],
  };
}

export function findCardById(
  cardId: string,
  customCards: ChallengeCard[] = []
): ChallengeCard | undefined {
  return getAllCards(customCards).find((c) => c.id === cardId);
}

export function rerollSingleScope(
  state: DeckState,
  scope: ChallengeScope,
  criteria: FilterCriteria = {},
  rng: () => number = Math.random
): DeckState {
  const allCards = getAllCards(state.customCards);
  if (scope === 'daily') {
    const nextDaily = pickRandomCard(allCards, 'daily', state.dailyCardId, criteria, rng);
    return {
      ...state,
      dailyCardId: nextDaily.id,
      dailyCompleted: false,
      dailyLocked: false,
      rerollCount: state.rerollCount + 1,
    };
  }

  const nextWeekly = pickRandomCard(allCards, 'weekly', state.weeklyCardId, criteria, rng);
  return {
    ...state,
    weeklyCardId: nextWeekly.id,
    weeklyDays: [false, false, false, false, false, false, false],
    weeklyLocked: false,
    rerollCount: state.rerollCount + 1,
  };
}

export function rerollAllUnlocked(
  state: DeckState,
  criteria: FilterCriteria = {},
  rng: () => number = Math.random
): DeckState {
  if (state.dailyLocked && state.weeklyLocked) {
    return state;
  }

  let next = state;
  const allCards = getAllCards(state.customCards);

  if (!state.dailyLocked) {
    const nextDaily = pickRandomCard(allCards, 'daily', state.dailyCardId, criteria, rng);
    next = {
      ...next,
      dailyCardId: nextDaily.id,
      dailyCompleted: false,
    };
  }

  if (!state.weeklyLocked) {
    const nextWeekly = pickRandomCard(allCards, 'weekly', state.weeklyCardId, criteria, rng);
    next = {
      ...next,
      weeklyCardId: nextWeekly.id,
      weeklyDays: [false, false, false, false, false, false, false],
    };
  }

  return {
    ...next,
    rerollCount: state.rerollCount + 1,
  };
}

export function toggleDailyCompletion(
  state: DeckState,
  nowIso: string = new Date().toISOString()
): DeckState {
  const nextCompleted = !state.dailyCompleted;
  const card = findCardById(state.dailyCardId, state.customCards);

  if (!nextCompleted || !card) {
    return {
      ...state,
      dailyCompleted: nextCompleted,
    };
  }

  const entry: HistoryEntry = {
    cardId: card.id,
    title: card.title,
    scope: 'daily',
    category: card.category,
    completedAt: nowIso,
  };

  return {
    ...state,
    dailyCompleted: true,
    history: [entry, ...state.history].slice(0, 100),
  };
}

export function toggleWeeklyDay(
  state: DeckState,
  dayIndex: number,
  nowIso: string = new Date().toISOString()
): DeckState {
  if (dayIndex < 0 || dayIndex >= 7) return state;

  const prevDoneCount = state.weeklyDays.filter(Boolean).length;
  const nextDays = state.weeklyDays.map((done, idx) =>
    idx === dayIndex ? !done : done
  );
  const nextDoneCount = nextDays.filter(Boolean).length;

  let nextHistory = state.history;
  if (prevDoneCount < 7 && nextDoneCount === 7) {
    const card = findCardById(state.weeklyCardId, state.customCards);
    if (card) {
      const entry: HistoryEntry = {
        cardId: card.id,
        title: card.title,
        scope: 'weekly',
        category: card.category,
        completedAt: nowIso,
      };
      nextHistory = [entry, ...state.history].slice(0, 100);
    }
  }

  return {
    ...state,
    weeklyDays: nextDays,
    history: nextHistory,
  };
}

export function assignCardToDeck(state: DeckState, card: ChallengeCard): DeckState {
  if (card.scope === 'daily') {
    return {
      ...state,
      dailyCardId: card.id,
      dailyCompleted: false,
    };
  }
  return {
    ...state,
    weeklyCardId: card.id,
    weeklyDays: [false, false, false, false, false, false, false],
  };
}

export function createCustomChallenge(
  state: DeckState,
  params: {
    scope: ChallengeScope;
    category: ChallengeCategory;
    intensity: ChallengeIntensity;
    title: string;
    twist: string;
    cadenceLabel?: string;
  }
): { state: DeckState; card: ChallengeCard } {
  const nextNumber = CHALLENGES_LIBRARY.length + state.customCards.length + 1;
  const prefix = params.scope === 'daily' ? 'D' : 'W';
  const card: ChallengeCard = {
    id: `${prefix}-U${String(state.customCards.length + 1).padStart(3, '0')}`,
    number: nextNumber,
    scope: params.scope,
    category: params.category,
    intensity: params.intensity,
    title: params.title.trim(),
    twist:
      params.twist.trim() ||
      'Собственный вызов — правила устанавливаете вы сами.',
    cadenceLabel:
      params.scope === 'weekly'
        ? params.cadenceLabel?.trim() || '7 дней подряд'
        : undefined,
  };

  const nextState: DeckState = {
    ...state,
    customCards: [card, ...state.customCards],
    ...(card.scope === 'daily'
      ? { dailyCardId: card.id, dailyCompleted: false }
      : {
          weeklyCardId: card.id,
          weeklyDays: [false, false, false, false, false, false, false],
        }),
  };

  return { state: nextState, card };
}

export function loadDeckState(): DeckState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDeckState();
    const parsed = JSON.parse(raw) as Partial<DeckState>;
    const initial = createInitialDeckState();

    const customCards = Array.isArray(parsed.customCards) ? parsed.customCards : [];
    const allCards = getAllCards(customCards);

    const dailyExists = allCards.some((c) => c.id === parsed.dailyCardId);
    const weeklyExists = allCards.some((c) => c.id === parsed.weeklyCardId);

    return {
      dailyCardId: dailyExists && parsed.dailyCardId ? parsed.dailyCardId : initial.dailyCardId,
      weeklyCardId: weeklyExists && parsed.weeklyCardId ? parsed.weeklyCardId : initial.weeklyCardId,
      dailyLocked: Boolean(parsed.dailyLocked),
      weeklyLocked: Boolean(parsed.weeklyLocked),
      dailyCompleted: Boolean(parsed.dailyCompleted),
      weeklyDays:
        Array.isArray(parsed.weeklyDays) && parsed.weeklyDays.length === 7
          ? parsed.weeklyDays.map(Boolean)
          : initial.weeklyDays,
      rerollCount: typeof parsed.rerollCount === 'number' ? parsed.rerollCount : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      customCards,
    };
  } catch {
    return createInitialDeckState();
  }
}

export function saveDeckState(state: DeckState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}
