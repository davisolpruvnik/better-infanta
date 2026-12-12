import type { LanguageType } from '../types';

export interface LanguageInfo {
  code: LanguageType;
  name: string;
  nativeName: string;
}

export const LANGUAGES: Record<LanguageType, LanguageInfo> = {
  en: { code: 'en', name: 'English', nativeName: 'English' },
  fil: { code: 'fil', name: 'Tagalog', nativeName: 'Tagalog' },
  ceb: { code: 'ceb', name: 'Cebuano', nativeName: 'Cebuano' },
  bcl: { code: 'bcl', name: 'Bikol', nativeName: 'Bikol' },
  es: { code: 'es', name: 'Spanish', nativeName: 'Español' },
  pt: { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
};

export const DEFAULT_LANGUAGE: LanguageType = 'en';
