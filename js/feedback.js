/**
 * Точка входу форми відгуку на сторінці деталей. Форму створює
 * details-page.ts із шаблону; модулі виконуються в порядку підключення,
 * тож на момент запуску форма вже є. Для стану «позицію не знайдено»
 * форми немає - і перевіряти нічого, тому тут не requireElement, а
 * querySelector з перевіркою instanceof.
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { REVIEW_RULES } from './validators.js';
import { clearFormErrors, connectErrorSummary, connectLiveValidation, renderErrorSummary, toLookup, validateForm, } from './form-validation.js';
import { readFormValues } from './form-data.js';
import { readText } from './form-values.js';
import { todayIso } from './dates.js';
const RULES = toLookup(REVIEW_RULES);
function setUpReviewForm(form) {
    const summary = requireElement('#review-form-errors', HTMLDivElement);
    const status = requireElement('#review-form-status', HTMLParagraphElement);
    const getContext = () => ({
        items: products, currentId: null, today: todayIso(new Date()), values: readFormValues(form),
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
const form = document.querySelector('#review-form');
if (form instanceof HTMLFormElement) {
    setUpReviewForm(form);
}
//# sourceMappingURL=feedback.js.map