/**
 * Точка входу сторінки деталей: створює сервіс, читає id з адреси,
 * завантажує дані через loadDetails і показує один зі станів:
 * товар (з відгуками або без), «не знайдено» або повідомлення про збій.
 */
import { products } from './data.js';
import { reviews } from './reviews-data.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { loadDetails } from './details-loader.js';
import { NotFoundError } from './errors.js';
import { requireElement } from './dom.js';
import { parseId } from './collection.js';
import { handleCatalogClick } from './actions.js';
import { setUpReviewForm } from './feedback.js';
import { buildPageTitle, readItemId, renderProduct, renderRelated, renderReviews, updateBreadcrumbs, } from './details.js';
const FAILURE_TEXT = 'Не вдалося завантажити товар: сервіс тимчасово недоступний. Оновіть сторінку трохи пізніше.';
// Режим налагодження: ?delay=мс і ?failureRate=0..1 в адресі сторінки
const service = createMockService(products, reviews, readMockOptions(window.location.search));
const root = requireElement('#product-root', HTMLDivElement);
const productTemplate = requireElement('#product-template', HTMLTemplateElement);
const notFoundTemplate = requireElement('#not-found-template', HTMLTemplateElement);
const cardTemplate = requireElement('#product-card-template', HTMLTemplateElement);
const breadcrumbs = requireElement('.breadcrumbs__list', HTMLOListElement);
function showNotFound(rawId) {
    renderProduct({ status: 'not-found', id: rawId }, root, productTemplate, notFoundTemplate);
    updateBreadcrumbs(breadcrumbs, { status: 'not-found', id: rawId }, window.location.href);
    document.title = buildPageTitle(null);
}
function showFailure() {
    const message = document.createElement('p');
    message.className = 'product-page__error';
    message.setAttribute('role', 'alert');
    message.textContent = FAILURE_TEXT;
    root.replaceChildren(message);
}
/**
 * Вміст з'являється після завантаження, коли браузер уже не шукає якір
 * з адреси (#reviews, #related) - прокручуємо до нього самі.
 */
function scrollToHash() {
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    target?.scrollIntoView();
}
async function showPage(rawId) {
    const id = rawId === null ? null : parseId(rawId);
    if (id === null) {
        showNotFound(rawId); // некоректний id - запит не потрібен
        return;
    }
    const started = performance.now();
    try {
        const data = await loadDetails(service, id);
        const result = { status: 'found', item: data.product };
        renderProduct(result, root, productTemplate, notFoundTemplate);
        const article = requireElement('.product', HTMLElement, root);
        renderReviews(article, data.reviews);
        const related = renderRelated(article, data.related, cardTemplate, window.location.href);
        related.addEventListener('click', (event) => handleCatalogClick(event, related, () => undefined));
        setUpReviewForm(requireElement('#review-form', HTMLFormElement, article), data.product);
        updateBreadcrumbs(breadcrumbs, result, window.location.href);
        document.title = buildPageTitle(data.product.title);
        scrollToHash();
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound(rawId);
        }
        else {
            showFailure();
            console.error(error);
        }
    }
    finally {
        console.log(`Сторінку деталей завантажено за ${Math.round(performance.now() - started)} мс`);
    }
}
void showPage(readItemId(window.location.search));
//# sourceMappingURL=details-page.js.map