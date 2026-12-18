/**
 * Дата для контексту валідації. Правила її не обчислюють (вони чисті),
 * її формує точка входу й передає в контексті.
 */
/** Місцева дата у форматі РРРР-ММ-ДД (як значення input type="date"). */
export function todayIso(now) {
    const pad = (number) => String(number).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
//# sourceMappingURL=dates.js.map