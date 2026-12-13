export type ChallengeScope = 'daily' | 'weekly';

export type ChallengeCategory =
  | 'everyday'
  | 'roleplay'
  | 'social'
  | 'body'
  | 'creative'
  | 'language'
  | 'urban';

export type ChallengeIntensity = 1 | 2 | 3;

export interface ChallengeCard {
  id: string;
  number: number;
  scope: ChallengeScope;
  category: ChallengeCategory;
  intensity: ChallengeIntensity;
  title: string;
  twist: string;
  cadenceLabel?: string;
}

export interface HistoryEntry {
  cardId: string;
  title: string;
  scope: ChallengeScope;
  category: ChallengeCategory;
  completedAt: string;
}

export interface DeckState {
  dailyCardId: string;
  weeklyCardId: string;
  dailyLocked: boolean;
  weeklyLocked: boolean;
  dailyCompleted: boolean;
  weeklyDays: boolean[]; // 7 days: Mon..Sun / Day 1..Day 7
  rerollCount: number;
  soundEnabled: boolean;
  history: HistoryEntry[];
  customCards: ChallengeCard[];
}

export const CATEGORY_LABELS: Record<ChallengeCategory, string> = {
  everyday: 'Бытовой абсурд',
  roleplay: 'Роль и персонаж',
  social: 'Социальный вызов',
  body: 'Тело и чувства',
  creative: 'Микро-творчество',
  language: 'Сдвиг логики',
  urban: 'Город и дрейф',
};

export const INTENSITY_LABELS: Record<ChallengeIntensity, string> = {
  1: 'Лёгкий сдвиг',
  2: 'Странный режим',
  3: 'Полный абсурд',
};
