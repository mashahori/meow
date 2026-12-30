import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { russianTranslations } from '../lib/translations';

export type Language = 'ru' | 'en';

const STORAGE_KEY = 'meow-budget-language';

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getDeviceLanguage(): Language {
  return getLocales()[0]?.languageCode === 'ru' ? 'ru' : 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setCurrentLanguage] = useState<Language | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .catch(() => null)
      .then((stored) =>
        setCurrentLanguage(stored === 'ru' || stored === 'en' ? stored : getDeviceLanguage()),
      );
  }, []);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setCurrentLanguage(nextLanguage);
    AsyncStorage.setItem(STORAGE_KEY, nextLanguage).catch((error: unknown) => {
      console.warn('Unable to save the selected language:', error);
    });
  }, []);

  const value = useMemo<LanguageContextValue | null>(
    () =>
      language && {
        language,
        setLanguage,
        t: (text) => (language === 'ru' ? (russianTranslations[text] ?? text) : text),
      },
    [language, setLanguage],
  );

  // The splash screen stays visible until the stored language is known.
  if (!value) return null;

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useTranslation must be used within LanguageProvider');
  return context;
}
