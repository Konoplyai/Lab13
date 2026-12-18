/**
 * Дії користувача в картках каталогу. Один делегований обробник на
 * списку обробляє клацання на кнопках усіх карток, зокрема тих, що
 * з'являться після наступних рендерів. Стан зберігається в атрибутах
 * ARIA, які розуміють і CSS, і програми екранного доступу.
 */
import { requireElement } from './dom.js';

/** Дії в картці - значення атрибута data-action; тип CardAction виводиться з масиву. */
export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;

/** 'favorite' | 'toggle-description' */
export type CardAction = (typeof CARD_ACTIONS)[number];

/** Що робить точка входу після натискання «У вибране». */
export type FavoriteToggleHandler = (id: number, pressed: boolean) => void;

/** dataset.action має тип string | undefined: атрибута може не бути. */
export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

/** Перемикає aria-pressed кнопки «У вибране», повертає новий стан. */
export function toggleFavorite(button: HTMLButtonElement): boolean {
  const pressed = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!pressed));
  return !pressed;
}

/** Показує або ховає повний опис картки й змінює текст кнопки. */
export function toggleDescription(button: HTMLButtonElement, card: HTMLElement): boolean {
  const description = requireElement('.product-card__description', HTMLParagraphElement, card);
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  description.hidden = expanded;
  requireElement('.product-card__toggle-text', HTMLSpanElement, button).textContent =
    expanded ? 'Показати опис' : 'Сховати опис';
  return !expanded;
}

/** Кількість карток у списку, позначених «у вибраному». */
export function countFavorites(list: ParentNode): number {
  return list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
}

/** Вичерпна обробка дій: пропущений case - помилка компіляції. */
function runAction(
  action: CardAction,
  button: HTMLButtonElement,
  card: HTMLElement,
  onFavoriteToggle: FavoriteToggleHandler,
): void {
  switch (action) {
    case 'favorite': {
      const pressed = toggleFavorite(button);
      const id = Number(card.dataset.id ?? '');
      if (Number.isInteger(id)) {
        onFavoriteToggle(id, pressed);
      }
      break;
    }
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

/**
 * Делегований обробник клацань у списку каталогу. event.target має тип
 * EventTarget | null, тому звужується перевіркою instanceof Element, а
 * кнопка - instanceof HTMLButtonElement. Список передається параметром
 * (замість event.currentTarget, що теж EventTarget | null), тож його тип точний.
 */
export function handleCatalogClick(
  event: MouseEvent,
  list: HTMLElement,
  onFavoriteToggle: FavoriteToggleHandler,
): void {
  if (!(event.target instanceof Element)) {
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
    return;
  }
  const card = button.closest('.product-card');
  const action = button.dataset.action;
  if (!(card instanceof HTMLElement) || !isCardAction(action)) {
    return;
  }
  runAction(action, button, card, onFavoriteToggle);
}
