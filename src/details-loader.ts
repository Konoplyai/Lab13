/**
 * Завантаження даних сторінки деталей (варіант 6, адаптований до
 * каталогу «Грядка»).
 *
 *   getProduct  ───────┐
 *   getReviews  ───────┴► getProductsByCategory ─► ≈ 2 затримки
 *
 * Товар і відгуки не залежать один від одного - запитуються паралельно.
 * Схожі товари залежать від категорії й ціни, тобто від товару, - тому
 * лише після його отримання. Схожі - та сама категорія з ціною в межах
 * ±30 % (як «той самий регіон з бюджетом ±30 %» у варіанті 6).
 */
import type { ProductService } from './product-service.js';
import type { Product } from './types/product.js';
import type { ProductReview } from './types/review.js';

export const RELATED_PRICE_RANGE = 0.3;
export const RELATED_LIMIT = 3;

export interface DetailsData {
  product: Product;
  reviews: readonly ProductReview[] | null; // null - не завантажилися, [] - відгуків немає
  related: readonly Product[];
}

/** Ціна other відрізняється від base не більше ніж на range (частка). */
export function isPriceClose(base: number, other: number, range: number = RELATED_PRICE_RANGE): boolean {
  return Math.abs(other - base) <= base * range;
}

/** До трьох схожих товарів без поточного. Чиста функція. */
export function pickRelated(product: Product, sameCategory: readonly Product[]): Product[] {
  return sameCategory
    .filter((other) => other.id !== product.id && isPriceClose(product.price, other.price))
    .slice(0, RELATED_LIMIT);
}

/**
 * Товар обов'язковий, відгуки - ні, тому Promise.allSettled: збій
 * відгуків не заважає показати товар. Помилку обов'язкового запиту
 * функція кидає далі без змін - що показати, вирішує сторінка.
 */
export async function loadDetails(
  service: ProductService,
  id: number,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [productResult, reviewsResult] = await Promise.allSettled([
    service.getProduct(id, signal),
    service.getReviews(id, signal),
  ]);
  if (productResult.status === 'rejected') {
    throw productResult.reason;
  }
  const product = productResult.value;
  const sameCategory = await service.getProductsByCategory(product.category, signal);
  return {
    product,
    reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
    related: pickRelated(product, sameCategory),
  };
}
