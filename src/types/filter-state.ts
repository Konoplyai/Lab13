/**
 * Стан фільтрів каталогу. Ключі збігаються з атрибутами name полів
 * форми #filters-form: query, category, inStock, sort.
 */
import type { Category } from './product.js';

/** Ключі сортування - значення <option> у формі; тип SortKey виводиться з масиву. */
export const SORT_KEYS = [
  'title-asc', 'price-asc', 'price-desc', 'date-desc',
] as const;

/** 'title-asc' | 'price-asc' | 'price-desc' | 'date-desc' */
export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: Category | 'all';
  inStock: boolean;
  sort: SortKey;
}

/** Початковий стан - збігається з початковими значеннями полів у розмітці. */
export const DEFAULT_STATE: Readonly<FilterState> = Object.freeze({
  query: '',
  category: 'all',
  inStock: false,
  sort: 'title-asc',
});
