/**
 * Опубліковані відгуки покупців (ЛР 13). Як і data.ts, це лише дані:
 * їх імпортує тільки точка створення сервісу, а сторінки отримують
 * відгуки через ProductService.getReviews.
 */
import type { ProductReview } from './types/review.js';

export const reviews: readonly ProductReview[] = [
  {
    id: 1,
    productId: 1,
    authorName: 'Олена',
    rating: 5,
    comment: 'Зійшло майже все насіння, у теплиці томати виросли до 500 г.',
    createdAt: '2026-08-14',
  },
  {
    id: 2,
    productId: 1,
    authorName: 'Микола',
    rating: 4,
    comment: 'Смачний сорт, але без підв\'язування не обійтися: кущі високі.',
    createdAt: '2026-09-02',
  },
  {
    id: 3,
    productId: 3,
    authorName: 'Ірина',
    rating: 5,
    comment: 'Храповий механізм справді допомагає: товсті гілки ріже без зусиль.',
    createdAt: '2026-05-20',
  },
  {
    id: 4,
    productId: 3,
    authorName: 'Петро',
    rating: 3,
    comment: 'Ріже добре, але пружина могла б бути міцнішою.',
    createdAt: '2026-06-11',
  },
  {
    id: 5,
    productId: 5,
    authorName: 'Світлана',
    rating: 5,
    comment: 'Саджанець прийшов з добрим корінням, прийнявся за тиждень.',
    createdAt: '2026-04-28',
  },
  {
    id: 6,
    productId: 5,
    authorName: 'Андрій',
    rating: 4,
    comment: 'Гарно упакований, але один пагін був надламаний.',
    createdAt: '2026-05-03',
  },
];
