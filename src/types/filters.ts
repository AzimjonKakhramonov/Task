// 1. Наш любимый Union Type (рельсы)
export type FilterKey = "id" | "name" | "org" | "keyword";

// 2. Интерфейс для состояния чекбоксов
export type FilterOptions = {
  [K in FilterKey]: boolean
}

export interface FilterConfig {
  key: FilterKey;
  label: string;
}

// 3. Начальное состояние (чтобы не переписывать его везде)
export const initialFilterOptions: FilterOptions = {
  id: false,  
  name: false,
  org: false,
  keyword: false,
};
