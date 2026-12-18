/**
 * Точка входу сторінки деталей: читає id з адреси (string | null), шукає
 * товар через lookupItem і викликає функції модуля details.ts.
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { buildPageTitle, readItemId, renderProduct, updateBreadcrumbs } from './details.js';
const root = requireElement('#product-root', HTMLDivElement);
const productTemplate = requireElement('#product-template', HTMLTemplateElement);
const notFoundTemplate = requireElement('#not-found-template', HTMLTemplateElement);
const breadcrumbs = requireElement('.breadcrumbs__list', HTMLOListElement);
const result = lookupItem(products, readItemId(window.location.search));
renderProduct(result, root, productTemplate, notFoundTemplate);
updateBreadcrumbs(breadcrumbs, result, window.location.href);
document.title = buildPageTitle(result.status === 'found' ? result.item.title : null);
//# sourceMappingURL=details-page.js.map