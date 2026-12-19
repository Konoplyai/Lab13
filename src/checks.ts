/**
 * Тимчасовий модуль перевірок асинхронних функцій (ЛР 13).
 * Запуск: npm run checks. Сервіс для перевірок має коротку фіксовану
 * затримку й стале джерело випадкових чисел, тому перевірки швидкі й
 * завжди дають той самий результат.
 */
import { delay } from './delay.js';
import { NotFoundError, ServiceError, isAbortError } from './errors.js';
import { isProduct, parseList } from './parse.js';
import { createMockService, readMockOptions, DEFAULT_MOCK_OPTIONS } from './mock-service.js';
import type { MockOptions } from './mock-service.js';
import { loadDetails } from './details-loader.js';
import { createLatestRequest } from './latest-request.js';
import { products } from './data.js';
import { reviews } from './reviews-data.js';

const FAST: MockOptions = { minDelayMs: 10, maxDelayMs: 10, failureRate: 0, random: () => 0.5 };
let passed = 0;

function check(condition: boolean, name: string): void {
  console.assert(condition, name);
  if (condition) {
    passed += 1;
  }
}

/** Перетворює відхилення промісу на значення (null - проміс виконано). */
async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    return null;
  } catch (error) {
    return error;
  }
}

async function checkDelay(): Promise<void> {
  const before = new AbortController();
  before.abort();
  check(isAbortError(await captureError(delay(50, before.signal))), 'delay скасовується до запуску');

  const during = new AbortController();
  const pending = delay(1000, during.signal);
  setTimeout(() => during.abort(), 20);
  const started = performance.now();
  const error = await captureError(pending);
  check(isAbortError(error) && performance.now() - started < 500, 'delay скасовується під час очікування');

  const timeout = await captureError(delay(1000, AbortSignal.timeout(20)));
  check(timeout instanceof DOMException && timeout.name === 'TimeoutError', 'delay з AbortSignal.timeout - TimeoutError');

  check(await captureError(delay(10)) === null, 'delay без сигналу виконується');
}

async function checkService(): Promise<void> {
  const service = createMockService(products, reviews, FAST);
  const all = await service.getProducts();
  check(all.length === products.length, 'сервіс повертає всі товари');

  const missing = await captureError(service.getProduct(999));
  check(missing instanceof NotFoundError && missing.id === '999', 'getProduct(999) - NotFoundError з id');

  const found = await service.getProduct(1);
  check(found.title === products[0]?.title, 'getProduct(1) повертає товар');

  const broken = createMockService(products, reviews, { ...FAST, failureRate: 1 });
  const failure = await captureError(broken.getProducts());
  check(failure instanceof ServiceError && !(failure instanceof NotFoundError), 'failureRate: 1 - ServiceError, не NotFoundError');

  const seeds = await service.getProductsByCategory('seeds');
  check(seeds.length > 0 && seeds.every((item) => item.category === 'seeds'), 'getProductsByCategory фільтрує категорію');
}

async function checkParse(): Promise<void> {
  const json = JSON.stringify([products[0], { id: 'x' }, null]);
  check(parseList(json, isProduct).length === 1, 'parseList відкидає некоректні елементи');
  check(parseList('{"id":1}', isProduct).length === 0, 'parseList для не-масиву - порожній масив');
  await Promise.resolve();
}

async function checkDetails(): Promise<void> {
  const service = createMockService(products, reviews, FAST);
  const noReviews = {
    ...service,
    getReviews: async (): Promise<never> => {
      await delay(10);
      throw new ServiceError('Відгуки недоступні');
    },
  };
  const data = await loadDetails(noReviews, 1);
  check(data.product.id === 1 && data.reviews === null, 'loadDetails: reviews null, коли відгуки недоступні');
  check(data.related.length <= 3 && data.related.every((item) => item.id !== 1), 'схожі товари без поточного, до трьох');

  const missing = await captureError(loadDetails(service, 999));
  check(missing instanceof NotFoundError, 'loadDetails для неіснуючого товару - NotFoundError');
}

async function checkLatestRequest(): Promise<void> {
  const service = createMockService(products, reviews, FAST);
  const nextSignal = createLatestRequest();
  const first = service.searchProducts('то', nextSignal());
  const second = service.searchProducts('томат', nextSignal());
  const [firstResult, secondResult] = await Promise.allSettled([first, second]);
  check(firstResult.status === 'rejected' && isAbortError(firstResult.reason), 'перший запит скасовано');
  check(secondResult.status === 'fulfilled' && secondResult.value.length === 1, 'другий запит виконано');
}

async function checkOptions(): Promise<void> {
  const debug = readMockOptions('?delay=500&failureRate=0.5');
  check(debug.minDelayMs === 500 && debug.maxDelayMs === 500 && debug.failureRate === 0.5, 'readMockOptions: коректні параметри');
  const wrong = readMockOptions('?delay=abc&failureRate=2');
  check(wrong.minDelayMs === DEFAULT_MOCK_OPTIONS.minDelayMs && wrong.failureRate === 0, 'readMockOptions: некоректні ігноруються');
  await Promise.resolve();
}

async function checkTiming(): Promise<void> {
  const service = createMockService(products, reviews, { ...FAST, minDelayMs: 100, maxDelayMs: 100 });

  let started = performance.now();
  await service.getProduct(1);
  await service.getReviews(1);
  await service.getProductsByCategory('seeds');
  const sequential = performance.now() - started;

  started = performance.now();
  await Promise.all([service.getProduct(1), service.getReviews(1), service.getProductsByCategory('seeds')]);
  const parallel = performance.now() - started;

  console.log(`Послідовно: ${Math.round(sequential)} мс, паралельно: ${Math.round(parallel)} мс`);
  check(parallel * 2 <= sequential, 'паралельно щонайменше вдвічі швидше');
}

await checkDelay();
await checkService();
await checkParse();
await checkDetails();
await checkLatestRequest();
await checkOptions();
await checkTiming();
console.log(`Перевірок пройдено: ${passed}`);
