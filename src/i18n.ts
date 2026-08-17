import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translations
import enTranslation from './locales/en/translation.json';
import ruTranslation from './locales/ru/translation.json';
import uzTranslation from './locales/uz/translation.json';
import uzkrTranslation from './locales/uzkr/translation.json'

// Get saved language from localStorage or default to Russian
const savedLanguage = localStorage.getItem('language') || 'uz';

type Resources = {
  [key: string]: {
    translation: typeof enTranslation;
  }
}

const resources: Resources = {
  en: { translation: enTranslation },
  ru: { translation: ruTranslation },
  uz: { translation: uzTranslation },
  uzkr: { translation: uzkrTranslation },
};

i18n
  .use(initReactI18next) // Passes i18n down to react-i18next
  .init({
    resources,
    lng: savedLanguage, // Default language
    fallbackLng: 'uz', // Fallback if translation missing
    interpolation: {
      escapeValue: false // React already escapes by default
    }
  });

export default i18n;