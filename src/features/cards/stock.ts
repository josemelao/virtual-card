/**
 * Mini banco de fotos gratuitas (Unsplash, créditos em public/samples/CREDITS.md).
 * O lojista pode aplicar uma dessas fotos como capa ou foto de item; o servidor
 * copia e processa o arquivo para a pasta privada do cartão, como num upload normal.
 */
export type StockUsage = 'cover' | 'item';

export interface StockPhoto {
  id: string;
  label: string;
  /** Nome do arquivo em public/samples. */
  file: string;
  usages: StockUsage[];
  creditUrl: string;
}

export const STOCK_PHOTOS: StockPhoto[] = [
  { id: 'capa-beleza', label: 'Beleza', file: 'beauty-cover.jpg', usages: ['cover'], creditUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e' },
  { id: 'capa-servicos', label: 'Serviços', file: 'services-cover.jpg', usages: ['cover'], creditUrl: 'https://images.unsplash.com/photo-1625047509248-ec889cbff17f' },
  { id: 'capa-alimentacao', label: 'Alimentação', file: 'food-cover.jpg', usages: ['cover'], creditUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349' },
  { id: 'capa-cafe', label: 'Café', file: 'food-coffee.jpg', usages: ['cover', 'item'], creditUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93' },
  { id: 'item-alongamento', label: 'Alongamento', file: 'beauty-hands.jpg', usages: ['item'], creditUrl: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc' },
  { id: 'item-unhas', label: 'Unhas', file: 'beauty-nails.jpg', usages: ['item'], creditUrl: 'https://images.unsplash.com/photo-1607779097040-26e80aa78e66' },
  { id: 'item-maquiagem', label: 'Maquiagem', file: 'beauty-makeup.jpg', usages: ['item'], creditUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348' },
  { id: 'item-hamburguer', label: 'Hambúrguer', file: 'food-burger.jpg', usages: ['item'], creditUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd' },
  { id: 'item-pizza', label: 'Pizza', file: 'food-pizza.jpg', usages: ['item'], creditUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591' },
  { id: 'item-bebida', label: 'Bebida', file: 'food-drink.jpg', usages: ['item'], creditUrl: 'https://images.unsplash.com/photo-1497534446932-c925b458314e' },
  { id: 'item-cafe', label: 'Café', file: 'food-coffee.jpg', usages: ['item'], creditUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93' },
  { id: 'item-motor', label: 'Motor', file: 'services-engine.jpg', usages: ['item'], creditUrl: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3' },
];

export function stockPhotosFor(usage: StockUsage): StockPhoto[] {
  return STOCK_PHOTOS.filter((photo) => photo.usages.includes(usage));
}

export function getStockPhoto(id: string): StockPhoto | undefined {
  return STOCK_PHOTOS.find((photo) => photo.id === id);
}
