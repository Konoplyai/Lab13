/** Модель відгуку (форма на сторінці деталей, docs/model.md). */

/** Оцінки 1-5 - значення перемикачів rating. */
export const RATINGS = [1, 2, 3, 4, 5] as const;

/** 1 | 2 | 3 | 4 | 5 */
export type Rating = (typeof RATINGS)[number];

export interface Review {
  productId: number;
  authorName: string | null;
  email: string;
  phone: string | null; // +380XXXXXXXXX
  rating: Rating;
  growingPlace: string | null;
  comment: string;
  agree: boolean;
}
