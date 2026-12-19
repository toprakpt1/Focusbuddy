import { describe, expect, it } from 'vitest';
import { getCharacterMood } from '../characterMood';

describe('getCharacterMood', () => {
  it('is sad after an abandoned session regardless of status', () => {
    expect(getCharacterMood('running', 'abandoned', 0)).toBe('sad');
    expect(getCharacterMood('completed', 'abandoned', 10)).toBe('sad');
  });

  it('is happy on completed status', () => {
    expect(getCharacterMood('completed', 'none', 0)).toBe('happy');
  });

  it('is happy when last outcome completed even if idle', () => {
    expect(getCharacterMood('idle', 'completed', 2)).toBe('happy');
  });

  it('is sleepy after 8+ sessions in a day', () => {
    expect(getCharacterMood('completed', 'completed', 8)).toBe('sleepy');
    expect(getCharacterMood('idle', 'completed', 12)).toBe('sleepy');
  });

  it('stays below sleepy threshold at 7 sessions', () => {
    expect(getCharacterMood('completed', 'completed', 7)).toBe('happy');
  });

  it('is idle otherwise', () => {
    expect(getCharacterMood('idle', 'none', 0)).toBe('idle');
    expect(getCharacterMood('running', 'none', 0)).toBe('idle');
    expect(getCharacterMood('paused', 'none', 3)).toBe('idle');
  });
});
