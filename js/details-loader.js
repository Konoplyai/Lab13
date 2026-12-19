export const RELATED_PRICE_RANGE = 0.3;
export const RELATED_LIMIT = 3;
/** Ціна other відрізняється від base не більше ніж на range (частка). */
export function isPriceClose(base, other, range = RELATED_PRICE_RANGE) {
    return Math.abs(other - base) <= base * range;
}
/** До трьох схожих товарів без поточного. Чиста функція. */
export function pickRelated(product, sameCategory) {
    return sameCategory
        .filter((other) => other.id !== product.id && isPriceClose(product.price, other.price))
        .slice(0, RELATED_LIMIT);
}
/**
 * Товар обов'язковий, відгуки - ні, тому Promise.allSettled: збій
 * відгуків не заважає показати товар. Помилку обов'язкового запиту
 * функція кидає далі без змін - що показати, вирішує сторінка.
 */
export async function loadDetails(service, id, signal) {
    const [productResult, reviewsResult] = await Promise.allSettled([
        service.getProduct(id, signal),
        service.getReviews(id, signal),
    ]);
    if (productResult.status === 'rejected') {
        throw productResult.reason;
    }
    const product = productResult.value;
    const sameCategory = await service.getProductsByCategory(product.category, signal);
    return {
        product,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related: pickRelated(product, sameCategory),
    };
}
//# sourceMappingURL=details-loader.js.map