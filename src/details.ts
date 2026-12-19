/**
 * Сторінка деталей: рендер товару за шаблоном або стану «не знайдено» за
 * результатом lookupItem. buildPageTitle - чиста функція; решта отримує
 * шаблони, контейнер і базову адресу через параметри й нічого не шукає
 * на сторінці сама.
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
import { requireElement } from './dom.js';
import type { LookupResult } from './collection.js';
import { createCard } from './card.js';
import type { Product } from './types/product.js';
import type { ProductReview } from './types/review.js';

const SITE_NAME = 'Грядка';

/** «Назва товару — Грядка» або «Позицію не знайдено — Грядка». */
export function buildPageTitle(title: string | null): string {
  return `${title ?? 'Позицію не знайдено'} — ${SITE_NAME}`;
}

/** id з рядка запиту: string | null, перевірку робить lookupItem. */
export function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

interface DetailRow {
  row: HTMLDivElement;
  definition: HTMLElement;
}

/** Пара «назва - значення» для списку характеристик (div > dt + dd). */
function createDetailRow(name: string, value: string | Node): DetailRow {
  const row = document.createElement('div');
  row.className = 'product__detail';
  const term = document.createElement('dt');
  term.textContent = name;
  const definition = document.createElement('dd');
  definition.append(value);
  row.append(term, definition);
  return { row, definition };
}

/** Елемент <data> з машиночитаним значенням і текстом для людини. */
function createData(value: number, text: string): HTMLDataElement {
  const data = document.createElement('data');
  data.value = String(value);
  data.textContent = text;
  return data;
}

function fillCharacteristics(list: HTMLDListElement, item: Product): void {
  const category = createDetailRow('Категорія', formatCategory(item.category));
  category.definition.className = 'product__category';
  category.definition.dataset.category = item.category;

  const price = createDetailRow('Ціна', createData(item.price, formatPrice(item.price)));
  price.definition.className = 'product__price';
  if (item.priceUnit !== null) {
    price.definition.append(` ${item.priceUnit}`);
  }

  const date = document.createElement('time');
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);

  const status = createDetailRow('Наявність', formatAvailability(item.inStock));
  status.definition.dataset.inStock = String(item.inStock);

  list.replaceChildren(
    category.row,
    createDetailRow('Артикул', item.sku).row,
    price.row,
    createDetailRow('На складі', createData(item.stock, formatQuantity(item.stock))).row,
    createDetailRow('Надійшов', date).row,
    status.row,
    ...item.specs.map((spec) => createDetailRow(spec.name, spec.value).row),
  );
}

/** Рядки таблиці фасувань з вкладеного масиву packages (у HTMLTableSectionElement). */
function fillPackages(table: HTMLTableElement, item: Product): void {
  requireElement('caption', HTMLTableCaptionElement, table).textContent = `Доступні фасування: ${item.title}`;
  const rows = item.packages.map((pack) => {
    const row = document.createElement('tr');
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = pack.label;
    const contents = document.createElement('td');
    contents.textContent = pack.contents;
    const price = document.createElement('td');
    price.className = 'data-table__num';
    price.append(createData(pack.price, formatPrice(pack.price)));
    row.append(label, contents, price);
    return row;
  });
  requireElement('tbody', HTMLTableSectionElement, table).replaceChildren(...rows);
}

/** Створює <article> товару з шаблону; нікуди його не вставляє. */
export function createProductView(item: Product, template: HTMLTemplateElement): HTMLElement {
  const fragment = document.importNode(template.content, true);
  const article = requireElement('.product', HTMLElement, fragment);
  article.id = `product-${item.id}`;
  article.dataset.id = String(item.id);

  requireElement('.product__title', HTMLHeadingElement, article).textContent = item.title;

  const sizes = [400, 800];
  requireElement('source', HTMLSourceElement, article).srcset = sizes
    .map((width) => `${buildImagePath(item.image, width).replace('.jpg', '.webp')} ${width}w`).join(', ');
  const image = requireElement('.product__image', HTMLImageElement, article);
  image.src = buildImagePath(item.image, 800);
  image.srcset = sizes.map((width) => `${buildImagePath(item.image, width)} ${width}w`).join(', ');
  image.alt = item.imageAlt;

  fillCharacteristics(requireElement('.product__details', HTMLDListElement, article), item);
  requireElement('.product__description', HTMLParagraphElement, article).textContent = item.description;
  fillPackages(requireElement('.data-table', HTMLTableElement, article), item);

  const form = requireElement('.review-form', HTMLFormElement, article);
  requireElement('[name="id"]', HTMLInputElement, form).value = String(item.id);
  requireElement('[name="productId"]', HTMLInputElement, form).value = String(item.id);

  return article;
}

/**
 * Показує товар або стан «не знайдено». switch за полем-ознакою status:
 * до result.item можна звернутися лише в гілці 'found'.
 */
export function renderProduct(
  result: LookupResult,
  root: HTMLElement,
  productTemplate: HTMLTemplateElement,
  notFoundTemplate: HTMLTemplateElement,
): boolean {
  switch (result.status) {
    case 'found':
      root.replaceChildren(createProductView(result.item, productTemplate));
      return true;
    case 'not-found':
      root.replaceChildren(document.importNode(notFoundTemplate.content, true));
      return false;
    default: {
      const unreachable: never = result;
      throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
  }
}

/** Останній пункт хлібних крихт - назва товару, середній - його категорія. */
export function updateBreadcrumbs(list: HTMLOListElement, result: LookupResult, baseHref: string): void {
  const category = requireElement('.breadcrumbs__category', HTMLLIElement, list);
  const current = requireElement('.breadcrumbs__current', HTMLAnchorElement, list);
  if (result.status === 'not-found') {
    category.hidden = true;
    current.textContent = 'Позицію не знайдено';
    current.href = new URL('details.html', baseHref).href;
    return;
  }
  const { item } = result;
  const categoryUrl = new URL('index.html', baseHref);
  categoryUrl.searchParams.set('category', item.category);
  const categoryLink = requireElement('a', HTMLAnchorElement, category);
  categoryLink.href = categoryUrl.href;
  categoryLink.textContent = formatCategory(item.category);
  current.textContent = item.title;
  current.href = buildDetailsUrl(item.id, baseHref);
}

/* ---------- Відгуки й схожі товари (ЛР 13) ---------- */

export const REVIEWS_UNAVAILABLE = 'Відгуки тимчасово недоступні.';
export const NO_REVIEWS = 'Відгуків поки немає. Будьте першим, хто поділиться враженнями!';

function createReviewItem(review: ProductReview): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'review-item';
  const meta = document.createElement('p');
  meta.className = 'review-item__meta';
  const date = document.createElement('time');
  date.dateTime = review.createdAt;
  date.textContent = formatDate(review.createdAt);
  meta.append(`${review.authorName}, оцінка ${review.rating} з 5, `, date);
  const text = document.createElement('p');
  text.className = 'review-item__text';
  text.textContent = review.comment;
  item.append(meta, text);
  return item;
}

/**
 * null - відгуки не завантажилися (збій необов'язкових даних),
 * порожній масив - відгуків справді немає. Це різні стани для людини.
 */
export function renderReviews(article: HTMLElement, reviews: readonly ProductReview[] | null): void {
  const note = requireElement('.product__reviews-note', HTMLParagraphElement, article);
  const list = requireElement('.reviews-list', HTMLUListElement, article);
  if (reviews === null || reviews.length === 0) {
    note.textContent = reviews === null ? REVIEWS_UNAVAILABLE : NO_REVIEWS;
    note.hidden = false;
    list.replaceChildren();
    return;
  }
  note.hidden = true;
  list.replaceChildren(...reviews.map(createReviewItem));
}

/** Блок «Схожі товари»: до трьох карток createCard без поточного товару. */
export function renderRelated(
  article: HTMLElement,
  related: readonly Product[],
  cardTemplate: HTMLTemplateElement,
  baseHref: string,
): HTMLUListElement {
  const list = requireElement('.product__related-list', HTMLUListElement, article);
  requireElement('.product__related-note', HTMLParagraphElement, article).hidden = related.length > 0;
  list.replaceChildren(...related.map((item) => createCard(item, cardTemplate, baseHref)));
  return list;
}
