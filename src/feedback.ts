/**
 * Форма відгуку на сторінці деталей. З ЛР 13 товар завантажується
 * асинхронно, тож форма з'являється не одразу: details-page.ts викликає
 * setUpReviewForm після рендеру товару. Для стану «позицію не знайдено»
 * форми немає - і налаштовувати нічого.
 */
import { requireElement } from './dom.js';
import { REVIEW_RULES } from './validators.js';
import {
  clearFormErrors,
  connectErrorSummary,
  connectLiveValidation,
  renderErrorSummary,
  toLookup,
  validateForm,
} from './form-validation.js';
import type { RuleContext } from './form-validation.js';
import type { Product } from './types/product.js';
import { readFormValues } from './form-data.js';
import { readText } from './form-values.js';
import { todayIso } from './dates.js';

const RULES = toLookup(REVIEW_RULES);

export function setUpReviewForm(form: HTMLFormElement, product: Product): void {
  const summary = requireElement('#review-form-errors', HTMLDivElement);
  const status = requireElement('#review-form-status', HTMLParagraphElement);
  const getContext = (): RuleContext => ({
    items: [product], currentId: null, today: todayIso(new Date()), values: readFormValues(form),
  });

  form.noValidate = true;
  form.classList.add('form--enhanced');
  connectErrorSummary(summary);
  connectLiveValidation(form, { rules: RULES, getContext });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(form, RULES, getContext());
    renderErrorSummary(summary, errors);
    if (errors.length > 0) {
      status.textContent = '';
      summary.focus();
      return;
    }
    const name = readText(new FormData(form), 'authorName').trim();
    form.reset();
    // Жива область оголосить результат; поля очищено, приховані id лишились
    status.textContent = `Дякуємо${name === '' ? '' : `, ${name}`}! Відгук перевірено й прийнято. Після модерації він з'явиться на сторінці товару.`;
  });

  form.addEventListener('reset', () => {
    clearFormErrors(form);
    renderErrorSummary(summary, []);
    status.textContent = '';
  });
}
