/**
 * Відкладений виклик: callback виконується, лише коли між викликами
 * минуло delayMs мілісекунд. timerId живе в замиканні повернутої функції,
 * тож кожен новий виклик скасовує попередній таймер і запускає новий.
 *
 * Параметр типу Args - кортеж типів параметрів переданої функції, тож
 * результат має ті самі параметри: debounce((state: FilterState) => …)
 * повертає (state: FilterState) => void. Тип таймера - ReturnType від
 * setTimeout: число в браузері й об'єкт у Node.js.
 */
export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
): (...args: Args) => void {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  return (...args: Args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => callback(...args), delayMs);
  };
}
