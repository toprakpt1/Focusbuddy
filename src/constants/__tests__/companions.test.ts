import { describe, expect, it } from 'vitest';
import { COMPANIONS, COIN_COMPANIONS, GITHUB_STAR_COMPANION } from '../companions';

describe('companions catalogue', () => {
  it('starts new users with cat + dog unlocked at level 0', () => {
    const cat = COMPANIONS.find((c) => c.type === 'cat');
    const dog = COMPANIONS.find((c) => c.type === 'dog');
    expect(cat?.unlockLevel).toBe(0);
    expect(dog?.unlockLevel).toBe(0);
  });

  it('orders level unlocks ascending (fox 2 < rabbit 5 < panda 10 < owl 15)', () => {
    const levelOf = (t: string) => COMPANIONS.find((c) => c.type === t)?.unlockLevel ?? -1;
    expect(levelOf('fox')).toBe(2);
    expect(levelOf('rabbit')).toBe(5);
    expect(levelOf('panda')).toBe(10);
    expect(levelOf('owl')).toBe(15);
  });

  it('prices coin companions increasingly (bear < penguin < otter < capybara)', () => {
    const priceOf = (t: string) => COMPANIONS.find((c) => c.type === t)?.price ?? 0;
    expect(priceOf('bear')).toBeLessThan(priceOf('penguin'));
    expect(priceOf('penguin')).toBeLessThan(priceOf('otter'));
    expect(priceOf('otter')).toBeLessThan(priceOf('capybara'));
  });

  it('unlocks quokka only with a GitHub star (no level, no coin price)', () => {
    const quokka = COMPANIONS.find((c) => c.type === 'quokka');
    expect(quokka?.unlockLevel).toBeUndefined();
    expect(quokka?.price).toBeUndefined();
    expect(quokka?.githubStarRequired).toBe(true);
    expect(GITHUB_STAR_COMPANION).toBe('quokka');
    expect(COIN_COMPANIONS.some((c) => c.type === 'quokka')).toBe(false);
  });

  it('COIN_COMPANIONS contains exactly the priced entries', () => {
    expect(COIN_COMPANIONS.every((c) => c.price !== undefined)).toBe(true);
    expect(COIN_COMPANIONS.length).toBe(COMPANIONS.filter((c) => c.price !== undefined).length);
  });

  it('has no duplicate companion types', () => {
    const types = COMPANIONS.map((c) => c.type);
    expect(new Set(types).size).toBe(types.length);
  });
});
