/**
 * Точка входу сторінки каталогу: створює сервіс, знаходить елементи,
 * зберігає стан, реєструє обробники й викликає функції інших модулів.
 * Дані більше не імпортуються сторінкою: їх повертає сервіс із затримкою.
 */
import { products } from './data.js';
import { reviews } from './reviews-data.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { loadCatalog, showItems } from './catalog-loader.js';
import { createLatestRequest } from './latest-request.js';
import type { CatalogRenderOptions, CatalogView } from './catalog-loader.js';
import { requireElement } from './dom.js';
import { handleCatalogClick } from './actions.js';
import { formatFavoritesCount } from './format.js';
import { debounce } from './debounce.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';
import type { Product } from './types/product.js';
import {
  buildFilterUrl,
  getFilterControls,
  parseFilterState,
  readFilterState,
  writeFilterState,
} from './filters.js';

const SEARCH_DELAY_MS = 250;

// Режим налагодження: ?delay=мс і ?failureRate=0..1 в адресі сторінки
const service = createMockService(products, reviews, readMockOptions(window.location.search));
// Кожен новий запит каталогу скасовує попередній
const nextSignal = createLatestRequest();

const form = requireElement('#filters-form', HTMLFormElement);
const favoritesCounter = requireElement('#favorites-counter', HTMLParagraphElement);
const controls = getFilterControls(form);
const view: CatalogView = {
  list: requireElement('#catalog-list', HTMLUListElement),
  template: requireElement('#product-card-template', HTMLTemplateElement),
  status: requireElement('#catalog-count', HTMLParagraphElement),
  statsList: requireElement('#stats-list', HTMLDListElement),
  baseHref: window.location.href,
};

// Стан інтерфейсу - один об'єкт; початкове значення - з адреси (або DEFAULT_STATE)
let state: FilterState = parseFilterState(window.location.search);
// Останній отриманий від сервісу список (результат пошуку)
let loaded: readonly Product[] = [];
const favorites = new Set<number>();
const renderOptions: CatalogRenderOptions = { favorites, resetFormId: form.id };
writeFilterState(controls, state);

function saveUrl(): void {
  window.history.replaceState(null, '', buildFilterUrl(state, window.location.href));
}

/** Новий запит до сервісу: змінився пошуковий запит або скинуто фільтри. */
async function reload(): Promise<void> {
  saveUrl();
  const items = await loadCatalog(service, view, state, renderOptions, nextSignal());
  if (items !== null) {
    loaded = items;
  }
}

/** Категорія, наявність, сортування - без запиту, з уже отриманого списку. */
function rerender(): void {
  saveUrl();
  if (view.list.getAttribute('aria-busy') === 'true') {
    // Відповідь ще не прийшла: новий запит скасує старий і врахує новий стан
    void reload();
    return;
  }
  showItems(view, state, loaded, renderOptions);
}

function applyForm(): void {
  const next = readFilterState(new FormData(form));
  const queryChanged = next.query !== state.query;
  state = next;
  if (queryChanged) {
    void reload();
  } else {
    rerender();
  }
}

function handleFavoriteToggle(id: number, pressed: boolean): void {
  if (pressed) {
    favorites.add(id);
  } else {
    favorites.delete(id);
  }
  favoritesCounter.textContent = formatFavoritesCount(favorites.size);
}

// Пошук - з відкладенням, щоб не надсилати запит на кожен символ
const applySearchLater = debounce(applyForm, SEARCH_DELAY_MS);

form.addEventListener('input', (event) => {
  if (event.target === controls.query) {
    applySearchLater();
  }
});

// Категорія, «Лише в наявності» й сортування - одразу після вибору
form.addEventListener('change', (event) => {
  if (event.target !== controls.query) {
    applyForm();
  }
});

// Enter у полі пошуку надсилає форму: скасовуємо перезавантаження сторінки
form.addEventListener('submit', (event) => {
  event.preventDefault();
  applyForm();
});

// Під час події reset поля ще мають старі значення, тому стан - з константи
form.addEventListener('reset', () => {
  const resetFromEmptyState = view.list.contains(document.activeElement);
  state = { ...DEFAULT_STATE };
  void reload();
  // Кнопка скидання в порожньому стані зникне разом зі старим рендером:
  // повертаємо фокус у поле пошуку, а не губимо його на <body>
  if (resetFromEmptyState) {
    controls.query.focus();
  }
});

view.list.addEventListener('click', (event) => handleCatalogClick(event, view.list, handleFavoriteToggle));

void reload();
