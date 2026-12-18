/**
 * Читання значень FormData. get() повертає FormDataEntryValue | null,
 * тобто string | File | null: поле може бути полем вибору файла або
 * бути відсутнім. String(data.get(...)) перетворив би null на 'null',
 * а файл - на '[object File]', і компілятор цього не помітив би, бо
 * String приймає будь-що. Тому кожен варіант обробляється явно.
 * Функції працюють з FormData, а не з формою, тож перевіряються в Node.js.
 */

/** Текст поля або '' для відсутнього поля чи файла. */
export function readText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

/** Усі текстові значення групи (прапорці з одним name). */
export function readAllText(data: FormData, name: string): string[] {
  return data.getAll(name).filter((value) => typeof value === 'string');
}

/**
 * Число з поля або null: для порожнього рядка, рядка з пробілів і
 * нечислового рядка. Number('') дав би 0, а Number('abc') - NaN.
 */
export function parseOptionalNumber(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '') {
    return null;
  }
  const number = Number(trimmed);
  return Number.isFinite(number) ? number : null;
}
