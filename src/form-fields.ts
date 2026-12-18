/**
 * Поля форми як тип-об'єднання. Спільні властивості всіх трьох типів
 * (name, value, type, validity, setCustomValidity, form, dataset) доступні
 * одразу; решта (minLength, checked, min, max, step) - лише після звуження.
 */
export type FormField =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

/**
 * Перевірка для будь-якого значення: елемента колекції form.elements,
 * event.target (EventTarget | null) чи результату namedItem
 * (RadioNodeList | Element | null).
 */
export function isFormField(element: unknown): element is FormField {
  return element instanceof HTMLInputElement
    || element instanceof HTMLSelectElement
    || element instanceof HTMLTextAreaElement;
}

/** Поля форми без кнопок і <fieldset>, які теж є в form.elements. */
export function getFields(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(isFormField);
}

/** Мінімальна довжина поля; у <select> властивості minLength немає. */
export function getMinLength(field: FormField): number {
  return field instanceof HTMLSelectElement ? -1 : field.minLength;
}

export function getMaxLength(field: FormField): number {
  return field instanceof HTMLSelectElement ? -1 : field.maxLength;
}
