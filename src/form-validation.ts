/**
 * Перевірка й показ помилок форми. Поле спершу перевіряється вбудованим
 * станом validity (Constraint Validation API), потім власними правилами.
 * Помилка правила записується через setCustomValidity, тож form.checkValidity()
 * і :user-invalid узгоджені з показаним текстом. Перед кожною перевіркою
 * власне повідомлення очищується, інакше поле лишалося б некоректним назавжди.
 */
import { getNativeMessage } from './messages.js';
import { getFields, getMaxLength, getMinLength, isFormField } from './form-fields.js';
import type { FormField } from './form-fields.js';
import type { FieldValue, ValidationContext, Validator } from './types/validation.js';

/** Правила за атрибутом name поля. */
export type RuleMap = ReadonlyMap<string, readonly Validator[]>;

/** Залежні поля: після зміни ключа повторно перевіряються поля зі списку. */
export type DependencyMap = ReadonlyMap<string, readonly string[]>;

/** Контекст від точки входу; обмеження самого поля додає validateField. */
export type RuleContext = Omit<ValidationContext, 'constraints'>;

export interface FieldError {
  field: FormField;
  message: string;
}

/**
 * Об'єкт правил (PRODUCT_RULES) має конкретні ключі, а field.name - довільний
 * рядок, тож RULES[field.name] не компілюється (TS7053). Об'єкт один раз
 * перетворюється на Map, а get чесно повертає undefined для невідомого ключа.
 */
export function toLookup<V>(record: { readonly [key: string]: V }): ReadonlyMap<string, V> {
  return new Map(Object.entries(record));
}

export function getRules(rules: RuleMap, name: string): readonly Validator[] {
  return rules.get(name) ?? [];
}

/** Усі елементи групи з тим самим name (перемикачі, група прапорців) або саме поле. */
export function getGroupMembers(field: FormField): FormField[] {
  const control = field.form?.elements.namedItem(field.name);
  return control instanceof RadioNodeList ? Array.from(control).filter(isFormField) : [field];
}

function isGroup(field: FormField): boolean {
  return getGroupMembers(field).length > 1;
}

/** Поле за атрибутом name; для групи - перший її елемент. */
export function findField(form: HTMLFormElement, name: string): FormField | null {
  const control = form.elements.namedItem(name);
  const field = control instanceof RadioNodeList ? control[0] : control;
  return isFormField(field) ? field : null;
}

/**
 * Елемент для тексту помилки: біля групи (fieldset) або під полем (id поля + '-error').
 * Поле без власних правил і обмежень (прапорець «Є в наявності») його не має - null.
 */
export function getErrorElement(field: FormField): HTMLElement | null {
  if (isGroup(field)) {
    const error = field.closest('fieldset')?.querySelector('.form__error');
    return error instanceof HTMLElement ? error : null;
  }
  return field.ownerDocument.getElementById(`${field.id}-error`);
}

/** Підпис поля для зведення: текст <label> або <legend> групи. */
export function getFieldLabel(field: FormField): string {
  const text = isGroup(field)
    ? field.closest('fieldset')?.querySelector('legend')?.textContent
    : field.labels?.[0]?.textContent;
  return (text ?? field.name).replace(/\s*\(обов'язково\)\s*$/, '').trim();
}

/** Поля, які перевіряються: по одному на поле чи групу, без прихованих і вимкнених. */
export function getValidatableFields(form: HTMLFormElement): FormField[] {
  const seen = new Set<string>();
  return getFields(form).filter((field) => {
    if (field.type === 'hidden' || field.disabled || field.name === '' || seen.has(field.name)) {
      return false;
    }
    seen.add(field.name);
    return true;
  });
}

/** Значення поля для власних правил: для групи прапорців - масив позначених значень. */
function getRuleValue(field: FormField): FieldValue {
  const members = getGroupMembers(field);
  if (members.length > 1 && field.type === 'checkbox') {
    return members
      .filter((member) => member instanceof HTMLInputElement && member.checked)
      .map((member) => member.value);
  }
  return field.value;
}

/**
 * Перевіряє поле й повертає текст першої помилки або ''. Нічого не показує:
 * лише встановлює стан validity (setCustomValidity) для власних правил.
 */
export function validateField(field: FormField, rules: RuleMap, context: RuleContext): string {
  const members = getGroupMembers(field);
  members.forEach((member) => member.setCustomValidity(''));
  const nativeMessage = getNativeMessage(field);
  if (nativeMessage !== '') {
    return nativeMessage;
  }
  const ruleContext: ValidationContext = {
    ...context,
    constraints: { minLength: getMinLength(field), maxLength: getMaxLength(field) },
  };
  for (const rule of getRules(rules, field.name)) {
    const message = rule(getRuleValue(field), ruleContext);
    if (message !== '') {
      (members[0] ?? field).setCustomValidity(message);
      return message;
    }
  }
  return '';
}

/** Показ помилки: текст через textContent і aria-invalid="true" на полі чи кожному елементі групи. */
export function showFieldError(field: FormField, message: string): void {
  const errorElement = getErrorElement(field);
  if (errorElement !== null) {
    errorElement.textContent = message;
  }
  getGroupMembers(field).forEach((member) => member.setAttribute('aria-invalid', 'true'));
}

/** Зняття помилки: очищений текст і прибрана позначка aria-invalid. */
export function clearFieldError(field: FormField): void {
  const errorElement = getErrorElement(field);
  if (errorElement !== null) {
    errorElement.textContent = '';
  }
  getGroupMembers(field).forEach((member) => member.removeAttribute('aria-invalid'));
}

/** Чи вже показано помилку для поля (для принципу «швидко зняти»). */
export function hasShownError(field: FormField): boolean {
  return field.getAttribute('aria-invalid') === 'true';
}

/** Перевіряє поле й одразу показує або знімає помилку. */
export function checkField(field: FormField, rules: RuleMap, context: RuleContext): string {
  const message = validateField(field, rules, context);
  if (message === '') {
    clearFieldError(field);
  } else {
    showFieldError(field, message);
  }
  return message;
}

/** Повна перевірка під час надсилання: показує всі помилки, повертає їх список. */
export function validateForm(form: HTMLFormElement, rules: RuleMap, context: RuleContext): FieldError[] {
  return getValidatableFields(form)
    .map((field) => ({ field, message: checkField(field, rules, context) }))
    .filter((result) => result.message !== '');
}

/** Знімає всі показані помилки (після скидання форми). */
export function clearFormErrors(form: HTMLFormElement): void {
  getValidatableFields(form).forEach(clearFieldError);
}

/**
 * Зведення помилок перед формою: заголовок з кількістю й посилання на поля.
 * Порожній список ховає зведення.
 */
export function renderErrorSummary(summary: HTMLElement, errors: readonly FieldError[]): void {
  if (errors.length === 0) {
    summary.hidden = true;
    summary.replaceChildren();
    return;
  }
  const title = document.createElement('h2');
  title.className = 'error-summary__title';
  title.textContent = `У формі є помилки: ${errors.length}`;
  const list = document.createElement('ul');
  list.className = 'error-summary__list';
  list.append(...errors.map(({ field, message }) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${(getGroupMembers(field)[0] ?? field).id}`;
    link.textContent = `${getFieldLabel(field)}: ${message}`;
    item.append(link);
    return item;
  }));
  summary.replaceChildren(title, list);
  summary.hidden = false;
}

/**
 * Посилання зведення переводять фокус на поле (перехід за якорем лише
 * прокручує сторінку). Реєструється один раз на елементі зведення.
 */
export function connectErrorSummary(summary: HTMLElement): void {
  summary.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const link = event.target.closest('a[href^="#"]');
    if (!(link instanceof HTMLAnchorElement)) {
      return;
    }
    const target = summary.ownerDocument.getElementById(link.hash.slice(1));
    if (target !== null) {
      event.preventDefault();
      target.focus();
      target.scrollIntoView({ block: 'center' });
    }
  });
}

/**
 * Помилка, яку знайшла не валідація, а перетворення даних (formDataToItem
 * повернув { ok: false, field }): повідомлення біля поля й фокус на ньому.
 */
export function reportInvalidField(form: HTMLFormElement, name: string, message: string): void {
  const field = findField(form, name);
  if (field !== null) {
    showFieldError(field, message);
    field.focus();
  }
}

/** Перемикачі, прапорці, списки й файли перевіряються за подією change. */
function isChoiceControl(field: FormField): boolean {
  return field instanceof HTMLSelectElement || ['radio', 'checkbox', 'file'].includes(field.type);
}

function isValidatable(field: FormField): boolean {
  return field.type !== 'hidden' && field.name !== '';
}

export interface LiveValidationOptions {
  rules: RuleMap;
  dependencies?: DependencyMap;
  getContext: () => RuleContext; // викликається під час кожної перевірки: значення свіжі
}

/**
 * Перевірка під час роботи з формою - «пізно повідомити, швидко зняти»:
 * input перевіряє лише поле з показаною помилкою; focusout (blur не
 * спливає) - текстове поле; change - перемикачі, прапорці, списки й файли;
 * після зміни поля повторно перевіряються залежні поля з показаною помилкою.
 * event.target має тип EventTarget | null, тому звужується isFormField.
 */
export function connectLiveValidation(form: HTMLFormElement, options: LiveValidationOptions): void {
  const { rules, dependencies = new Map<string, readonly string[]>(), getContext } = options;

  const recheckDependents = (field: FormField): void => {
    for (const name of dependencies.get(field.name) ?? []) {
      const dependent = findField(form, name);
      if (dependent !== null && hasShownError(dependent)) {
        checkField(dependent, rules, getContext());
      }
    }
  };

  form.addEventListener('input', (event) => {
    const field = event.target;
    if (!isFormField(field) || !isValidatable(field) || isChoiceControl(field)) {
      return;
    }
    if (hasShownError(field)) {
      checkField(field, rules, getContext());
    }
    recheckDependents(field);
  });

  form.addEventListener('focusout', (event) => {
    const field = event.target;
    if (isFormField(field) && isValidatable(field) && !isChoiceControl(field)) {
      checkField(field, rules, getContext());
    }
  });

  form.addEventListener('change', (event) => {
    const field = event.target;
    if (!isFormField(field) || !isValidatable(field) || !isChoiceControl(field)) {
      return;
    }
    checkField(getGroupMembers(field)[0] ?? field, rules, getContext());
    recheckDependents(field);
  });
}
