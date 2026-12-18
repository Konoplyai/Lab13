/**
 * Розбір JSON-відповідей сервісу на межі програми. Результат JSON.parse
 * має тип unknown і проходить функції-перевірки типу: у програму
 * потрапляють лише значення правильної форми. У ЛР 13 текст JSON створює
 * імітація сервера, у ЛР 14 він надходитиме з мережі - функції розбору
 * залишаться тими самими.
 */
import { isCategory, isRating, isSeason } from './guards.js';
import type { Product, ProductPackage, ProductSpec, Season } from './types/product.js';
import type { ProductReview } from './types/review.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Масив, усі елементи якого проходять перевірку isItem. */
function isArrayOf<T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] {
  if (!Array.isArray(value)) {
    return false;
  }
  const items: readonly unknown[] = value;
  return items.every(isItem);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isNullable<T>(value: unknown, isValue: (item: unknown) => item is T): value is T | null {
  return value === null || isValue(value);
}

function isSeasonValue(value: unknown): value is Season {
  return typeof value === 'string' && isSeason(value);
}

function isProductSpec(value: unknown): value is ProductSpec {
  return isRecord(value) && isString(value.name) && isString(value.value);
}

function isProductPackage(value: unknown): value is ProductPackage {
  return isRecord(value) && isString(value.label) && isString(value.contents) && isNumber(value.price);
}

/** Перевіряє всі поля моделі «Товар», зокрема вкладені масиви specs і packages. */
export function isProduct(value: unknown): value is Product {
  return isRecord(value)
    && isNumber(value.id)
    && isString(value.title)
    && isString(value.sku)
    && isString(value.category) && isCategory(value.category)
    && isNumber(value.price)
    && isNullable(value.oldPrice, isNumber)
    && isNullable(value.priceUnit, isString)
    && isNumber(value.stock)
    && isString(value.addedAt)
    && isString(value.image)
    && isString(value.imageAlt)
    && isString(value.summary)
    && isString(value.description)
    && typeof value.inStock === 'boolean'
    && isArrayOf(value.seasons, isSeasonValue)
    && isArrayOf(value.specs, isProductSpec)
    && isArrayOf(value.packages, isProductPackage);
}

export function isProductReview(value: unknown): value is ProductReview {
  return isRecord(value)
    && isNumber(value.id)
    && isNumber(value.productId)
    && isString(value.authorName)
    && isNumber(value.rating) && isRating(value.rating)
    && isString(value.comment)
    && isString(value.createdAt);
}

/**
 * Список з тексту JSON. Узагальнена: функція-перевірка передається
 * параметром. Не масив - порожній список; некоректні елементи відкидаються.
 */
export function parseList<T>(json: string, isItem: (value: unknown) => value is T): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

/** Один об'єкт з тексту JSON або null, якщо форма неправильна. */
export function parseOne<T>(json: string, isItem: (value: unknown) => value is T): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}
