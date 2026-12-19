import { beforeEach, describe, expect, it } from 'vitest';
import { useSettingsStore } from '../useSettingsStore';
import { resetStores } from '../../test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
});

describe('settings language', () => {
  it('accepts supported languages', () => {
    useSettingsStore.getState().setLanguage('tr');
    expect(useSettingsStore.getState().language).toBe('tr');
  });

  it('rejects unknown language codes', () => {
    useSettingsStore.getState().setLanguage('tr');
    // @ts-expect-error kasitli gecersiz kod
    useSettingsStore.getState().setLanguage('xx');
    expect(useSettingsStore.getState().language).toBe('tr');
  });
});

describe('premium messages', () => {
  it('trims and caps custom messages at 80 chars', () => {
    useSettingsStore.getState().setCustomCompletionMessage('  hello  ');
    expect(useSettingsStore.getState().customCompletionMessage).toBe('hello  ');
    useSettingsStore.getState().setCustomCompletionMessage('x'.repeat(200));
    expect(useSettingsStore.getState().customCompletionMessage?.length).toBe(80);
  });

  it('stores null for blank messages', () => {
    useSettingsStore.getState().setCustomCompletionMessage('   ');
    expect(useSettingsStore.getState().customCompletionMessage).toBeNull();
    useSettingsStore.getState().setCustomFocusMessage(null);
    expect(useSettingsStore.getState().customFocusMessage).toBeNull();
  });

  it('keeps spaces between words while typing', () => {
    useSettingsStore.getState().setCustomCompletionMessage('harika odaklan ');
    expect(useSettingsStore.getState().customCompletionMessage).toBe('harika odaklan ');
    useSettingsStore.getState().setCustomFocusMessage('derin nefes al ');
    expect(useSettingsStore.getState().customFocusMessage).toBe('derin nefes al ');
  });
});

describe('focus sound', () => {
  it('accepts built-in sounds', () => {
    useSettingsStore.getState().setFocusSound('bell');
    expect(useSettingsStore.getState().focusSound).toBe('bell');
  });

  it('rejects unknown sounds', () => {
    useSettingsStore.getState().setFocusSound('bell');
    // @ts-expect-error kasitli gecersiz ses
    useSettingsStore.getState().setFocusSound('gong');
    expect(useSettingsStore.getState().focusSound).toBe('bell');
  });

  it('blocks custom sound without uploaded uri, allows after upload', () => {
    useSettingsStore.getState().setFocusSound('custom');
    expect(useSettingsStore.getState().focusSound).toBe('default');
    useSettingsStore.getState().setCustomFocusSound('file://focus.mp3', 'My tone');
    useSettingsStore.getState().setFocusSound('custom');
    expect(useSettingsStore.getState().focusSound).toBe('custom');
  });

  it('clearing custom sound falls back to default when active', () => {
    useSettingsStore.getState().setCustomFocusSound('file://a.mp3', 'A');
    useSettingsStore.getState().setFocusSound('custom');
    useSettingsStore.getState().clearCustomFocusSound();
    const s = useSettingsStore.getState();
    expect(s.focusSound).toBe('default');
    expect(s.customFocusSoundUri).toBeNull();
  });

  it('ignores blank custom uri', () => {
    useSettingsStore.getState().setCustomFocusSound('   ', 'x');
    expect(useSettingsStore.getState().customFocusSoundUri).toBeNull();
  });
});

describe('custom durations', () => {
  it('adds valid custom durations sorted', () => {
    expect(useSettingsStore.getState().addCustomDuration(30)).toBe(true);
    expect(useSettingsStore.getState().addCustomDuration(15)).toBe(true);
    expect(useSettingsStore.getState().customFocusDurations).toEqual([15, 30]);
  });

  it('rejects presets, duplicates, out-of-range', () => {
    expect(useSettingsStore.getState().addCustomDuration(25)).toBe(false);
    expect(useSettingsStore.getState().addCustomDuration(4)).toBe(false);
    expect(useSettingsStore.getState().addCustomDuration(181)).toBe(false);
    expect(useSettingsStore.getState().addCustomDuration(30)).toBe(true);
    expect(useSettingsStore.getState().addCustomDuration(30)).toBe(false);
    expect(useSettingsStore.getState().customFocusDurations).toEqual([30]);
  });

  it('caps list at 10 entries', () => {
    for (let m = 6; m <= 15; m++) useSettingsStore.getState().addCustomDuration(m);
    expect(useSettingsStore.getState().customFocusDurations.length).toBe(10);
    expect(useSettingsStore.getState().addCustomDuration(50)).toBe(false);
  });

  it('removing active custom duration resets focusDuration to 25', () => {
    useSettingsStore.getState().addCustomDuration(35);
    useSettingsStore.getState().setFocusDuration(35);
    useSettingsStore.getState().removeCustomDuration(35);
    expect(useSettingsStore.getState().customFocusDurations).not.toContain(35);
    expect(useSettingsStore.getState().focusDuration).toBe(25);
  });

  it('removing unknown duration is a no-op', () => {
    useSettingsStore.getState().removeCustomDuration(99);
    expect(useSettingsStore.getState().customFocusDurations).toEqual([]);
  });
});

describe('toggles', () => {
  it('flips keepScreenOn / haptics', () => {
    const s = useSettingsStore.getState();
    s.setKeepScreenOn(false);
    s.setHapticsEnabled(false);
    const after = useSettingsStore.getState();
    expect(after.keepScreenOn).toBe(false);
    expect(after.hapticsEnabled).toBe(false);
  });
});
