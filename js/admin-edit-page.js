/**
 * Точка входу сторінки редагування: форма заповнюється даними товару
 * за параметром id з адресного рядка (string | null → lookupItem).
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { readItemId } from './details.js';
import { PRODUCT_DEPENDENCIES, PRODUCT_RULES } from './validators.js';
import { clearFormErrors, connectErrorSummary, connectLiveValidation, renderErrorSummary, reportInvalidField, toLookup, validateForm, } from './form-validation.js';
import { fillForm, formDataToItem, imageNameFromFile, readFormValues } from './form-data.js';
import { hidePreview, renderPreview } from './preview.js';
import { todayIso } from './dates.js';
const SITE_NAME = 'Грядка';
const RULES = toLookup(PRODUCT_RULES);
const DEPENDENCIES = toLookup(PRODUCT_DEPENDENCIES);
const PARSE_ERROR = 'Значення поля не відповідає моделі даних. Оберіть значення зі списку й надішліть форму ще раз.';
const content = requireElement('#edit-content', HTMLDivElement);
const notFound = requireElement('#edit-not-found', HTMLElement);
const heading = requireElement('#edit-title', HTMLHeadingElement);
const breadcrumb = requireElement('.breadcrumbs__current', HTMLAnchorElement);
/** Форма редагування товару: заповнення, перевірка, попередній перегляд. */
function setUpEditForm(product) {
    const form = requireElement('#product-edit-form', HTMLFormElement);
    const summary = requireElement('#product-edit-form-errors', HTMLDivElement);
    const status = requireElement('#product-edit-form-status', HTMLParagraphElement);
    const preview = requireElement('#product-edit-form-preview', HTMLElement);
    const template = requireElement('#product-card-template', HTMLTemplateElement);
    heading.textContent = `Редагування: ${product.title}`;
    breadcrumb.textContent = product.title;
    breadcrumb.href = window.location.href;
    document.title = `Редагування: ${product.title} — ${SITE_NAME}`;
    fillForm(form, product);
    form.noValidate = true;
    form.classList.add('form--enhanced');
    connectErrorSummary(summary);
    // currentId: товар, що редагується, не вважається дублікатом власної назви
    const buildContext = () => ({
        items: products, currentId: product.id, today: todayIso(new Date()), values: readFormValues(form),
    });
    connectLiveValidation(form, { rules: RULES, dependencies: DEPENDENCIES, getContext: buildContext });
    let imageUrl = null;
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
        const file = formData.get('image');
        const newImage = file instanceof File && file.size > 0 ? file : null;
        const result = formDataToItem(formData, newImage === null ? product.image : imageNameFromFile(newImage.name));
        if (!result.ok) {
            status.textContent = '';
            reportInvalidField(form, result.field, PARSE_ERROR);
            return;
        }
        // Характеристики й фасування у формі не редагуються - беремо з даних товару
        const item = { ...result.item, id: product.id, specs: product.specs, packages: product.packages };
        if (imageUrl !== null) {
            URL.revokeObjectURL(imageUrl);
            imageUrl = null;
        }
        if (newImage !== null) {
            imageUrl = URL.createObjectURL(newImage);
        }
        renderPreview(preview, item, template, window.location.href, imageUrl);
        status.textContent = `Зміни товару «${item.title}» перевірено. Нижче - картка й дані для збереження.`;
    });
    // «Скасувати зміни» повертає дані товару, а не порожні поля з атрибутів
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, product);
        clearFormErrors(form);
        renderErrorSummary(summary, []);
        hidePreview(preview);
        status.textContent = '';
    });
}
const result = lookupItem(products, readItemId(window.location.search));
switch (result.status) {
    case 'found':
        setUpEditForm(result.item);
        break;
    case 'not-found':
        // Товару немає: замість форми - повідомлення з посиланням на адміністрування
        content.hidden = true;
        notFound.hidden = false;
        breadcrumb.textContent = 'Позицію не знайдено';
        document.title = `Позицію не знайдено — ${SITE_NAME}`;
        break;
    default: {
        const unreachable = result;
        throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
}
//# sourceMappingURL=admin-edit-page.js.map