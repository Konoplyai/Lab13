/**
 * Дані форми: зчитування значень для залежних правил, перетворення
 * на об'єкт моделі й заповнення форми даними товару.
 */
import { normalizeText } from './validators.js';
import { getFields, isFormField } from './form-fields.js';
import { isCategory, isSeason } from './guards.js';
import { parseOptionalNumber, readAllText, readText } from './form-values.js';
import type { NewProduct, Product } from './types/product.js';
import type { FieldValue } from './types/validation.js';

/** Значення позначених прапорців групи. */
function checkedValues(group: RadioNodeList): string[] {
  const values: string[] = [];
  for (const node of group) {
    if (node instanceof HTMLInputElement && node.checked) {
      values.push(node.value);
    }
  }
  return values;
}

/** Поточні значення полів: одиночний прапорець - boolean, група прапорців - масив. */
export function readFormValues(form: HTMLFormElement): Record<string, FieldValue> {
  const values: Record<string, FieldValue> = {};
  for (const field of getFields(form)) {
    if (field.name === '' || ['submit', 'reset', 'button', 'file'].includes(field.type)) {
      continue;
    }
    const group = form.elements.namedItem(field.name);
    if (field instanceof HTMLInputElement && field.type === 'checkbox') {
      values[field.name] = group instanceof RadioNodeList ? checkedValues(group) : field.checked;
    } else if (field instanceof HTMLInputElement && field.type === 'radio') {
      values[field.name] = group instanceof RadioNodeList ? group.value : field.value;
    } else {
      values[field.name] = field.value;
    }
  }
  return values;
}

/* ---------- Перетворення даних форми на об'єкт моделі (чисті функції) ---------- */

/** Нормалізований текст або null для порожнього необов'язкового поля. */
export function textOrNull(value: string): string | null {
  const text = normalizeText(value);
  return text === '' ? null : text;
}

/** Назва файлу зображення в даних: 'Мій Гарбуз.JPG' → 'image-new', 'pumpkin seeds.webp' → 'pumpkin-seeds'. */
export function imageNameFromFile(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '').toLowerCase();
  const slug = base.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug === '' ? 'image-new' : slug;
}

/**
 * Результат розбору: новий товар або назва поля, значення якого не
 * відповідає моделі. Код, що викликає, мусить перевірити ok, перш ніж
 * звернутися до item.
 */
export type ParseResult =
  | { ok: true; item: NewProduct }
  | { ok: false; field: keyof NewProduct };

/**
 * FormData → новий товар за словником моделі. Валідація вже перевірила поля,
 * але компілятор цього не знає: для нього категорія з форми - просто рядок.
 * Тому значення перевіряються ще раз функціями-перевірками, без as Category.
 * Текст обрізаний і нормалізований, порожні необов'язкові - null,
 * невідмічений прапорець не потрапляє в FormData, тож inStock = has().
 */
export function formDataToItem(data: FormData, image: string): ParseResult {
  const category = readText(data, 'category');
  if (!isCategory(category)) {
    return { ok: false, field: 'category' };
  }
  const price = parseOptionalNumber(readText(data, 'price'));
  if (price === null) {
    return { ok: false, field: 'price' };
  }
  const stock = parseOptionalNumber(readText(data, 'stock'));
  if (stock === null) {
    return { ok: false, field: 'stock' };
  }
  const seasonValues = readAllText(data, 'seasons');
  const seasons = seasonValues.filter(isSeason);
  if (seasons.length !== seasonValues.length) {
    return { ok: false, field: 'seasons' };
  }
  return {
    ok: true,
    item: {
      title: normalizeText(readText(data, 'title')),
      sku: normalizeText(readText(data, 'sku')),
      category,
      price,
      oldPrice: parseOptionalNumber(readText(data, 'oldPrice')),
      priceUnit: textOrNull(readText(data, 'priceUnit')),
      stock,
      addedAt: readText(data, 'addedAt'),
      image,
      imageAlt: normalizeText(readText(data, 'imageAlt')),
      summary: normalizeText(readText(data, 'summary')),
      description: normalizeText(readText(data, 'description')),
      inStock: data.has('inStock'),
      seasons,
      specs: [],
      packages: [],
    },
  };
}

/* ---------- Заповнення форми даними товару ---------- */

/** Значення полів форми редагування за даними товару: числа - рядками, null - ''. */
function toFormValues(item: Product): Readonly<Record<string, string | boolean | readonly string[]>> {
  return {
    id: String(item.id),
    title: item.title,
    sku: item.sku,
    category: item.category,
    price: String(item.price),
    oldPrice: item.oldPrice === null ? '' : String(item.oldPrice),
    stock: String(item.stock),
    addedAt: item.addedAt,
    imageAlt: item.imageAlt,
    summary: item.summary,
    priceUnit: item.priceUnit ?? '',
    description: item.description,
    inStock: item.inStock,
    seasons: item.seasons,
  };
}

/**
 * Встановлює властивості полів (не атрибути): поточні значення змінюються,
 * а кнопка reset повернула б значення з атрибутів, тобто порожню форму.
 * namedItem повертає RadioNodeList | Element | null: група прапорців -
 * список, окреме поле - елемент; до value звертаються лише після звуження.
 */
export function fillForm(form: HTMLFormElement, item: Product): void {
  for (const [name, value] of Object.entries(toFormValues(item))) {
    const control = form.elements.namedItem(name);
    if (control instanceof RadioNodeList) {
      const selected = typeof value === 'object' ? value : [String(value)];
      for (const node of control) {
        if (node instanceof HTMLInputElement) {
          node.checked = selected.includes(node.value);
        }
      }
    } else if (control instanceof HTMLInputElement && control.type === 'checkbox') {
      control.checked = value === true;
    } else if (isFormField(control) && typeof value === 'string') {
      control.value = value;
    }
  }
}
