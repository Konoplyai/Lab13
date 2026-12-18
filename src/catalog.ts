/**
 * Рендер каталогу: картки з масиву або порожній стан.
 */
import { createCard } from './card.js';
import type { Product } from './types/product.js';

const EMPTY_MESSAGE = 'Нічого не знайдено. Змініть запит або оберіть іншу категорію.';

export interface CatalogOptions {
  favorites?: ReadonlySet<number>; // id товарів у вибраному
  query?: string;
  emptyMessage?: string;
  resetFormId?: string | null; // форма, яку скидає кнопка порожнього стану
}

/**
 * Порожній стан. Без класу catalog__item, щоб на нього не поширювалась
 * підсітка картки; у сітці займає всю ширину (grid-column: 1 / -1, ЛР 7).
 * Якщо передано resetFormId, додається кнопка скидання цієї форми
 * (type="reset" з атрибутом form працює й поза самою формою).
 */
export function createEmptyState(message: string = EMPTY_MESSAGE, resetFormId: string | null = null): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'catalog__empty';
  const text = document.createElement('p');
  text.className = 'catalog__empty-text';
  text.textContent = message;
  item.append(text);
  if (resetFormId !== null) {
    const reset = document.createElement('button');
    reset.type = 'reset';
    reset.className = 'button button--secondary';
    reset.setAttribute('form', resetFormId);
    reset.textContent = 'Скинути фільтри';
    item.append(reset);
  }
  return item;
}

/**
 * Замінює вміст списку одним викликом replaceChildren і повертає
 * кількість відрендерених карток (0 - показано порожній стан).
 */
export function renderCatalog(
  items: readonly Product[],
  list: HTMLUListElement,
  template: HTMLTemplateElement,
  baseHref: string,
  options: CatalogOptions = {},
): number {
  const { favorites = new Set<number>(), query = '', emptyMessage = EMPTY_MESSAGE, resetFormId = null } = options;
  if (items.length === 0) {
    list.replaceChildren(createEmptyState(emptyMessage, resetFormId));
    return 0;
  }
  list.replaceChildren(...items.map((item) => createCard(item, template, baseHref, {
    favorite: favorites.has(item.id),
    query,
  })));
  return items.length;
}
