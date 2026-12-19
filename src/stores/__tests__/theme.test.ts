import { beforeEach, describe, expect, it } from 'vitest';
import { useThemeStore } from '../useThemeStore';
import { __setColorScheme } from '../../test-utils/mocks/react-native';
import { resetStores } from '../../test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
  __setColorScheme('light');
});

describe('theme store', () => {
  it('sets manual theme and disables followSystem', () => {
    useThemeStore.getState().setFollowSystem(true);
    useThemeStore.getState().setTheme('rose');
    const s = useThemeStore.getState();
    expect(s.themeId).toBe('rose');
    expect(s.followSystem).toBe(false);
  });

  it('followSystem picks up light/dark from OS', () => {
    __setColorScheme('dark');
    useThemeStore.getState().setFollowSystem(true);
    expect(useThemeStore.getState().themeId).toBe('dark');
    __setColorScheme('light');
    useThemeStore.getState().syncWithSystem();
    expect(useThemeStore.getState().themeId).toBe('default');
  });

  it('syncWithSystem is a no-op when manual', () => {
    useThemeStore.getState().setTheme('ocean');
    __setColorScheme('dark');
    useThemeStore.getState().syncWithSystem();
    expect(useThemeStore.getState().themeId).toBe('ocean');
  });

  it('disabling followSystem keeps current theme', () => {
    __setColorScheme('dark');
    useThemeStore.getState().setFollowSystem(true);
    useThemeStore.getState().setFollowSystem(false);
    const s = useThemeStore.getState();
    expect(s.followSystem).toBe(false);
    expect(s.themeId).toBe('dark');
  });
});
