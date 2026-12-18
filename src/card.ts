/**
 * Створення картки каталогу з об'єкта даних за шаблоном <template>.
 * Функція нічого не шукає на сторінці й нікуди не вставляє картку:
 * шаблон і базову адресу отримує через параметри, повертає готовий <li>.
 * Дані виводяться лише через textContent, властивості й атрибути.
 * Типи елементів шаблону зафіксовано в коді: якщо в розмітці <data>
 * замінити на <span>, перший рендер завершиться помилкою з назвою селектора.
 */
import {
  buildDetailsUrl,
  buildImagePath,
  formatAvailability,
  formatCategory,
  formatDate,
  formatPrice,
  formatQuantity,
} from './format.js';
import { createHighlightedText } from './highlight.js';
import { requireElement } from './dom.js';
import type { Product } from './types/product.js';

export interface CardOptions {
  favorite?: boolean; // стан кнопки «У вибране» (зберігається в точці входу)
  query?: string; // пошуковий запит для виділення збігу в назві
}

export function createCard(
  item: Product,
  template: HTMLTemplateElement,
  baseHref: string,
  options: CardOptions = {},
): HTMLLIElement {
  const { favorite = false, query = '' } = options;
  // importNode узагальнений: повертає DocumentFragment, а не Node, як cloneNode
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement('.catalog__item', HTMLLIElement, fragment);
  const card = requireElement('.product-card', HTMLElement, listItem);
  const detailsUrl = buildDetailsUrl(item.id, baseHref);

  card.id = `product-${item.id}`;
  card.dataset.id = String(item.id);

  const titleLink = requireElement('.product-card__link', HTMLAnchorElement, card);
  titleLink.replaceChildren(...createHighlightedText(item.title, query));
  titleLink.href = detailsUrl;

  const image = requireElement('.product-card__image', HTMLImageElement, card);
  image.src = buildImagePath(item.image, 400);
  image.srcset = `${buildImagePath(item.image, 400)} 400w, ${buildImagePath(item.image, 800)} 800w`;
  image.alt = item.imageAlt;

  requireElement('.product-card__summary', HTMLParagraphElement, card).textContent = item.summary;

  // Повний опис схований атрибутом hidden; кнопка посилається на нього через aria-controls
  const description = requireElement('.product-card__description', HTMLParagraphElement, card);
  description.id = `description-${item.id}`;
  description.textContent = item.description;
  const toggle = requireElement('[data-action="toggle-description"]', HTMLButtonElement, card);
  toggle.setAttribute('aria-controls', description.id);
  requireElement('.visually-hidden', HTMLSpanElement, toggle).textContent = `: ${item.title}`;

  const favoriteButton = requireElement('[data-action="favorite"]', HTMLButtonElement, card);
  favoriteButton.setAttribute('aria-pressed', String(favorite));
  requireElement('.visually-hidden', HTMLSpanElement, favoriteButton).textContent = `: ${item.title}`;

  const category = requireElement('.product-card__category', HTMLElement, card);
  category.dataset.category = item.category; // колір бейджа з ЛР 5
  category.textContent = formatCategory(item.category);

  // data-in-stock: за ним ЛР 5 додає ✔ / ✖ і приглушує картку
  const status = requireElement('.product-card__status', HTMLElement, card);
  status.dataset.inStock = String(item.inStock);
  status.textContent = formatAvailability(item.inStock);

  // value - властивість HTMLDataElement, dateTime - HTMLTimeElement
  const price = requireElement('.product-card__price data', HTMLDataElement, card);
  price.value = String(item.price);
  price.textContent = formatPrice(item.price);
  requireElement('.product-card__price-unit', HTMLSpanElement, card).textContent =
    item.priceUnit === null ? '' : ` ${item.priceUnit}`;

  const stock = requireElement('.product-card__stock data', HTMLDataElement, card);
  stock.value = String(item.stock);
  stock.textContent = formatQuantity(item.stock);

  const date = requireElement('.product-card__date time', HTMLTimeElement, card);
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);

  const more = requireElement('.product-card__more', HTMLAnchorElement, card);
  more.href = detailsUrl;
  requireElement('.visually-hidden', HTMLSpanElement, more).textContent = `: ${item.title}`;

  return listItem;
}
