/**
 * Сервіс даних каталогу. Сторінки не знають, звідки беруться товари:
 * вони отримують об'єкт, що реалізує цей інтерфейс. У ЛР 13 його реалізує
 * імітація сервера (mock-service.ts), у ЛР 14 - клієнт REST API на fetch;
 * точки входу зміняться в одному рядку, де створюється сервіс.
 * Кожен метод приймає необов'язковий сигнал скасування, як і fetch.
 */
import type { Category, Product } from './types/product.js';
import type { ProductReview } from './types/review.js';

export interface ProductService {
  getProducts(signal?: AbortSignal): Promise<readonly Product[]>;
  getProduct(id: number, signal?: AbortSignal): Promise<Product>;
  getProductsByCategory(category: Category, signal?: AbortSignal): Promise<readonly Product[]>;
  searchProducts(query: string, signal?: AbortSignal): Promise<readonly Product[]>;
  getReviews(productId: number, signal?: AbortSignal): Promise<readonly ProductReview[]>;
}
