/**
 * Скасування застарілих запитів і обмеження часу.
 *
 * createLatestRequest пам'ятає останній AbortController у замиканні (як
 * debounce пам'ятає таймер): кожен новий виклик скасовує попередній
 * запит і повертає сигнал для нового. Так усувається стан гонитви, коли
 * повільна відповідь на «то» перезаписує швидшу відповідь на «томат».
 */
export function createLatestRequest(): () => AbortSignal {
  let controller: AbortController | null = null;
  return () => {
    controller?.abort();
    controller = new AbortController();
    return controller.signal;
  };
}

/**
 * Сигнал, що спрацює або за зовнішнім скасуванням, або після ms
 * мілісекунд (тоді причина - DOMException з ім'ям TimeoutError).
 */
export function withTimeout(signal: AbortSignal, ms: number): AbortSignal {
  return AbortSignal.any([signal, AbortSignal.timeout(ms)]);
}
