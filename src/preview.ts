/**
 * Попередній перегляд перевіреного товару: картка з шаблону ЛР 8 і об'єкт
 * моделі у форматі JSON. Усе виводиться через textContent і властивості,
 * тож введене користувачем не розбирається як розмітка.
 */
import { createCard } from './card.js';
import { requireElement } from './dom.js';
import type { Product } from './types/product.js';

/**
 * imageUrl - тимчасова адреса вибраного файлу (URL.createObjectURL), бо
 * файл ще не завантажено на сервер; null - лишити зображення з даних.
 */
export function renderPreview(
  section: HTMLElement,
  item: Product,
  template: HTMLTemplateElement,
  baseHref: string,
  imageUrl: string | null = null,
): void {
  const card = createCard(item, template, baseHref);
  if (imageUrl !== null) {
    const image = requireElement('.product-card__image', HTMLImageElement, card);
    image.removeAttribute('srcset');
    image.src = imageUrl;
  }
  requireElement('.preview__list', HTMLUListElement, section).replaceChildren(card);
  requireElement('.preview__json', HTMLPreElement, section).textContent = JSON.stringify(item, null, 2);
  section.hidden = false;
}

/** Ховає попередній перегляд (після скидання форми). */
export function hidePreview(section: HTMLElement): void {
  section.hidden = true;
  requireElement('.preview__list', HTMLUListElement, section).replaceChildren();
  requireElement('.preview__json', HTMLPreElement, section).textContent = '';
}
