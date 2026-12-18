/**
 * Власні правила валідації - чисті функції типу Validator:
 * (value, context) → текст помилки або порожній рядок. Не звертаються
 * до DOM і не викликають new Date(): сьогоднішня дата, наявні товари,
 * значення інших полів і обмеження самого поля приходять у context.
 */
import { normalize } from './collection.js';
import { CHAR_FORMS, pluralize } from './format.js';
/** Текстове значення поля; прапорець і група прапорців текстом не є. */
function asText(value) {
    return typeof value === 'string' ? value : '';
}
/** Текст після нормалізації: без пробілів по краях, кілька пробілів - один. */
export function normalizeText(value) {
    return value.trim().replace(/\s+/g, ' ');
}
/** Назва не повторює наявну (з урахуванням регістру й пробілів); товар, що редагується, - не дублікат. */
export const validateTitleUnique = (value, context) => {
    const needle = normalize(normalizeText(asText(value)));
    if (needle === '') {
        return '';
    }
    const duplicate = context.items.some((item) => item.id !== context.currentId && normalize(item.title) === needle);
    return duplicate ? 'Товар з такою назвою вже є в каталозі. Додайте уточнення: сорт, об\'єм чи кількість.' : '';
};
/**
 * Довжина після обрізання пробілів не менша за minlength поля (атрибут рахує
 * й пробіли). Межа береться з атрибута поля (context.constraints), а не
 * записується в правилі вдруге: джерело обмеження одне - розмітка.
 */
export const validateTrimmedLength = (value, context) => {
    const text = asText(value);
    const min = context.constraints.minLength;
    if (min <= 0 || text === '') {
        return '';
    }
    const length = normalizeText(text).length;
    return length < min
        ? `Введіть щонайменше ${min} ${pluralize(min, CHAR_FORMS)} без урахування пробілів (зараз ${length})`
        : '';
};
/** Дата надходження не пізніше за сьогодні (сьогодні передається в контексті). */
export const validateNotInFuture = (value, context) => {
    const date = asText(value);
    return date !== '' && date > context.today
        ? 'Дата надходження не може бути в майбутньому'
        : '';
};
/**
 * Залежність «наявність - кількість»: товар «Є в наявності» має бути на
 * складі (кількість більше 0), а товар без позначки - мати кількість 0.
 * Помилку показуємо біля кількості: її користувач і виправляє.
 */
export const validateStockMatchesAvailability = (value, context) => {
    const text = asText(value);
    if (text === '') {
        return '';
    }
    const stock = Number(text);
    const inStock = context.values.inStock === true;
    if (inStock && stock === 0) {
        return 'Товар позначено «Є в наявності», тож кількість на складі має бути більше 0';
    }
    if (!inStock && stock > 0) {
        return `На складі ${stock} шт.: позначте «Є в наявності» або вкажіть кількість 0`;
    }
    return '';
};
/** Залежність «ціна до знижки - ціна»: необов'язкова стара ціна має бути більшою за поточну. */
export const validateOldPriceAbovePrice = (value, context) => {
    const oldPrice = asText(value);
    const price = asText(context.values.price);
    if (oldPrice === '' || price === '') {
        return '';
    }
    return Number(oldPrice) <= Number(price)
        ? 'Ціна до знижки має бути більшою за поточну ціну'
        : '';
};
/** Група прапорців: позначено щонайменше один варіант (value - масив позначених значень). */
export const validateAtLeastOne = (value) => (Array.isArray(value) && value.length > 0 ? '' : 'Оберіть щонайменше один сезон');
/**
 * Правила форми товару за атрибутами name полів. satisfies перевіряє, що
 * кожен ключ - поле моделі NewProduct: описка в ключі стає помилкою
 * компіляції, а не правилом, яке мовчки ніколи не спрацьовує.
 */
export const PRODUCT_RULES = {
    title: [validateTrimmedLength, validateTitleUnique],
    price: [],
    oldPrice: [validateOldPriceAbovePrice],
    stock: [validateStockMatchesAvailability],
    addedAt: [validateNotInFuture],
    imageAlt: [validateTrimmedLength],
    summary: [validateTrimmedLength],
    description: [validateTrimmedLength],
    seasons: [validateAtLeastOne],
};
/** Залежні поля: після зміни ключа повторно перевіряються поля зі списку. */
export const PRODUCT_DEPENDENCIES = {
    inStock: ['stock'],
    price: ['oldPrice'],
};
/** Правила форми відгуку: ключі - поля моделі Review. */
export const REVIEW_RULES = {
    comment: [validateTrimmedLength],
};
//# sourceMappingURL=validators.js.map