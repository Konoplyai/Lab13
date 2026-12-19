/**
 * Обробка колекції товарів: пошук, фільтри, сортування, статистика.
 * Усі функції чисті: отримують масив і параметри, повертають новий
 * масив або значення, не звертаються до DOM, не змінюють аргументів
 * і не читають глобального стану. Параметри-масиви мають тип readonly
 * Product[]: компілятор сам стежить, що функції не змінюють вхідних даних.
 */
import type { Category, Product } from './types/product.js';
import type { FilterState, SortKey } from './types/filter-state.js';

const LOCALE = 'uk-UA';

/** Функція порівняння для toSorted: від'ємне - a раніше, додатне - пізніше. */
export type Comparator<T> = (a: T, b: T) => number;

/** Результат пошуку товару за id з адресного рядка. */
export type LookupResult =
  | { status: 'found'; item: Product }
  | { status: 'not-found'; id: string | null };

/** Статистика вибірки; для порожньої вибірки середнє, мінімум і максимум - null. */
export interface CatalogStats {
  count: number;
  average: number | null;
  min: number | null;
  max: number | null;
  inStock: number;
}

/* ---------- Пошук і фільтри ---------- */

/** Рядок для порівняння: без пробілів по краях і в нижньому регістрі за правилами мови. */
export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase(LOCALE);
}

/** Чи містить назва, короткий або повний опис уже нормалізований запит. */
function containsNeedle(item: Product, needle: string): boolean {
  return [item.title, item.summary, item.description]
    .some((field) => normalize(field).includes(needle));
}

/** Чи підходить товар під запит. Порожній запит - без обмежень. */
export function matchesQuery(item: Product, query: string): boolean {
  const needle = normalize(query);
  return needle === '' || containsNeedle(item, needle);
}

/** Товари, що відповідають пошуковому запиту (запит нормалізується один раз). */
export function filterByQuery(items: readonly Product[], query: string): Product[] {
  const needle = normalize(query);
  if (needle === '') {
    return [...items];
  }
  return items.filter((item) => containsNeedle(item, needle));
}

/** Товари обраної категорії; 'all' - усі категорії. */
export function filterByCategory(items: readonly Product[], category: Category | 'all'): Product[] {
  if (category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

/** Лише товари в наявності, якщо onlyInStock; інакше всі. */
export function filterByAvailability(items: readonly Product[], onlyInStock: boolean): Product[] {
  return onlyInStock ? items.filter((item) => item.inStock) : [...items];
}

/* ---------- Сортування ---------- */

// Колатор створюється один раз: функція порівняння викликається під час
// сортування багато разів, а створення колатора відносно дороге
const collator = new Intl.Collator(LOCALE);

/** За назвою за правилами української абетки (Г, Ґ, Д; Е, Є, Ж; І, Ї). */
export function compareByTitle(a: Product, b: Product): number {
  return collator.compare(a.title, b.title);
}

/** За ціною за зростанням. */
export function compareByPriceAsc(a: Product, b: Product): number {
  return a.price - b.price;
}

/** Спочатку нові: дати РРРР-ММ-ДД порівнюються як рядки, аргументи переставлено. */
export function compareByDateDesc(a: Product, b: Product): number {
  return b.addedAt.localeCompare(a.addedAt);
}

// satisfies перевіряє, що функція є для кожного ключа SortKey і жодного
// зайвого, але зберігає точний тип об'єкта
const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': (a, b) => compareByPriceAsc(b, a),
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<Product>>;

/**
 * Функція порівняння за ключем. Запасного варіанта немає: ключ має тип
 * SortKey, і невідомий рядок сюди не потрапить. Перевірка значення з
 * форми чи адреси - на межі програми (parseFilterState, ЛР 12).
 */
export function getComparator(sortKey: SortKey): Comparator<Product> {
  return COMPARATORS[sortKey];
}

/**
 * Відібрані й упорядковані товари за станом фільтрів. Спершу відкидаємо
 * зайве, потім сортуємо менший масив; toSorted не змінює вихідний масив.
 */
export function applyFilters(items: readonly Product[], state: FilterState): Product[] {
  const found = filterByQuery(items, state.query);
  const inCategory = filterByCategory(found, state.category);
  const available = filterByAvailability(inCategory, state.inStock);
  return available.toSorted(getComparator(state.sort));
}

/* ---------- Статистика ---------- */

/**
 * Статистика за один прохід reduce. Для порожнього масиву середнє,
 * мінімум і максимум - null (а не NaN чи нескінченності).
 */
export function calculateStats(items: readonly Product[]): CatalogStats {
  const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, inStock: 0 };
  const acc = items.reduce((result, item) => ({
    count: result.count + 1,
    total: result.total + item.price,
    min: Math.min(result.min, item.price),
    max: Math.max(result.max, item.price),
    inStock: result.inStock + (item.inStock ? 1 : 0),
  }), initial);
  return {
    count: acc.count,
    average: acc.count === 0 ? null : acc.total / acc.count,
    min: acc.count === 0 ? null : acc.min,
    max: acc.count === 0 ? null : acc.max,
    inStock: acc.inStock,
  };
}

/** Нулі для всіх категорій: компілятор перевіряє, що жодної не пропущено. */
function createEmptyCounts(): Record<Category, number> {
  return { seeds: 0, seedlings: 0, soil: 0, tools: 0, watering: 0, greenhouse: 0 };
}

/** Кількість товарів у кожній категорії; категорія без товарів - 0. */
export function countByCategory(items: readonly Product[]): Record<Category, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

/* ---------- Пошук за ідентифікатором ---------- */

/** Узагальнений пошук: працює для будь-якого масиву об'єктів із числовим id. */
export function findById<T extends { readonly id: number }>(
  items: readonly T[],
  id: number,
): T | undefined {
  return items.find((item) => item.id === id);
}

/** Параметр адреси - дані від користувача: лише додатне ціле без зайвих символів. */
export function parseId(rawId: string): number | null {
  return /^[1-9][0-9]{0,5}$/.test(rawId) ? Number(rawId) : null;
}

/**
 * Товар за параметром id адресного рядка, який може бути відсутнім (null)
 * або не відповідати жодному товару. Результат - розрізнюване об'єднання:
 * до item можна звернутися лише після перевірки status === 'found'.
 */
export function lookupItem(items: readonly Product[], rawId: string | null): LookupResult {
  const id = rawId === null ? null : parseId(rawId);
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id: rawId }
    : { status: 'found', item };
}
