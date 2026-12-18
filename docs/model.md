# Словник полів моделі «Товар» (Product)

Ці назви - значення атрибута `name` у формах. Без змін вони використовуються в JavaScript-валідації (ЛР 10), в інтерфейсах TypeScript (ЛР 11, `src/types/`) і в ключах JSON під час обміну з API.

Стовпець «Тип TypeScript» - тип поля в інтерфейсі `Product` (`src/types/product.ts`). Обов'язковість, межі й формати типами не виражаються: вони лишаються в атрибутах форми й правилах валідації. Для нового товару, у якого ще немає `id`, використовується похідний тип `NewProduct = Omit<Product, 'id'>`.

| Поле (`name`) | Зміст | Тип даних | Тип TypeScript | Елемент керування | Обмеження |
|---|---|---|---|---|---|
| `id` | ідентифікатор товару | ціле число | `readonly id: number` | `input type="hidden"` | лише у формі редагування; призначає сервер |
| `title` | назва товару | рядок | `string` | `input type="text"` | `required`, `minlength="3"`, `maxlength="80"` |
| `sku` | артикул | рядок | `string` | `input type="text"` | `required`, `pattern="[A-Z]{2}-[0-9]{4}"` (дві латинські великі літери, дефіс, чотири цифри, напр. `NS-0001`), `maxlength="7"` |
| `category` | категорія | рядок-перелік | `Category` (з масиву `CATEGORIES`) | `select` | `required`; значення: `seeds`, `seedlings`, `soil`, `tools`, `watering`, `greenhouse` (з ЛР 9; поки без товарів) |
| `price` | ціна, ₴ | дробове число | `number` | `input type="number"` | `required`, `min="1"`, `max="50000"`, `step="0.01"` |
| `stock` | кількість на складі, шт. | ціле число | `number` | `input type="number"` | `required`, `min="0"`, `max="10000"`, `step="1"` |
| `addedAt` | дата надходження | дата (ISO `РРРР-ММ-ДД`) | `string` | `input type="date"` | `required`, `min="2020-01-01"`, `max="2026-12-31"` |
| `image` | зображення | файл | `string` (назва файлу в даних) | `input type="file"` | `accept="image/jpeg,image/png,image/webp"`; обов'язкове лише під час додавання |
| `description` | опис | рядок | `string` | `textarea` | `required`, `minlength="20"`, `maxlength="500"` |
| `inStock` | є в наявності | логічне | `boolean` | `input type="checkbox" value="true"` | без обмежень; невідмічений прапорець не надсилається (означає `false`) |

### Поля, додані в ЛР 8 (дані каталогу в `src/data.ts`)

У формах цих полів спершу не було: їх заповнює розробник у модулі даних, а з ЛР 14-15 вони надходитимуть з API.

| Поле | Зміст | Тип даних | Тип TypeScript | Обмеження |
|---|---|---|---|---|
| `image` | у даних - назва файлу зображення без розміру й розширення, напр. `tomato-seeds`; скрипт будує з неї `images/products/tomato-seeds-400.jpg` і `-800.jpg` | рядок | `string` | латинські малі літери, цифри й дефіс |
| `imageAlt` | альтернативний текст зображення: що на ньому зображено, а не назва товару | рядок | `string` | обов'язкове, до 150 символів |
| `priceUnit` | уточнення до ціни: за що вона (`за пакет (0,2 г)`, `за мішок`) | рядок або відсутнє | `string \| null` | `null` - ціна без уточнення (з ЛР 11 замість порожнього рядка) |
| `summary` | короткий опис для картки каталогу (одне речення) | рядок | `string` | до 80 символів |
| `specs` | додаткові характеристики для сторінки деталей | масив об'єктів `{ name, value }` | `readonly ProductSpec[]` | `name` і `value` - непорожні рядки |
| `packages` | фасування для таблиці на сторінці деталей | масив об'єктів `{ label, contents, price }` | `readonly ProductPackage[]` | `label` - назва фасування, `contents` - вміст (`≈ 50 насінин`, `10 л`), `price` - ціна, ₴, як у полі `price` |

Вкладені інтерфейси: `ProductSpec { name: string; value: string }`, `ProductPackage { label: string; contents: string; price: number }`.

### Поля, додані в ЛР 10 (форма адміністратора)

| Поле | Зміст | Тип даних | Тип TypeScript | Обмеження |
|---|---|---|---|---|
| `oldPrice` | ціна до знижки, ₴ | дробове число або відсутнє | `number \| null` | необов'язкове; `min="1"`, `max="50000"`, `step="0.01"`; більша за `price`; `null` - товар без знижки |
| `seasons` | сезони посадки або використання | масив рядків-переліку | `readonly Season[]` (з масиву `SEASONS`) | хоча б одне значення з `spring`, `summer`, `autumn`, `winter` |
| `imageAlt`, `summary`, `priceUnit` | додано у форму адміністратора (з ЛР 8 були лише в даних) | рядок | див. вище | див. таблицю правил нижче |

### Стан фільтрів каталогу (`src/types/filter-state.ts`)

| Поле (`name`) | Тип TypeScript | Значення за замовчуванням (`DEFAULT_STATE`) |
|---|---|---|
| `query` | `string` | `''` |
| `category` | `Category \| 'all'` | `'all'` |
| `inStock` | `boolean` | `false` |
| `sort` | `SortKey` (з масиву `SORT_KEYS`: `title-asc`, `price-asc`, `price-desc`, `date-desc`) | `'title-asc'` |

## Правила валідації форми товару (ЛР 10)

Вбудовані обмеження записані в розмітці (працюють і без JavaScript), власні правила - чисті функції в `src/validators.ts` (об'єкт `PRODUCT_RULES`). Повідомлення для вбудованих помилок формуються з атрибутів поля в `src/messages.js`.

| Поле (`name`) | Вбудовані обмеження (HTML) | Власні правила (JS) |
|---|---|---|
| `title` | `required`, `minlength="3"`, `maxlength="80"` | довжина після `trim` не менша за `minlength`; унікальність серед товарів каталогу з урахуванням регістру й пробілів (товар, що редагується, не дублікат) |
| `sku` | `required`, `pattern="[A-Z]{2}-[0-9]{4}"`, `maxlength="7"` | - (повідомлення пояснює формат: `data-pattern-message`) |
| `category` | `required` (`select`) | - |
| `price` | `required`, `min="1"`, `max="50000"`, `step="0.01"` | після зміни повторно перевіряється `oldPrice` |
| `oldPrice` | `min="1"`, `max="50000"`, `step="0.01"` | якщо заповнено - більша за `price` (залежність між полями) |
| `stock` | `required`, `min="0"`, `max="10000"`, `step="1"` | залежність від `inStock`: «Є в наявності» - кількість більше 0, без позначки - 0 |
| `addedAt` | `required`, `min="2020-01-01"`, `max="2026-12-31"` | не пізніше сьогодні (дата передається в контексті) |
| `image` | `accept="image/jpeg,image/png,image/webp"`, `required` лише під час додавання | - |
| `imageAlt` | `required`, `minlength="5"`, `maxlength="150"` | довжина після `trim` |
| `summary` | `required`, `minlength="10"`, `maxlength="80"` | довжина після `trim` |
| `priceUnit` | `maxlength="40"` | - (порожнє значення стає `null`) |
| `description` | `required`, `minlength="20"`, `maxlength="500"` | довжина після `trim` |
| `seasons` | - (`required` на прапорцях вимагав би позначити кожен) | хоча б один позначений прапорець групи |
| `inStock` | - | після зміни повторно перевіряється `stock` |

## Правила валідації форми відгуку (ЛР 10)

| Поле | Вбудовані обмеження | Власні правила |
|---|---|---|
| `email` | `required`, `type="email"` | - (повідомлення для порожнього й неправильного формату) |
| `phone` | `type="tel"`, `pattern="\+380[0-9]{9}"` | перевіряється лише заповнене (так працює `pattern`) |
| `rating` | `required` на першому перемикачі групи | помилка «Оберіть оцінку» біля групи |
| `comment` | `required`, `minlength="10"`, `maxlength="1000"` | довжина після `trim` |
| `agree` | `required` | повідомлення пояснює, на що потрібна згода |

## Форма відгуку (Review)

Інтерфейс `Review` (`src/types/review.ts`). Порожні необов'язкові текстові поля - `null`.

| Поле (`name`) | Зміст | Тип даних | Тип TypeScript | Елемент керування | Обмеження |
|---|---|---|---|---|---|
| `productId` | товар, до якого відгук | ціле число | `number` | `input type="hidden"` | - |
| `authorName` | ім'я | рядок або відсутнє | `string \| null` | `input type="text"` | `maxlength="60"`, `autocomplete="name"` |
| `email` | пошта | рядок | `string` | `input type="email"` | `required`, `autocomplete="email"` |
| `phone` | телефон | рядок або відсутнє | `string \| null` | `input type="tel"` | необов'язкове, `pattern="\+380[0-9]{9}"`, `autocomplete="tel"` |
| `rating` | оцінка | ціле 1-5 | `Rating` (з масиву `RATINGS`: `1 \| 2 \| 3 \| 4 \| 5`) | 5 × `input type="radio"` | `required` |
| `growingPlace` | де вирощували | рядок або відсутнє | `string \| null` | `input type="text"` + `datalist` | `maxlength="40"` |
| `comment` | коментар | рядок | `string` | `textarea` | `required`, `minlength="10"`, `maxlength="1000"` |
| `agree` | згода з правилами | логічне | `boolean` | `input type="checkbox" value="true"` | `required` |
