# Структура проекта

Портал открытых данных (React + TypeScript + Vite), TSX-версия data.egov.uz.

## Корень проекта

```
project/
├── public/              # статика: иконки сфер (svg), логотипы, PDF
├── src/                 # весь исходный код (см. ниже)
├── index.html           # HTML-шаблон
├── vite.config.js        # конфиг Vite + Vitest (тесты)
├── tsconfig.json         # конфиг TypeScript
├── eslint.config.js       # конфиг ESLint
└── package.json          # зависимости и npm-скрипты (dev/build/lint/test)
```

## src/ — корневые файлы

| Файл | Назначение |
|---|---|
| `main.tsx` | точка входа: роутер (все маршруты), провайдеры (react-query, accessibility, breadcrumbs, helmet) |
| `App.tsx` | общий каркас страницы: Header + Infobuttons + ErrorBoundary(Outlet) + Footer |
| `i18n.ts` | инициализация i18next (4 языка) |
| `utils.ts` | `useLocalizedText` (выбор перевода по текущему языку), `triggerDownload` |
| `declarations.d.ts` | доп. TypeScript-декларации |

## src/pages/ — страницы (компонент → маршрут → что показывает)

| Файл | Маршрут | Что показывает |
|---|---|---|
| `Home.tsx` | `/` | главная: поиск, сферы, актуальные/популярные данные, новости, статистика скачиваний, заявки |
| `Organization.tsx` | `/organization` | список организаций-поставщиков данных |
| `OrgDataSets.tsx` | `/organization/:orgId` | датасеты одной организации |
| `Statistics.tsx` | `/statistics` | статистика портала |
| `Monitoring.tsx` | `/monitoring` | мониторинг публикации данных по организациям |
| `Datasets.tsx` | `/datasets` | общий каталог датасетов с фильтрами |
| `AiData.tsx` | `/ai-data` | датасеты с флагом ИИ (`isAi`) |
| `WebData.tsx` | `/web-data` | датасеты с веб-сервисом (`hasAi`) |
| `RealTimeData.tsx` | `/real-time` | данные реального времени (тот же фильтр `hasAi`) |
| `DownloadedDatasets.tsx` | `/downloadeddatasets` | самые скачиваемые датасеты |
| `AralSeaRegion.tsx` | `/aral-sea` | данные по региону Приаралья: карта + вкладки регионов |
| `SphereDataSets.tsx` | `/spheredatasets/:sphereId` | датасеты одной сферы (категории) |
| `Data.tsx` | `/data/:structId` | карточка датасета: паспорт/таблица/структура/веб-сервис/версии |
| `Result.tsx` | `/result` | результаты глобального поиска |
| `NewsList.tsx` | `/news` | список новостей с поиском |
| `News.tsx` | `/news/:slug` | новость или событие календаря по slug |
| `EventsCalendar.tsx` | `/calendar` | календарь мероприятий |
| `Requests.tsx` | `/offers` | заявки/предложения |
| `Glossary.tsx` | `/glossary` | глоссарий терминов открытых данных |
| `LegislativeActs.tsx` | `/legislativeacts` | законодательные акты |
| `Faq.tsx` | `/faq` | часто задаваемые вопросы |
| `Instructions.tsx` | `/instractions` | инструкции по работе с порталом |
| `TermsOfUse.tsx` | `/termsofuse` | условия использования |
| `AboutOpenData.tsx` | `/about-open-data` | «Об открытых данных» |
| `AboutPortal.tsx` | `/about` | «О портале» |
| `NotFound.tsx` | `*` (любой неизвестный путь) | страница 404 |

## src/components/

### layouts/ — каркас сайта
- `Header.tsx`, `Navbar.tsx` — шапка и верхняя навигация (+ мобильное меню)
- `Footer.tsx` — подвал: контакты, соцсети, лицензии, карта сайта
- `Infobuttons.tsx` — плавающие круглые кнопки по краям экрана (глоссарий, законы, FAQ и т.д.)

### shared/ — переиспользуемые UI-примитивы
- `Container.tsx`, `BodyContainer.tsx` — обёртки с фиксированной шириной
- `Breadcrumbs.tsx` — хлебные крошки (данные из `BreadCrumbsContext`)
- `Pagination.tsx` — постраничная навигация
- `Skeleton.tsx`, `AccordionList(Skeleton).tsx` — плейсхолдеры загрузки и раскрывающийся список
- `AccessibilityControls.tsx` — переключатель размера шрифта / режима цвета
- `BackgroundAnimation.tsx` — анимированный фон на главной
- `ErrorBoundary.tsx` + `ErrorFallback.tsx` — перехват ошибок рендера (оборачивает `<Outlet />` в `App.tsx`)
- `*.test.tsx` — тесты (Vitest)

### ui/ — компоненты конкретной логики
- `DatasetBrowser.tsx` — переиспользуемый список датасетов с фильтрами (движок большинства страниц-каталогов: Datasets/AiData/WebData/RealTimeData/AralSea)
- `SearchInput.tsx` — поисковая строка на главной с фильтрами
- `DownloadPurposeModal.tsx` — модалка «цель скачивания» перед экспортом файла
- `LanguageDropdown.tsx` — переключатель языка
- `NewsPreview.tsx` — блок новостей на главной
- `MonitoringReport.tsx` — отчёт на странице мониторинга
- `OffersTable.tsx`, `PopularOffersTable.tsx` — таблицы заявок
- `SphereStatsChart.tsx` — график по сферам
- `UzbekistanAralMap.tsx` — SVG-карта Узбекистана для страницы Приаралья

### ui/cards/ — карточки для главной и каталогов
- `DatasetCard.tsx` — карточка датасета (рейтинг, GEO/AI/WEB-бейджи, форматы скачивания)
- `ActualDataCard.tsx`, `PopularDataCard.tsx` — блоки «актуальные»/«популярные данные» на главной
- `SphereCard.tsx` — плитки сфер на главной
- `StatBarList.tsx` — список с полосками (скачивания / заявки по сферам)

### DataTSXcomps/ — 5 вкладок карточки датасета (`Data.tsx`)
- `PassportView.tsx` — паспорт: описание, рейтинг, комментарии (POST-запросы уже работают)
- `TableView.tsx` — таблица данных
- `StructureView.tsx` — структура полей таблицы
- `WebServiceView.tsx` — вкладка веб-сервиса (доступ через API)
- `VersionsView.tsx` — версии / история изменений данных

## src/api/
- `client.ts` — настроенный axios-инстанс (базовый URL data.egov.uz)
- `dataApi.ts` — все функции запросов: датасеты, новости, организации, сферы, рейтинги/комментарии, скачивание и т.д.

## src/context/
- `AccesebilityContext.tsx` — режим цвета и размер шрифта (сохраняются в localStorage)
- `BreadCrumbsContext.tsx` — текущие хлебные крошки

## src/hooks/
- `useBreadcrumbs.ts` — задать хлебные крошки со страницы
- `useDocumentTitle.ts` — задать title вкладки браузера

## src/types/
- `data.ts` — типы данных API (датасеты, новости, организации и т.д.)
- `filters.ts` — типы фильтров поиска
- `i18next.d.ts` — типизация ключей переводов

## src/locales/{en,ru,uz,uzkr}/translation.json
Переводы интерфейса на 4 языка: английский, русский, узбекский (латиница), узбекский (кириллица).

## src/utils/
- `export.ts` — экспорт таблицы в CSV/JSON/XML (экранирование значений, имена тегов)
- `export.test.ts` — тесты для `export.ts`

## src/test/
- `setup.ts` — настройка Vitest: jest-dom матчеры, инициализация i18n, очистка DOM после каждого теста
