/**
 * Чисті функції форматування: отримують значення через параметри
 * й повертають рядок. Не звертаються до DOM і не змінюють аргументів.
 */
import type { Category, Season } from './types/product.js';

const LOCALE = 'uk-UA';

const priceFormat = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'UAH',
  currencyDisplay: 'narrowSymbol', // «35 ₴», а не «35,00 грн»
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const numberFormat = new Intl.NumberFormat(LOCALE);

// timeZone: 'UTC' - рядок '2026-02-10' розбирається як північ UTC,
// тож і форматуємо в UTC, інакше в поясі із зсувом назад вийшло б 9 лютого
const dateFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long', timeZone: 'UTC' });

const pluralRules = new Intl.PluralRules(LOCALE);

/** Форми слова для чотирьох категорій, які використовує українська мова. */
export interface PluralForms {
  one: string; // 1, 21, 101
  few: string; // 2-4, 22-24
  many: string; // 0, 5-20, 25-30
  other: string; // дробові: 1,5
}

/** Сезони посадки або використання товару (поле seasons, ЛР 10). */
export const SEASON_LABELS: Readonly<Record<Season, string>> = {
  spring: 'Весна',
  summer: 'Літо',
  autumn: 'Осінь',
  winter: 'Зима',
};

/** Форми слова «символ» для повідомлень про довжину. */
export const CHAR_FORMS: PluralForms = { one: 'символ', few: 'символи', many: 'символів', other: 'символу' };

/** Форми слова «товар» для лічильника вибраного. */
export const PRODUCT_FORMS: PluralForms = { one: 'товар', few: 'товари', many: 'товарів', other: 'товару' };

/** 35 → «35 ₴», 35.5 → «35,5 ₴» */
export function formatPrice(value: number): string {
  return priceFormat.format(value);
}

/** 2500 → «2 500 шт.» */
export function formatQuantity(count: number): string {
  return `${numberFormat.format(count)} шт.`;
}

/** '2026-02-10' → «10 лютого 2026 р.» */
export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

/**
 * Форма слова для числа: pluralize(21, PRODUCT_FORMS) → «товар».
 * select повертає будь-яку з шести категорій Unicode (LDMLPluralRule),
 * тож zero і two, яких в українській немає, явно йдуть у other.
 */
export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
    case 'few':
    case 'many':
      return forms[rule];
    default:
      return forms.other;
  }
}

/** Текст лічильника: 1 → «У вибраному 1 товар», 5 → «У вибраному 5 товарів». */
export function formatFavoritesCount(count: number): string {
  return `У вибраному ${count} ${pluralize(count, PRODUCT_FORMS)}`;
}

/** Повідомлення про результат: 1 → «Знайдено 1 товар», 0 → «Знайдено 0 товарів». */
export function formatFoundCount(count: number): string {
  return `Знайдено ${count} ${pluralize(count, PRODUCT_FORMS)}`;
}

/**
 * Код категорії → підпис для людини. Вичерпна перевірка: якщо до CATEGORIES
 * додати значення, гілка default отримає його замість never, і компілятор
 * назве пропущену категорію. Під час виконання JavaScript-модулі ще можуть
 * передати невідомий рядок - тоді він повертається як є.
 */
export function formatCategory(code: Category): string {
  switch (code) {
    case 'seeds':
      return 'Насіння';
    case 'seedlings':
      return 'Саджанці та цибулини';
    case 'soil':
      return 'Ґрунти та добрива';
    case 'tools':
      return 'Інструменти';
    case 'watering':
      return 'Полив';
    case 'greenhouse':
      return 'Теплиці та укриття';
    default: {
      const unreachable: never = code;
      return String(unreachable);
    }
  }
}

/** Позначка наявності для картки й сторінки деталей. */
export function formatAvailability(inStock: boolean): string {
  return inStock ? 'Є в наявності' : 'Немає в наявності';
}

/**
 * Адреса сторінки деталей: buildDetailsUrl(2, 'https://…/Lab11/index.html')
 * → 'https://…/Lab11/details.html?id=2'. Значення кодує searchParams.
 */
export function buildDetailsUrl(id: number, baseHref: string): string {
  const url = new URL('details.html', baseHref);
  url.searchParams.set('id', String(id));
  return url.href;
}

/** Адреса зображення потрібної ширини: ('pruner', 400) → 'images/products/pruner-400.jpg'. */
export function buildImagePath(name: string, width: number): string {
  return `./images/products/${name}-${width}.jpg`;
}
