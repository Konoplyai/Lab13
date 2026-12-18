/** Ключі сортування - значення <option> у формі; тип SortKey виводиться з масиву. */
export const SORT_KEYS = [
    'title-asc', 'price-asc', 'price-desc', 'date-desc',
];
/** Початковий стан - збігається з початковими значеннями полів у розмітці. */
export const DEFAULT_STATE = Object.freeze({
    query: '',
    category: 'all',
    inStock: false,
    sort: 'title-asc',
});
//# sourceMappingURL=filter-state.js.map