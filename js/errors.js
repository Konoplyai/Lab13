/**
 * Власні класи помилок сервісу даних. Код, що обробляє помилку, має
 * розуміти, що сталося: сервіс недоступний (можна спробувати ще раз),
 * товару не існує (повтор нічого не дасть) чи операцію скасовано
 * (показувати нічого не потрібно).
 *
 * Поля оголошено окремо від конструктора: скорочений запис
 * constructor(readonly id: ...) генерує код і заборонений erasableSyntaxOnly.
 */
export class ServiceError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'ServiceError';
    }
}
export class NotFoundError extends ServiceError {
    id;
    constructor(id) {
        super(`Товар «${id}» не знайдено`);
        this.name = 'NotFoundError';
        this.id = id;
    }
}
/**
 * Скасування або тайм-аут: DOMException з ім'ям AbortError (abort() без
 * причини) або TimeoutError (AbortSignal.timeout). Це не збій сервісу.
 */
export function isAbortError(error) {
    return error instanceof DOMException
        && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
//# sourceMappingURL=errors.js.map