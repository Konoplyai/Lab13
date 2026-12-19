/**
 * Імітація сервера, що реалізує ProductService. Поводиться як справжній
 * сервер у трьох важливих для клієнта аспектах: відповідь приходить із
 * затримкою, як текст JSON, і іноді завершується збоєм. Джерело
 * випадкових чисел передається в налаштуваннях, тому в перевірках
 * поведінка сервісу передбачувана.
 */
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isProduct, isProductReview, parseList, parseOne } from './parse.js';
import { filterByCategory, filterByQuery, findById } from './collection.js';
/** Звичайний режим: затримка 300-1200 мс, збоїв немає. */
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
/** Випадкова затримка в межах налаштувань. */
function pickDelay(options) {
    const range = options.maxDelayMs - options.minDelayMs;
    return Math.round(options.minDelayMs + options.random() * range);
}
/** «Відповідь сервера»: затримка, можливий збій, текст JSON. */
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
export function createMockService(products, reviews, options = DEFAULT_MOCK_OPTIONS) {
    return {
        async getProducts(signal) {
            return parseList(await respond(products, options, signal), isProduct);
        },
        async getProduct(id, signal) {
            // Сервер повертає null для відсутнього товару (як 404 у ЛР 14)
            const json = await respond(findById(products, id) ?? null, options, signal);
            const product = parseOne(json, isProduct);
            if (product === null) {
                throw new NotFoundError(String(id));
            }
            return product;
        },
        async getProductsByCategory(category, signal) {
            return parseList(await respond(filterByCategory(products, category), options, signal), isProduct);
        },
        async searchProducts(query, signal) {
            return parseList(await respond(filterByQuery(products, query), options, signal), isProduct);
        },
        async getReviews(productId, signal) {
            const found = reviews.filter((review) => review.productId === productId);
            return parseList(await respond(found, options, signal), isProductReview);
        },
    };
}
/** Ціле число мілісекунд 0-60000 з параметра адреси або null. */
function readDelay(raw) {
    if (raw === null || !/^\d{1,5}$/.test(raw)) {
        return null;
    }
    const value = Number(raw);
    return value <= 60_000 ? value : null;
}
/** Імовірність збою від 0 до 1 з параметра адреси або null. */
function readFailureRate(raw) {
    if (raw === null || raw.trim() === '') {
        return null;
    }
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 && value <= 1 ? value : null;
}
/**
 * Режим налагодження: параметри адресного рядка ?delay=мс (фіксована
 * затримка) і ?failureRate=0..1. Некоректні значення ігноруються -
 * повертаються налаштування за замовчуванням.
 */
export function readMockOptions(search) {
    const params = new URLSearchParams(search);
    const fixedDelay = readDelay(params.get('delay'));
    const failureRate = readFailureRate(params.get('failureRate'));
    return {
        ...DEFAULT_MOCK_OPTIONS,
        ...(fixedDelay === null ? {} : { minDelayMs: fixedDelay, maxDelayMs: fixedDelay }),
        ...(failureRate === null ? {} : { failureRate }),
    };
}
//# sourceMappingURL=mock-service.js.map