/**
 * Повідомлення українською для вбудованих видів помилок (властивості validity).
 * Межі беруться з атрибутів поля (min, max, minLength, maxLength, step),
 * тож повідомлення не розійдеться з обмеженням після зміни розмітки.
 * Особливі тексти поле може задати атрибутами data-missing-message
 * і data-pattern-message.
 */
import { CHAR_FORMS, formatDate, pluralize } from './format.js';
import { getMaxLength, getMinLength } from './form-fields.js';
import type { FormField } from './form-fields.js';

/** Властивості ValidityState, для яких є повідомлення, у порядку перевірки. */
const VALIDITY_KEYS = [
  'valueMissing', 'badInput', 'typeMismatch', 'patternMismatch', 'tooShort',
  'tooLong', 'rangeUnderflow', 'rangeOverflow', 'stepMismatch',
] as const;

type ValidityKey = (typeof VALIDITY_KEYS)[number];

function missingMessage(field: FormField): string {
  const custom = field.dataset.missingMessage;
  if (custom !== undefined && custom !== '') {
    return custom;
  }
  switch (field.type) {
    case 'radio':
      return 'Оберіть один із варіантів';
    case 'checkbox':
      return 'Позначте це поле';
    case 'file':
      return 'Оберіть файл';
    case 'select-one':
      return 'Оберіть значення зі списку';
    default:
      return 'Заповніть це поле';
  }
}

/** Межа для повідомлення: дата - у форматі для людини. */
function formatLimit(field: HTMLInputElement, value: string): string {
  return field.type === 'date' ? formatDate(value) : value;
}

/** min, max і step є лише в полі введення: інші типи звужуються до запасного тексту. */
function rangeMessage(field: FormField, edge: 'min' | 'max'): string {
  if (!(field instanceof HTMLInputElement)) {
    return 'Значення поза допустимими межами';
  }
  const limit = edge === 'min' ? field.min : field.max;
  if (field.type === 'date') {
    return edge === 'min'
      ? `Дата має бути не раніше ${formatLimit(field, limit)}`
      : `Дата має бути не пізніше ${formatLimit(field, limit)}`;
  }
  return edge === 'min' ? `Вкажіть значення не менше ${limit}` : `Вкажіть значення не більше ${limit}`;
}

function stepMessage(field: FormField): string {
  const step = field instanceof HTMLInputElement ? field.step : '';
  if (step === '1' || step === '') {
    return 'Вкажіть ціле число';
  }
  const digits = step.split('.')[1]?.length ?? 0;
  return `Вкажіть значення з кроком ${step} (не більше ${digits} знаків після коми)`;
}

const MESSAGES = {
  valueMissing: missingMessage,
  badInput: (field) => (field.type === 'date' ? 'Введіть повну дату' : 'Введіть число'),
  typeMismatch: (field) => (field.type === 'email'
    ? 'Введіть адресу пошти у форматі name@example.com'
    : 'Введіть значення у правильному форматі'),
  patternMismatch: (field) => field.dataset.patternMessage ?? 'Значення не відповідає потрібному формату',
  tooShort: (field) => {
    const min = getMinLength(field);
    return `Введіть щонайменше ${min} ${pluralize(min, CHAR_FORMS)} (зараз ${field.value.length})`;
  },
  tooLong: (field) => {
    const max = getMaxLength(field);
    return `Введіть не більше ${max} ${pluralize(max, CHAR_FORMS)} (зараз ${field.value.length})`;
  },
  rangeUnderflow: (field) => rangeMessage(field, 'min'),
  rangeOverflow: (field) => rangeMessage(field, 'max'),
  stepMismatch: stepMessage,
} satisfies Record<ValidityKey, (field: FormField) => string>;

/** Повідомлення для першої вбудованої помилки поля або порожній рядок. */
export function getNativeMessage(field: FormField): string {
  const failed = VALIDITY_KEYS.find((key) => field.validity[key]);
  return failed === undefined ? '' : MESSAGES[failed](field);
}
