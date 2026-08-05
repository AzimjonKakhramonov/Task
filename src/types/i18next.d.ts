import "i18next";
// 1. Импортируем именно translation.json из русской папки
import translation from "../locales/ru/translation.json"; 

declare module "i18next" {
  interface CustomTypeOptions {
    // 2. Указываем, что стандартное пространство имен — это "translation"
    defaultNS: "translation";
    resources: {
      // 3. Теперь TS поймет, что все твои ключи (nav, auth, common) 
      // лежат внутри этого ресурса
      translation: typeof translation;
    };
  }
}
