/**
 * Отримання елементів сторінки з перевіркою типу під час виконання.
 */

/**
 * Повертає елемент потрібного типу або одразу кидає помилку з назвою
 * селектора. type - конструктор очікуваного елемента (HTMLFormElement,
 * HTMLTemplateElement…): instanceof перевіряє елемент під час виконання і
 * водночас звужує тип, тож результат має тип T без твердження as.
 * instanceof з null дає false, тому одна перевірка покриває обидва
 * випадки: елемента немає або він не того типу. root - документ, елемент
 * чи фрагмент шаблону, у якому шукати.
 */
export function requireElement<T extends Element>(
  selector: string,
  type: new () => T,
  root: ParentNode = document,
): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
  }
  return element;
}
