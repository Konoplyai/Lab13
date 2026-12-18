/**
 * Функції-перевірки (type guards) для значень, що надходять ззовні: з
 * полів форми, атрибутів data-* і адресного рядка. Під час виконання
 * типів немає, тому рядок перевіряється за тими самими масивами as const,
 * з яких виведено типи моделі, - набір значень не повторюється вдруге.
 *
 * some з порівнянням ===, а не includes: includes масиву as const приймає
 * лише його літерали, а перевіряти потрібно довільний рядок.
 */
import { CATEGORIES, SEASONS } from './types/product.js';
import type { Category, Season } from './types/product.js';
import { SORT_KEYS } from './types/filter-state.js';
import type { SortKey } from './types/filter-state.js';
import { RATINGS } from './types/review.js';
import type { Rating } from './types/review.js';

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((category) => category === value);
}

/** Категорія у фільтрі каталогу: одна з категорій або 'all'. */
export function isCategoryFilter(value: string): value is Category | 'all' {
  return value === 'all' || isCategory(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}

export function isSeason(value: string): value is Season {
  return SEASONS.some((season) => season === value);
}

export function isRating(value: number): value is Rating {
  return RATINGS.some((rating) => rating === value);
}
