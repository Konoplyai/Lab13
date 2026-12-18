/**
 * Модель «Товар» (Product) - словник моделі docs/model.md, записаний
 * мовою, яку розуміє компілятор. Назви полів збігаються з атрибутами name
 * полів форми, ключами в модулі даних і майбутніми ключами JSON в API.
 * Обмеження зі словника (межі, формати, обов'язковість) типами не
 * виражаються: вони лишаються в атрибутах форми й правилах валідації.
 */

/** Категорії товарів у порядку чипів каталогу; тип Category виводиться з масиву. */
export const CATEGORIES = [
  'seeds', 'seedlings', 'soil', 'tools', 'watering', 'greenhouse',
] as const;

/** 'seeds' | 'seedlings' | 'soil' | 'tools' | 'watering' | 'greenhouse' */
export type Category = (typeof CATEGORIES)[number];

/** Сезони посадки або використання (група прапорців seasons, ЛР 10). */
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;

/** 'spring' | 'summer' | 'autumn' | 'winter' */
export type Season = (typeof SEASONS)[number];

/** Характеристика для сторінки деталей: пара «назва - значення». */
export interface ProductSpec {
  name: string;
  value: string;
}

/** Фасування для таблиці на сторінці деталей (вкладений масив з ЛР 8). */
export interface ProductPackage {
  label: string;
  contents: string;
  price: number;
}

export interface Product {
  readonly id: number;
  title: string;
  sku: string; // AA-0000
  category: Category;
  price: number;
  oldPrice: number | null; // null - товар без знижки
  priceUnit: string | null; // null - ціна без уточнення
  stock: number;
  addedAt: string; // РРРР-ММ-ДД
  image: string; // назва файлу без розміру й розширення
  imageAlt: string;
  summary: string;
  description: string;
  inStock: boolean;
  seasons: readonly Season[];
  specs: readonly ProductSpec[];
  packages: readonly ProductPackage[];
}

/** Новий товар: усе, крім id (його призначить сервер у ЛР 15). */
export type NewProduct = Omit<Product, 'id'>;
