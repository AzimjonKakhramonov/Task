// src/types/data.ts

/**
 * Локализованное поле (то, что приходит в dataName, orgName и т.д.)
 */
export interface LocalizedField {
  rusText?: string;
  uzbText?: string;
  engText?: string;
  uzbKrText?: string;
}

/**
 * Одна карточка/запись датасета (то, что приходит в массивах от /gettable)
 */
export interface CardItem {
  structId: string;
  dataName?: LocalizedField;
  orgName?: LocalizedField;
  sphereName?: LocalizedField;
  name?: string;
  fullCount?: number;
  userOrgId?: number;
  sphereId?: string;
  lateDay?: number;
  isAi?: boolean;
  isGraph?: boolean;
  isAral?: boolean;
  hasAi?: boolean;
  geoType?: string[];
  rating?: number;
  updateDate?: string;
  lastUpdate?: string;
}

/**
 * Одна сфера (из getSphereList)
 */
export interface Sphere {
  guidId?: string | null;
  image?: string | null;
  title?: LocalizedField | null;
  structCount?: number;
  structDownloadCount?: number;
}

/**
 * Детали одной сферы (из GetSphereId) — заголовок + описание ("Qisqa ma'lumotlar")
 */
export interface SphereInfo {
  title: LocalizedField;
  description: LocalizedField;
}

/**
 * Статистика (из getStructStatistics)
 */
export interface Stats {
  structId?: string | null;
  tableName?: string | null;
  tableCount?: number;
  downloadCount?: number;
  orgCount?: number;
  webServiceCount?: number;
  externalApiCount?: number;
}



// Сырые данные новостей (как приходят с API — плоские)
export interface RawNewsItem {
  slug: string;
  uzbTitle?: string;
  rusTitle?: string;
  uzbKrTitle?: string;
  engTitle?: string;
  uzbShortText?: string;
  rusShortText?: string;
  uzbKrShortText?: string;
  engShortText?: string;
  uzbFullText?: string;      // ← новое
  rusFullText?: string;      // ← новое
  uzbKrFullText?: string;    // ← новое
  engFullText?: string;      // ← новое
  picture?: string;
  gallery?: string[] | null;
  isHackaton?: boolean;
  isForum?: boolean;
  isContest?: boolean;
  startDate?: string;
  endDate?: string;
  createDate?: string;
}

// Нормализованные новости (с LocalizedField — для getLocalizedText)
export interface NewsItem {
  slug: string;
  title: LocalizedField;
  shortText: LocalizedField;
  fullText: LocalizedField;  // ← новое поле
  picture?: string;
  createDate?: string;
  startDate?: string;
  endDate?: string;
  isHackaton?: boolean;
  isForum?: boolean;
  isContest?: boolean;
}
// Одна колонка (из tableFields)
export interface TableField {
  name: string;              // ключ колонки "Hujjatturi"
  text: LocalizedField;      // название на 4 языках
  dataType: number;
  isVisible: boolean;        // показывать или нет
  isUnique: boolean;
  isSearch: boolean;
}

// Значение одной ячейки (внутри tableColumn)
export interface TableCell {
  text: LocalizedField | null;   // переводимое значение (или null)
  number: number;
  data: string | null;            // простое значение (или null)
  default: string | number;                // запасное значение
}

// Одна строка (из data)
export interface TableRow {
  id: string;
  dateTime: string;
  tableStructId: string;
  tableColumn: Record<string, TableCell>;   // ключ→ячейка
}

// Весь ответ
export interface MainDataResponse {
  tableFields: TableField[];
  count: number;
  data: TableRow[];
}

// Одна версия набора данных (из /Main/GetVersions)
export interface VersionEntry {
  id: string;
  tableId: string;
  dataName: LocalizedField;
  orgName: LocalizedField;
  userId: number;
  userFullname: string;
  typeId: number;
  dateTime: string;
  updateDataList: TableRow[];
  listCount: number;
}

export interface VersionsResponse {
  count: number;
  data: VersionEntry[];
}

export interface StructInfo {
  structId: string;
  name: string;                    // код "1-007-0001"
  text: LocalizedField;            // название
  description: LocalizedField | null
  orgName: LocalizedField;         // организация
  orgId: number;
  fullname: string;                // ответственный
  sphereId: string;                // ← ДОБАВЛЕНО: id сферы (нужен для крошек!)
  sphereName: LocalizedField;      // сфера
  telephone: string;               // телефон
  ogrEmail: string;                // ← ИСПРАВЛЕНО: было orgEmail; в API реально "ogrEmail" (sic)
  linkWeb: string | null;
  rating: number;                  // рейтинг
  ratingCount: number;             // всего голосов
  fiveCount: number;               // 5 звёзд
  fourCount: number;               // 4 звезды
  threeCount: number;
  secondCount: number;
  firstCount: number;
  geoType: string[] | null;        // ← ДОБАВЛЕНО (в этом ответе null)
  isAi: boolean;
  isGraph: boolean;                // ← ДОБАВЛЕНО
  hasAi: boolean;
  aiApi: string | null;            // ← ДОБАВЛЕНО
  aiDescription: string | null;    // ← ДОБАВЛЕНО
  aiResult: string | null;         // ← ДОБАВЛЕНО
  aiToken: string | null;          // ← ДОБАВЛЕНО
  metaTags: string;                // ключевые слова
  tableFields: TableField[];       // ← ДОБАВЛЕНО (в этом ответе [])
  keyWords: string[];              // ← ДОБАВЛЕНО (в этом ответе [])
  createDate: string;
  updateDate: string;
}

export interface SphereResponse {
  count: number;
  data: CardItem[];
}

export interface OrgType {
  text: LocalizedField;
  orgType: number;          // 1–6, the param for GetOrg
  dataCount: number;        // "613 Наборов данных"
}

export interface Organization {
  text: LocalizedField;
  organizationId: number;   // → route param for page 2
  orgType: number;
  dataCount: number;        // "Всего наборов"
  dataUpdateCount: number;  // "Заполнено"
}

export interface Comment {
  description: string;
  fullname: string;      // sic — lowercase in the response
  createDate: string;
}

export interface CommentsResponse {
  count: number;
  data: Comment[];
}

export interface DownloadedStruct {
  structId: string;
  tableName: LocalizedField;
  tableCount: number;
  downloadCount: number;
  orgCount: number;
  webServiceCount: number;
  externalApiCount: number;
}

export interface SphereApplication {
  sphereName: LocalizedField;
  dataCount: number;
}

export interface Offer {
  id: string;
  name: string;
  text: LocalizedField;
  orgName: LocalizedField;
  sphereId: string | null;
  sphereName: LocalizedField | null;
  counter: number;
  dayCount: number;
  statusId: number;
  structId: string | null;
  createDate: string;
}

export interface OffersResponse {
  count: number;
  data: Offer[];
}

export interface OrgListItem {
  id: string;
  orgName: LocalizedField;
  userOrgId: number;
}

export interface OrgMonitoringRow {
  text: LocalizedField;
  organizationId: number;
  orgType: number;
  dataCount: number;
  dataNewCount: number;
  dataNew6247Count: number;
  dataUpdateCount: number;
  dataUpdate6247Count: number;
  dataRejectCount: number;
  dataReject6247Count: number;
  dataOldCount: number;
  dataOld6247Count: number;
}

export interface OrgMonitoringGroup {
  text: LocalizedField;
  orgType: number;
  dataCount: number;
  listOrg: OrgMonitoringRow[];
}

export interface Suggestion {
  id: string;
  name: string;
  text: LocalizedField;
  fullName: string;
  counter: number;
}

export interface SuggestionsResponse {
  count: number;
  data: Suggestion[];
}

// Причина скачивания набора данных (из Ref/GetCategory)
export interface DownloadCategory {
  id: string;
  categoryName: LocalizedField;
  typeId: number;
  isActive: boolean;
  createDate: string;
}

// Ответ на опрос пользователей (в Request/PostPoll)
export interface PollRequest {
  isEasy: boolean;
  isFound: boolean;
  interests: string[];
  username: string | null;
}

export interface PollResult {
  isSuccess: boolean;
}

// Запрос на публикацию нового набора данных (Offer/Post) — periodType: 2=ежемесячно, 3=ежеквартально, 4=ежегодно.
// Для ежегодного period содержит одну запись, где year — это выбранная периодичность в годах (1-5), а не календарный год.
export interface OfferPeriodEntry {
  day: number;
  month: number;
  year: number;
}

export interface OfferRequest {
  name: string;
  description: string;
  email: string;
  fullName: string;
  orgId: string;
  orgName: LocalizedField;
  orgType: number;
  sphereId: string;
  sphereName: LocalizedField;
  period: OfferPeriodEntry[];
  periodType: number;
  userOrgId: number;
}

export interface OfferResult {
  isSuccess: boolean;
}

// Законодательный акт (из Ref/GetLaw) — ссылка на внешний документ (lex.uz)
export interface LawItem {
  id: string;
  title: LocalizedField;
  links: string;
  isActive: boolean;
  createDate: string;
}

// Сырой термин глоссария (из Ref/GetInstruction?typeid=3)
export interface RawGlossaryItem {
  id: string;
  uzbTitle: string;
  rusTitle: string;
  uzbKrTitle: string;
  engTitle: string;
  uzbFullText: string;
  rusFullText: string;
  uzbKrFullText: string;
  engFullText: string;
  typeId: number;
  isActive: boolean;
  createDate: string;
}

// Нормализованный термин глоссария (с LocalizedField — для getLocalizedText)
export interface GlossaryItem {
  id: string;
  title: LocalizedField;
  fullText: LocalizedField;
}



