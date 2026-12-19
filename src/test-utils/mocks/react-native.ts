// Minimal react-native mock: i18n + Appearance + Platform + Linking icin yeterli.
let _rtl = false;
let _colorScheme: 'light' | 'dark' = 'light';

export const __setRTL = (v: boolean) => {
  _rtl = v;
};
export const __setColorScheme = (v: 'light' | 'dark') => {
  _colorScheme = v;
};

export const I18nManager = {
  get isRTL() {
    return _rtl;
  },
  allowRTL: (_v: boolean) => {},
  forceRTL: (v: boolean) => {
    _rtl = v;
  },
  swapLeftAndRightInRTL: () => {},
  getConstants: () => ({ isRTL: _rtl }),
};

export const Appearance = {
  getColorScheme: () => _colorScheme,
  addChangeListener: () => ({ remove: () => {} }),
  removeChangeListener: () => {},
};

export const Platform = {
  OS: 'ios' as const,
  select: <T,>(opts: { ios?: T; default?: T } & Record<string, T>) =>
    (opts.ios ?? opts.default) as T,
};

export const Linking = {
  canOpenURL: async (_url: string) => true,
  openURL: async (_url: string) => {},
};

export const NativeModules = {};
export default { I18nManager, Appearance, Platform, Linking, NativeModules };
