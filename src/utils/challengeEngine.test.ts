import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHALLENGES_LIBRARY,
  DAILY_CHALLENGES_COUNT,
  WEEKLY_CHALLENGES_COUNT,
} from '../data/challenges';
import {
  assignCardToDeck,
  createCustomChallenge,
  createInitialDeckState,
  filterCards,
  pickRandomCard,
  rerollAllUnlocked,
  rerollSingleScope,
  toggleDailyCompletion,
  toggleWeeklyDay,
} from './challengeEngine';

test('library contains at least 2,000 unique creative actions split into daily and weekly', () => {
  assert.ok(
    CHALLENGES_LIBRARY.length >= 2000,
    `Expected >= 2000 challenges, got ${CHALLENGES_LIBRARY.length}`
  );
  assert.ok(
    DAILY_CHALLENGES_COUNT >= 1500,
    `Expected >= 1500 daily actions, got ${DAILY_CHALLENGES_COUNT}`
  );
  assert.ok(
    WEEKLY_CHALLENGES_COUNT >= 700,
    `Expected >= 700 weekly challenges, got ${WEEKLY_CHALLENGES_COUNT}`
  );

  const uniqueTitles = new Set(CHALLENGES_LIBRARY.map((c) => c.title));
  assert.equal(
    uniqueTitles.size,
    CHALLENGES_LIBRARY.length,
    'All challenge titles must be strictly unique'
  );

  const uniqueIds = new Set(CHALLENGES_LIBRARY.map((c) => c.id));
  assert.equal(
    uniqueIds.size,
    CHALLENGES_LIBRARY.length,
    'All challenge IDs must be strictly unique'
  );
});

test('pickRandomCard never repeats the excluded card when alternatives exist', () => {
  const first = pickRandomCard(CHALLENGES_LIBRARY, 'daily', undefined, {}, () => 0.25);
  const second = pickRandomCard(CHALLENGES_LIBRARY, 'daily', first.id, {}, () => 0.25);
  assert.notEqual(first.id, second.id);
  assert.equal(second.scope, 'daily');
});

test('rerollSingleScope updates target scope, resets progress, and increments rerollCount', () => {
  const initial = createInitialDeckState(() => 0.1);
  const completed = toggleDailyCompletion(initial, '2026-12-13T10:00:00.000Z');
  assert.equal(completed.dailyCompleted, true);
  assert.equal(completed.history.length, 1);

  const rerolled = rerollSingleScope(completed, 'daily', {}, () => 0.7);
  assert.notEqual(rerolled.dailyCardId, completed.dailyCardId);
  assert.equal(rerolled.dailyCompleted, false);
  assert.equal(rerolled.rerollCount, 1);
  assert.equal(rerolled.weeklyCardId, completed.weeklyCardId);
});

test('rerollAllUnlocked respects locked cards and does not overwrite them', () => {
  const initial = createInitialDeckState(() => 0.2);
  const withLock = { ...initial, dailyLocked: true };
  const rerolled = rerollAllUnlocked(withLock, {}, () => 0.8);

  assert.equal(rerolled.dailyCardId, withLock.dailyCardId);
  assert.notEqual(rerolled.weeklyCardId, withLock.weeklyCardId);
  assert.equal(rerolled.rerollCount, 1);
});

test('toggleWeeklyDay updates 7-day strip and logs history upon completing all 7 days', () => {
  let state = createInitialDeckState(() => 0.3);
  for (let i = 0; i < 6; i++) {
    state = toggleWeeklyDay(state, i, '2026-12-13T12:00:00.000Z');
  }
  assert.equal(state.weeklyDays.filter(Boolean).length, 6);
  assert.equal(state.history.length, 0);

  state = toggleWeeklyDay(state, 6, '2026-12-13T12:30:00.000Z');
  assert.equal(state.weeklyDays.filter(Boolean).length, 7);
  assert.equal(state.history.length, 1);
  assert.equal(state.history[0].scope, 'weekly');
});

test('filterCards finds specific keywords and categories accurately', () => {
  const chairCards = filterCards(CHALLENGES_LIBRARY, 'daily', { searchQuery: 'стул' });
  assert.ok(chairCards.length > 0);
  const danceCards = filterCards(CHALLENGES_LIBRARY, 'weekly', { searchQuery: 'танец' });
  assert.ok(danceCards.length > 0);
  const roleplayCards = filterCards(CHALLENGES_LIBRARY, 'daily', { category: 'roleplay' });
  assert.ok(roleplayCards.every((c) => c.category === 'roleplay' && c.scope === 'daily'));
});

test('createCustomChallenge adds user card and equips it', () => {
  const initial = createInitialDeckState(() => 0.5);
  const { state, card } = createCustomChallenge(initial, {
    scope: 'daily',
    category: 'everyday',
    intensity: 3,
    title: 'Попить кефир в шляпе фокусника',
    twist: 'И поклониться холодильнику',
  });
  assert.equal(state.customCards.length, 1);
  assert.equal(state.dailyCardId, card.id);
  const equipped = assignCardToDeck(state, CHALLENGES_LIBRARY[0]);
  assert.equal(equipped.dailyCardId, CHALLENGES_LIBRARY[0].id);
});
