/**
 * Точка входу сторінки адміністрування: форма додавання товару.
 * Знаходить елементи, формує контекст валідації, реєструє обробники
 * й викликає функції інших модулів.
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { PRODUCT_DEPENDENCIES, PRODUCT_RULES } from './validators.js';
import {
  clearFormErrors,
  connectErrorSummary,
  connectLiveValidation,
  renderErrorSummary,
  reportInvalidField,
  toLookup,
  validateForm,
} from './form-validation.js';
import type { RuleContext } from './form-validation.js';
import { formDataToItem, imageNameFromFile, readFormValues } from './form-data.js';
import { hidePreview, renderPreview } from './preview.js';
import { todayIso } from './dates.js';
import type { Product } from './types/product.js';

const RULES = toLookup(PRODUCT_RULES);
const DEPENDENCIES = toLookup(PRODUCT_DEPENDENCIES);
const PARSE_ERROR = 'Значення поля не відповідає моделі даних. Оберіть значення зі списку й надішліть форму ще раз.';

const form = requireElement('#product-form', HTMLFormElement);
const summary = requireElement('#product-form-errors', HTMLDivElement);
const status = requireElement('#product-form-status', HTMLParagraphElement);
const preview = requireElement('#product-form-preview', HTMLElement);
const template = requireElement('#product-card-template', HTMLTemplateElement);

// Скрипт бере показ помилок на себе; без скрипта працює вбудована валідація
form.noValidate = true;
form.classList.add('form--enhanced');
connectErrorSummary(summary);

function buildContext(): RuleContext {
  return { items: products, currentId: null, today: todayIso(new Date()), values: readFormValues(form) };
}

/** Новий id - наступний після найбільшого; масив products не змінюється. */
function nextId(items: readonly Product[]): number {
  return Math.max(0, ...items.map((product) => product.id)) + 1;
}

connectLiveValidation(form, { rules: RULES, dependencies: DEPENDENCIES, getContext: buildContext });

let imageUrl: string | null = null;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const errors = validateForm(form, RULES, buildContext());
  renderErrorSummary(summary, errors);
  if (errors.length > 0) {
    status.textContent = '';
    summary.focus();
    return;
  }
  const formData = new FormData(form);
  // get() повертає string | File | null: файл звужується instanceof File
  const file = formData.get('image');
  const image = file instanceof File ? imageNameFromFile(file.name) : 'image-new';
  const result = formDataToItem(formData, image);
  if (!result.ok) {
    status.textContent = '';
    reportInvalidField(form, result.field, PARSE_ERROR);
    return;
  }
  const item: Product = { id: nextId(products), ...result.item };
  if (imageUrl !== null) {
    URL.revokeObjectURL(imageUrl);
    imageUrl = null;
  }
  if (file instanceof File && file.size > 0) {
    imageUrl = URL.createObjectURL(file);
  }
  renderPreview(preview, item, template, window.location.href, imageUrl);
  status.textContent = `Товар «${item.title}» перевірено. Нижче - картка й дані, які в ЛР 15 буде надіслано на сервер.`;
});

form.addEventListener('reset', () => {
  clearFormErrors(form);
  renderErrorSummary(summary, []);
  hidePreview(preview);
  status.textContent = '';
});
