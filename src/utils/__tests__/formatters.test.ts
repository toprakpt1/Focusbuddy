import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../translate/i18n', () => ({
  default: {
    t: (key: string, opts?: Record<string, number>) => {
      if (key === 'common.hours_minutes') return `${opts?.hours}h ${opts?.minutes}m`;
      if (key === 'common.minutes_short') return `${opts?.count}m`;
      return key;
    },
  },
}));

import { formatTime, formatDuration, getXPForNextLevel, getLevelProgress } from '../formatters';

describe('formatTime', () => {
  it('pads minutes and seconds', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(25 * 60)).toBe('25:00');
  });

  it('handles hour-long values', () => {
    expect(formatTime(3600)).toBe('60:00');
  });
});

describe('formatDuration', () => {
  it('formats sub-hour as minutes', () => {
    expect(formatDuration(25 * 60)).toBe('25m');
  });

  it('formats hours + leftover minutes', () => {
    expect(formatDuration(90 * 60)).toBe('1h 30m');
  });
});

describe('getXPForNextLevel', () => {
  it('scales linearly: level * 100', () => {
    expect(getXPForNextLevel(1)).toBe(100);
    expect(getXPForNextLevel(5)).toBe(500);
  });
});

describe('getLevelProgress', () => {
  it('returns fraction toward next level', () => {
    expect(getLevelProgress(50, 1)).toBeCloseTo(0.5);
    expect(getLevelProgress(0, 3)).toBe(0);
    expect(getLevelProgress(300, 3)).toBe(1);
  });

  it('exceeds 1 when overflow would level up (caller normalizes via addXP)', () => {
    expect(getLevelProgress(350, 3)).toBeGreaterThan(1);
  });
});
