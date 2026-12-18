/**
 * Перевірка для будь-якого значення: елемента колекції form.elements,
 * event.target (EventTarget | null) чи результату namedItem
 * (RadioNodeList | Element | null).
 */
export function isFormField(element) {
    return element instanceof HTMLInputElement
        || element instanceof HTMLSelectElement
        || element instanceof HTMLTextAreaElement;
}
/** Поля форми без кнопок і <fieldset>, які теж є в form.elements. */
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
/** Мінімальна довжина поля; у <select> властивості minLength немає. */
export function getMinLength(field) {
    return field instanceof HTMLSelectElement ? -1 : field.minLength;
}
export function getMaxLength(field) {
    return field instanceof HTMLSelectElement ? -1 : field.maxLength;
}
//# sourceMappingURL=form-fields.js.map