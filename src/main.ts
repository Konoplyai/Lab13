/**
 * Точка входу сторінки каталогу: знаходить елементи, зберігає стан,
 * реєструє обробники й викликає функції інших модулів. Сторінка завжди
 * відповідає формулі: відображення = render(applyFilters(дані, стан)).
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { formatFavoritesCount, formatFoundCount } from './format.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { renderStats } from './stats.js';
import { debounce } from './debounce.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';
import {
  buildFilterUrl,
  describeEmptyResult,
  getFilterControls,
  parseFilterState,
  readFilterState,
  writeFilterState,
} from './filters.js';

const SEARCH_DELAY_MS = 250;
const NO_PRODUCTS_MESSAGE = 'У каталозі поки немає товарів.';

const form = requireElement('#filters-form', HTMLFormElement);
const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#product-card-template', HTMLTemplateElement);
const foundCount = requireElement('#catalog-count', HTMLParagraphElement);
const statsList = requireElement('#stats-list', HTMLDListElement);
const favoritesCounter = requireElement('#favorites-counter', HTMLParagraphElement);
const controls = getFilterControls(form);

// Стан інтерфейсу - один об'єкт; початкове значення - з адреси (або DEFAULT_STATE)
let state: FilterState = parseFilterState(window.location.search);
const favorites = new Set<number>();
writeFilterState(controls, state);

/** Єдина функція оновлення: обробка даних за станом і повний рендер. */
function update(): void {
  const items = applyFilters(products, state);
  const hasProducts = products.length > 0;
  renderCatalog(items, list, template, window.location.href, {
    favorites,
    query: state.query,
    // Якщо товарів немає взагалі, скидати фільтри безглуздо - повідомлення без кнопки
    emptyMessage: hasProducts ? describeEmptyResult(state) : NO_PRODUCTS_MESSAGE,
    resetFormId: hasProducts ? form.id : null,
  });
  renderStats(statsList, calculateStats(items), countByCategory(items));
  foundCount.textContent = formatFoundCount(items.length);
  window.history.replaceState(null, '', buildFilterUrl(state, window.location.href));
}

function setState(nextState: FilterState): void {
  state = nextState;
  update();
}

function applyForm(): void {
  setState(readFilterState(new FormData(form)));
}

function handleFavoriteToggle(id: number, pressed: boolean): void {
  if (pressed) {
    favorites.add(id);
  } else {
    favorites.delete(id);
  }
  favoritesCounter.textContent = formatFavoritesCount(favorites.size);
}

// Пошук - з відкладенням, щоб не перебудовувати каталог на кожен символ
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
  const resetFromEmptyState = list.contains(document.activeElement);
  setState({ ...DEFAULT_STATE });
  // Кнопка скидання в порожньому стані зникла разом зі старим рендером:
  // повертаємо фокус у поле пошуку, а не губимо його на <body>
  if (resetFromEmptyState) {
    controls.query.focus();
  }
});

list.addEventListener('click', (event) => handleCatalogClick(event, list, handleFavoriteToggle));

update();
