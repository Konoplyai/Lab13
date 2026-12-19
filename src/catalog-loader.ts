/**
 * Завантаження каталогу з сервісу. Пошук виконує сервіс (searchProducts),
 * а категорія, наявність і сортування застосовуються до отриманого списку
 * чистими функціями з collection.ts. Модуль не знає, звідки сервіс бере
 * дані: імітація (ЛР 13) чи REST API (ЛР 14).
 */
import { renderCatalog, createEmptyState } from './catalog.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { describeEmptyResult } from './filters.js';
import { formatFoundCount } from './format.js';
import { renderStats } from './stats.js';
import { isAbortError } from './errors.js';
import type { ProductService } from './product-service.js';
import type { FilterState } from './types/filter-state.js';
import type { Product } from './types/product.js';

export const LOADING_TEXT = 'Завантаження…';
export const FAILURE_TEXT = 'Не вдалося завантажити каталог: сервіс тимчасово недоступний. Спробуйте оновити сторінку пізніше.';

/** Елементи сторінки, з якими працює завантаження каталогу. */
export interface CatalogView {
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  status: HTMLElement; // role="status": «Завантаження…» або «Знайдено N товарів»
  statsList: HTMLDListElement;
  baseHref: string;
}

export interface CatalogRenderOptions {
  favorites: ReadonlySet<number>;
  resetFormId: string;
}

/** Стан завантаження: текст у role="status" і aria-busy на списку. */
export function showLoading(view: CatalogView): void {
  view.status.textContent = LOADING_TEXT;
  view.list.setAttribute('aria-busy', 'true');
}

/**
 * Показує отриманий від сервісу список. Пошук уже виконав сервіс, тому
 * query тут не фільтрує повторно, а лише виділяє збіг у назвах карток.
 */
export function showItems(
  view: CatalogView,
  state: FilterState,
  items: readonly Product[],
  options: CatalogRenderOptions,
): void {
  const visible = applyFilters(items, { ...state, query: '' });
  renderCatalog(visible, view.list, view.template, view.baseHref, {
    favorites: options.favorites,
    query: state.query,
    emptyMessage: describeEmptyResult(state),
    resetFormId: options.resetFormId,
  });
  renderStats(view.statsList, calculateStats(visible), countByCategory(visible));
  view.status.textContent = formatFoundCount(visible.length);
  view.list.removeAttribute('aria-busy');
}

/** Зрозуміле повідомлення замість порожнього каталогу; подробиці - у консолі. */
export function showError(view: CatalogView, message: string = FAILURE_TEXT): void {
  view.list.replaceChildren(createEmptyState(message));
  renderStats(view.statsList, calculateStats([]), countByCategory([]));
  view.status.textContent = 'Каталог не завантажено';
  view.list.removeAttribute('aria-busy');
}

/**
 * Завантажує й показує каталог за станом фільтрів. Повертає отриманий
 * список (щоб точка входу могла застосувати категорію й сортування без
 * нового запиту) або null, якщо завантаження не вдалося чи скасоване.
 * Усі помилки обробляються тут: проміс ніколи не відхиляється.
 */
export async function loadCatalog(
  service: ProductService,
  view: CatalogView,
  state: FilterState,
  options: CatalogRenderOptions,
  signal?: AbortSignal,
): Promise<readonly Product[] | null> {
  showLoading(view);
  try {
    const items = await service.searchProducts(state.query, signal);
    showItems(view, state, items, options);
    return items;
  } catch (error) {
    if (isAbortError(error) && signal?.aborted === true) {
      return null; // скасовано: нові дані вже завантажуються
    }
    showError(view);
    console.error(error);
    return null;
  }
}
