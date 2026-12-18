/**
 * Панель статистики відібраних товарів: список визначень <dl>, який
 * перебудовується після кожної зміни стану. Обчислення - у collection.ts,
 * тут лише відображення; замість null показується прочерк.
 */
import { formatCategory, formatPrice } from './format.js';
import { CATEGORIES } from './types/product.js';
import type { Category } from './types/product.js';
import type { CatalogStats } from './collection.js';

const DASH = '—';

function createRow(name: string, value: string | Node): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'stats__item';
  const term = document.createElement('dt');
  term.textContent = name;
  const definition = document.createElement('dd');
  definition.append(value);
  row.append(term, definition);
  return row;
}

function priceOrDash(value: number | null): string {
  return value === null ? DASH : formatPrice(value);
}

/**
 * Перелік категорій з кількістю товарів (лише ті, де є товари). Обхід за
 * масивом CATEGORIES, а не Object.entries: ключі мають тип Category, а не
 * string, і порядок збігається з порядком чипів.
 */
function createCategoryList(byCategory: Readonly<Record<Category, number>>): HTMLUListElement | string {
  const present = CATEGORIES.filter((code) => byCategory[code] > 0);
  if (present.length === 0) {
    return DASH;
  }
  const list = document.createElement('ul');
  list.className = 'stats__categories';
  list.append(...present.map((code) => {
    const item = document.createElement('li');
    item.textContent = `${formatCategory(code)}: ${byCategory[code]}`;
    return item;
  }));
  return list;
}

/** Перебудовує <dl> статистики за об'єктом calculateStats і countByCategory. */
export function renderStats(
  list: HTMLDListElement,
  stats: CatalogStats,
  byCategory: Readonly<Record<Category, number>>,
): void {
  const byCategoryRow = createRow('За категоріями', createCategoryList(byCategory));
  byCategoryRow.classList.add('stats__item--wide');
  list.replaceChildren(
    createRow('Товарів у вибірці', String(stats.count)),
    createRow('Середня ціна', priceOrDash(stats.average)),
    createRow('Найнижча ціна', priceOrDash(stats.min)),
    createRow('Найвища ціна', priceOrDash(stats.max)),
    createRow('У наявності', stats.count === 0 ? DASH : `${stats.inStock} з ${stats.count}`),
    byCategoryRow,
  );
}
