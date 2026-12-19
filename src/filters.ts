/**
 * Стан фільтрів каталогу. Ключі об'єкта стану збігаються з атрибутами
 * name полів форми #filters-form: query, category, inStock, sort.
 * Форма й адреса - межа програми: значення звідти - довільні рядки (їх
 * можна змінити в DevTools чи в адресному рядку), тому кожне перевіряється
 * функцією-перевіркою, а невідоме замінюється значенням з DEFAULT_STATE.
 */
import { formatCategory } from './format.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { readText } from './form-values.js';

const MAX_QUERY_LENGTH = 100;

/**
 * Стан з даних форми. Функція отримує FormData, а не форму: FormData є і
 * в Node.js, тож функцію можна перевірити поза браузером.
 */
export function readFilterState(data: FormData): FilterState {
  const category = readText(data, 'category');
  const sort = readText(data, 'sort');
  return {
    query: readText(data, 'query').slice(0, MAX_QUERY_LENGTH),
    category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    inStock: readText(data, 'inStock') === 'true',
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
  };
}

/** Стан з рядка запиту адреси; get() повертає string | null. */
export function parseFilterState(search: string): FilterState {
  const params = new URLSearchParams(search);
  const category = params.get('category') ?? DEFAULT_STATE.category;
  const sort = params.get('sort') ?? DEFAULT_STATE.sort;
  return {
    query: (params.get('query') ?? DEFAULT_STATE.query).slice(0, MAX_QUERY_LENGTH),
    category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    inStock: params.get('inStock') === 'true',
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
  };
}

/** Параметри адреси для режиму налагодження сервісу (readMockOptions). */
const DEBUG_PARAMS = ['delay', 'failureRate'] as const;

/** Адреса сторінки зі станом у параметрах; значення за замовчуванням не записуються. */
export function buildFilterUrl(state: FilterState, href: string): string {
  const url = new URL(href);
  const params = new URLSearchParams();
  if (state.query.trim() !== '') {
    params.set('query', state.query.trim());
  }
  if (state.category !== DEFAULT_STATE.category) {
    params.set('category', state.category);
  }
  if (state.inStock) {
    params.set('inStock', 'true');
  }
  if (state.sort !== DEFAULT_STATE.sort) {
    params.set('sort', state.sort);
  }
  // Параметри режиму налагодження (ЛР 13) не належать до стану фільтрів, але зберігаються
  for (const name of DEBUG_PARAMS) {
    const value = url.searchParams.get(name);
    if (value !== null) {
      params.set(name, value);
    }
  }
  url.search = params.toString();
  return url.href;
}

/** Поля форми фільтрів з точними типами. */
export interface FilterControls {
  query: HTMLInputElement;
  categories: RadioNodeList; // група перемикачів-чипів
  inStock: HTMLInputElement;
  sort: HTMLSelectElement;
}

/**
 * Поля форми за атрибутами name. namedItem повертає RadioNodeList | Element | null:
 * для групи перемикачів - список, для окремого поля - елемент; обидва
 * варіанти звужуються instanceof.
 */
export function getFilterControls(form: HTMLFormElement): FilterControls {
  const { elements } = form;
  const query = elements.namedItem('query');
  const categories = elements.namedItem('category');
  const inStock = elements.namedItem('inStock');
  const sort = elements.namedItem('sort');
  if (!(query instanceof HTMLInputElement) || !(categories instanceof RadioNodeList)
    || !(inStock instanceof HTMLInputElement) || !(sort instanceof HTMLSelectElement)) {
    throw new Error('Форма фільтрів не має потрібних полів');
  }
  return { query, categories, inStock, sort };
}

/** Значення полів форми за станом (під час завантаження сторінки з адреси). */
export function writeFilterState(controls: FilterControls, state: FilterState): void {
  controls.query.value = state.query;
  controls.categories.value = state.category;
  controls.inStock.checked = state.inStock;
  controls.sort.value = state.sort;
}

/** Текст порожнього стану з умовами, за якими нічого не знайдено. */
export function describeEmptyResult(state: FilterState): string {
  const conditions: string[] = [];
  if (state.query.trim() !== '') {
    conditions.push(`за запитом «${state.query.trim()}»`);
  }
  if (state.category !== 'all') {
    conditions.push(`у категорії «${formatCategory(state.category)}»`);
  }
  if (state.inStock) {
    conditions.push('серед товарів у наявності');
  }
  const text = `${conditions.join(' ')} нічого не знайдено.`.trim();
  return text.charAt(0).toLocaleUpperCase('uk-UA') + text.slice(1);
}
