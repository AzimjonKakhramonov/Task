# Структура проекта

Портал открытых данных (React + TypeScript + Vite), TSX-версия data.egov.uz.

## Корень проекта

```
project/
├── public/              # статика: иконки сфер (svg), логотипы, PDF, инструкции (instructions/)
├── src/                 # весь исходный код (см. ниже)
├── index.html           # HTML-шаблон
├── vite.config.js        # конфиг Vite (react-swc + tailwindcss)
├── tsconfig.json         # конфиг TypeScript
├── eslint.config.js       # конфиг ESLint
└── package.json          # зависимости и npm-скрипты (dev/build/lint/preview)
```

> Тестовая инфраструктура (Vitest, `*.test.tsx`, `src/test/`) была полностью удалена из проекта — не ссылаться на неё как на существующую.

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
| `HighRatings.tsx` | `/highratings` | датасеты с наивысшим рейтингом (`DatasetBrowser` с `orderType=3`) |
| `Rejected.tsx` | `/rejected` | отклонённые датасеты (`DatasetBrowser` со `statusId=5`) |
| `Downloads.tsx` | `/downloads` | каталог самых скачиваемых датасетов (`DatasetBrowser` с `orderType=2`) |
| `Newsletter.tsx` | `/newsletter` | подписка на рассылку (вакансии/новости) |
| `Monitoring.tsx` | `/monitoring` | мониторинг публикации данных по организациям |
| `Datasets.tsx` | `/datasets` | общий каталог датасетов с фильтрами |
| `AiData.tsx` | `/ai-data` | датасеты с флагом ИИ (`isAi`) |
| `WebData.tsx` | `/web-data` | датасеты с веб-сервисом (`hasAi`) |
| `RealTimeData.tsx` | `/real-time` | данные реального времени (тот же фильтр `hasAi`) |
| `DownloadedDatasets.tsx` | `/downloadeddatasets` | самые скачиваемые датасеты (виджет на главной, отдельный от `Downloads.tsx`) |
| `AralSeaRegion.tsx` | `/aral-sea` | данные по региону Приаралья: карта + вкладки регионов |
| `SphereDataSets.tsx` | `/spheredatasets/:sphereId` | датасеты одной сферы (категории) |
| `Data.tsx` | `/data/:structId` | карточка датасета: паспорт/таблица/структура/веб-сервис/версии |
| `Result.tsx` | `/result` | результаты глобального поиска |
| `NewsList.tsx` | `/news` | список новостей с поиском |
| `News.tsx` | `/news/:slug` | новость или событие календаря по slug |
| `EventsCalendar.tsx` | `/calendar` | календарь мероприятий |
| `OfferRequest.tsx` | `/requests` | форма заявки на публикацию нового набора данных (периодичность, сфера, тип организации) |
| `Requests.tsx` | `/offers` | заявки/предложения |
| `Survey.tsx` | `/survey` | опрос по порталу (лёгкость использования, найденность данных, интересы) |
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
- `Container.tsx`, `BodyContainer.tsx` — обёртки с фиксированной шириной (`max-w-80%`/`77%`, во всех разрешениях)
- `NarrowContainer.tsx` — доп. сужение контента внутри `Container` только на `lg:` и выше (`lg:max-w-75%`, для `Organization.tsx` — `65%` через проп `width`); используется на текстовых/формовых страницах (FAQ, глоссарий, инструкции, заявки и т.д.)
- `Breadcrumbs.tsx` — хлебные крошки (данные из `BreadCrumbsContext`)
- `Pagination.tsx` — постраничная навигация
- `Skeleton.tsx`, `AccordionList.tsx`, `AccordionListSkeleton.tsx` — плейсхолдеры загрузки и раскрывающийся список
- `AccessibilityControls.tsx` — переключатель размера шрифта / режима цвета
- `BackgroundAnimation.tsx` — анимированный фон на главной
- `ErrorBoundary.tsx` + `ErrorFallback.tsx` — перехват ошибок рендера (оборачивает `<Outlet />` в `App.tsx`)
- `StatusPage.tsx` — общий шаблон «иконка + заголовок + текст + ссылка на главную/повтор» (основа для 404, ошибок API, заглушки «в разработке»)
- `ApiErrorState.tsx` — состояние ошибки запроса поверх `StatusPage` (используется на Result/NewsList/OrgDataSets/SphereDataSets/EventsCalendar/Data/Statistics/Home)
- `UnderConstruction.tsx` — заглушка «страница в разработке» поверх `StatusPage` (готовый компонент, пока нигде не подключён)
- `Spinner.tsx` — спиннер загрузки; используется точечно на секции с данными, а не поверх всей страницы, чтобы поиск/фильтры/хлебные крошки оставались видимы во время загрузки
- `EmptyState.tsx` — состояние «ничего не найдено» (иконка + текст)
- `Reveal.tsx` — анимация появления секции при скролле (на основе `useScrollReveal`)
- `AnimatedNumber.tsx` — счётчик, который анимированно считает от 0 до значения (на основе `useCountUp`); используется для чисел статистики в поисковой строке на главной
- `SearchSuggestions.tsx` — общий выпадающий список подсказок поиска: история (`useRecentSearches`) + живые подсказки по датасетам (или свой `fetchMatches` — организации/заявки) + фолбэк «Популярные данные», когда истории ещё нет; клавиатурная навигация (стрелки/Enter/Escape); используется в поле поиска на 9 страницах

### ui/ — компоненты конкретной логики
- `DatasetBrowser.tsx` — переиспользуемый список датасетов с фильтрами (движок большинства страниц-каталогов: Datasets/AiData/WebData/RealTimeData/AralSea/Downloads/HighRatings/Rejected)
- `SearchInput.tsx` — поисковая строка на главной с фильтрами
- `DownloadPurposeModal.tsx` — модалка «цель скачивания» перед экспортом файла
- `DownloadFormatChips.tsx` — ряд чипов форматов (xml/csv/json/xls/rdf), переиспользуется везде, где можно скачать датасет
- `FeedbackModal.tsx` — модалка «Обратная связь» (статична, как на живом сайте — форма никуда не отправляется)
- `LanguageDropdown.tsx` — переключатель языка
- `NewsPreview.tsx` — блок новостей на главной
- `MonitoringReport.tsx` — отчёт на странице мониторинга
- `OffersTable.tsx`, `PopularOffersTable.tsx` — таблицы заявок
- `SphereStatsChart.tsx` — график по сферам
- `UzbekistanAralMap.tsx` — SVG-карта Узбекистана для страницы Приаралья

### ui/cards/ — карточки для главной и каталогов
- `DatasetCard.tsx` — карточка датасета (рейтинг, GEO/AI/WEB-бейджи, форматы скачивания, иконка «просмотрено»)
- `DatasetCardSkeleton.tsx` — заглушка-скелетон по форме `DatasetCard` на время загрузки списка (вместо спиннера на весь блок) — используется в `DatasetBrowser`/`Monitoring`/`SphereDataSets`/`OrgDataSets`
- `ActualDataCard.tsx`, `PopularDataCard.tsx` — блоки «актуальные»/«популярные данные» на главной (тоже с иконкой «просмотрено»); почти дублируют друг друга — сознательно оставлены раздельными файлами, а не объединены в один компонент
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
- `useScrollReveal.ts` — IntersectionObserver для анимации появления (`Reveal.tsx`)
- `useCountUp.ts` — анимированный счёт от 0 до значения с easing (`AnimatedNumber.tsx`); принимает `enabled` — при `false` сразу показывает финальное значение без анимации
- `useAnimateOnScroll.ts` — триггерит анимацию (счёт чисел) при появлении блока в зоне видимости, но только один раз за вкладку (sessionStorage) — используется исключительно для статистики в поисковой строке на главной, чтобы не переигрывать при каждом возврате на страницу. `StatBarList`/`SphereStatsChart` используют вместо этого обычный `useScrollReveal` (без sessionStorage), так что их анимация повторяется при каждом новом заходе — сознательно разное поведение по месту
- `useRecentSearches.ts` — история поиска в localStorage, для `SearchSuggestions`
- `useRecentlyViewed.ts` — множество ID просмотренных датасетов в localStorage, для иконки «просмотрено» на карточках датасета
- `useGlobalSearchShortcut.ts` — горячая клавиша `/` фокусирует ближайшее поле поиска на текущей странице; Ctrl+K не используется — в Chrome/Edge на Windows он зарезервирован под адресную строку и не перехватывается со страницы
- `useDatasetDidYouMean.ts` — подбор «возможно, вы имели в виду» + «похожие» датасеты по опечатке в запросе
- `useOrgDidYouMean.ts` — то же самое, но для организаций

## src/types/
- `data.ts` — типы данных API (датасеты, новости, организации и т.д.)
- `filters.ts` — типы фильтров поиска
- `i18next.d.ts` — типизация ключей переводов

## src/locales/{en,ru,uz,uzkr}/translation.json
Переводы интерфейса на 4 языка: английский, русский, узбекский (латиница), узбекский (кириллица).

## src/utils/
- `export.ts` — экспорт таблицы в CSV/JSON/XML (экранирование значений, имена тегов)
- `searchCandidates.ts` — `buildCandidateTerms(query)`: разбивает запрос на слова и их префиксы для параллельного поиска кандидатов (Result.tsx, `useDatasetDidYouMean`)
