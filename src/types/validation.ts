/**
 * Типи власних правил валідації (ЛР 10). Правило - чиста функція:
 * усе, що їй потрібно, крім значення поля, приходить у контексті.
 */
import type { Product } from './product.js';

/** Значення поля для правил: текст, одиночний прапорець або група прапорців. */
export type FieldValue = string | boolean | readonly string[];

/** Обмеження самого поля з його атрибутів (-1 - атрибута немає). */
export interface FieldConstraints {
  minLength: number;
  maxLength: number;
}

export interface ValidationContext {
  items: readonly Product[]; // для унікальності назви
  currentId: number | null; // товар, що редагується; null - новий
  today: string; // РРРР-ММ-ДД, формує точка входу
  values: Readonly<Record<string, FieldValue>>; // значення всіх полів форми
  constraints: FieldConstraints;
}

/** Правило: текст помилки або порожній рядок, якщо значення коректне. */
export type Validator = (value: FieldValue, context: ValidationContext) => string;
