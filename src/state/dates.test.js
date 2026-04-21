import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { todayStr, yesterdayStr, formatDate } from './dates.js';

describe('todayStr / yesterdayStr', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-21T10:00:00'));
  });
  afterEach(() => vi.useRealTimers());

  it('todayStr returns YYYY-MM-DD for today', () => {
    expect(todayStr()).toBe('2026-04-21');
  });

  it('yesterdayStr returns YYYY-MM-DD for yesterday', () => {
    expect(yesterdayStr()).toBe('2026-04-20');
  });

  it('yesterdayStr crosses month boundaries', () => {
    vi.setSystemTime(new Date('2026-05-01T10:00:00'));
    expect(yesterdayStr()).toBe('2026-04-30');
  });
});

describe('formatDate', () => {
  it('produces a "weekday, day month" English-GB string', () => {
    const d = new Date('2026-04-21T10:00:00');
    expect(formatDate(d)).toMatch(/^Tuesday,?\s+21\s+April$/);
  });
});
