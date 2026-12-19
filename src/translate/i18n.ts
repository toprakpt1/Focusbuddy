import i18n from 'i18next';
import { I18nManager } from 'react-native';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import en from './en.json';
import tr from './tr.json';
import zh from './zh.json';
import hi from './hi.json';
import es from './es.json';
import fr from './fr.json';
import ar from './ar.json';
import bn from './bn.json';
import pt from './pt.json';
import ru from './ru.json';
import ur from './ur.json';
import id from './id.json';
import de from './de.json';
import ja from './ja.json';
import ko from './ko.json';
import it from './it.json';
import vi from './vi.json';
import pl from './pl.json';
import nl from './nl.json';
import fa from './fa.json';
import { LANGUAGE_CODES, type Language } from './languages';

export const RTL_LANGUAGES: readonly string[] = ['ar', 'fa', 'ur'];

export function isRTLlang(code: string): boolean {
    const base = code.split('-')[0].split('_')[0].toLowerCase();
    return RTL_LANGUAGES.includes(base);
}

// Toggles native RTL layout when the RTL-ness of `code` differs from current.
// Returns true when a restart/reload is required to apply the change fully.
// Never reloads internally — callers decide when/how to restart.
export function applyRTLForLanguage(code: string): boolean {
    try {
        const shouldRTL = isRTLlang(code);
        if (typeof I18nManager.isRTL === 'boolean' && I18nManager.isRTL === shouldRTL) {
            return false;
        }
        if (typeof I18nManager.forceRTL === 'function') {
            I18nManager.forceRTL(shouldRTL);
        }
        return true;
    } catch {
        // Web / environments without I18nManager: no-op.
        return false;
    }
}

const resources = {
    en: { translation: en },
    tr: { translation: tr },
    zh: { translation: zh },
    hi: { translation: hi },
    es: { translation: es },
    fr: { translation: fr },
    ar: { translation: ar },
    bn: { translation: bn },
    pt: { translation: pt },
    ru: { translation: ru },
    ur: { translation: ur },
    id: { translation: id },
    de: { translation: de },
    ja: { translation: ja },
    ko: { translation: ko },
    it: { translation: it },
    vi: { translation: vi },
    pl: { translation: pl },
    nl: { translation: nl },
    fa: { translation: fa },
};

const deviceCode = Localization.getLocales()[0]?.languageCode ?? 'en';
const baseCode = deviceCode.split('-')[0];
const initialLng = (LANGUAGE_CODES as string[]).includes(deviceCode)
    ? deviceCode
    : (LANGUAGE_CODES as string[]).includes(baseCode)
      ? baseCode
      : 'en';
try {
    if (typeof I18nManager.allowRTL === 'function') {
        I18nManager.allowRTL(true);
    }
    if (
        typeof I18nManager.isRTL === 'boolean' &&
        typeof I18nManager.forceRTL === 'function' &&
        I18nManager.isRTL !== isRTLlang(initialLng)
    ) {
        I18nManager.forceRTL(isRTLlang(initialLng));
    }
} catch {
    // Web: I18nManager is a no-op — ignore.
}
i18n.use(initReactI18next).init({
    resources,
    lng: initialLng,
    fallbackLng: 'en',
    interpolation: {
        escapeValue: false,
    },
    compatibilityJSON: 'v4',
});

export function isSupportedLanguage(code: string): code is Language {
    return (LANGUAGE_CODES as string[]).includes(code);
}

export default i18n;
