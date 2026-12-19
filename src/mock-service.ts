/**
 * Імітація сервера, що реалізує ProductService. Поводиться як справжній
 * сервер у трьох важливих для клієнта аспектах: відповідь приходить із
 * затримкою, як текст JSON, і іноді завершується збоєм. Джерело
 * випадкових чисел передається в налаштуваннях, тому в перевірках
 * поведінка сервісу передбачувана.
 */
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isProduct, isProductReview, parseList, parseOne } from './parse.js';
import { filterByCategory, filterByQuery, findById } from './collection.js';
import type { ProductService } from './product-service.js';
import type { Product } from './types/product.js';
import type { ProductReview } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number; // 0 - ніколи, 1 - завжди
  random: () => number; // Math.random або передбачуване джерело
}

/** Звичайний режим: затримка 300-1200 мс, збоїв немає. */
export const DEFAULT_MOCK_OPTIONS: Readonly<MockOptions> = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

/** Випадкова затримка в межах налаштувань. */
function pickDelay(options: MockOptions): number {
  const range = options.maxDelayMs - options.minDelayMs;
  return Math.round(options.minDelayMs + options.random() * range);
}

/** «Відповідь сервера»: затримка, можливий збій, текст JSON. */
async function respond(body: unknown, options: MockOptions, signal?: AbortSignal): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function createMockService(
  products: readonly Product[],
  reviews: readonly ProductReview[],
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
): ProductService {
  return {
    async getProducts(signal?: AbortSignal): Promise<readonly Product[]> {
      return parseList(await respond(products, options, signal), isProduct);
    },

    async getProduct(id: number, signal?: AbortSignal): Promise<Product> {
      // Сервер повертає null для відсутнього товару (як 404 у ЛР 14)
      const json = await respond(findById(products, id) ?? null, options, signal);
      const product = parseOne(json, isProduct);
      if (product === null) {
        throw new NotFoundError(String(id));
      }
      return product;
    },

    async getProductsByCategory(category, signal?: AbortSignal): Promise<readonly Product[]> {
      return parseList(await respond(filterByCategory(products, category), options, signal), isProduct);
    },

    async searchProducts(query: string, signal?: AbortSignal): Promise<readonly Product[]> {
      return parseList(await respond(filterByQuery(products, query), options, signal), isProduct);
    },

    async getReviews(productId: number, signal?: AbortSignal): Promise<readonly ProductReview[]> {
      const found = reviews.filter((review) => review.productId === productId);
      return parseList(await respond(found, options, signal), isProductReview);
    },
  };
}
