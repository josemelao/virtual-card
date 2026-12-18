/**
 * Banco de fotos gratuitas (Unsplash, créditos em public/samples/CREDITS.md).
 * O lojista pode aplicar uma dessas fotos como capa ou foto de item; o servidor
 * copia e processa o arquivo para a pasta privada do cartão, como num upload normal.
 */
export type StockUsage = 'cover' | 'item';
export type StockTheme = 'beleza' | 'servicos' | 'alimentacao' | 'outros';

export const STOCK_THEMES: { id: StockTheme; label: string }[] = [
  { id: 'beleza', label: 'Beleza' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'alimentacao', label: 'Alimentação' },
  { id: 'outros', label: 'Outros' },
];

export interface StockPhoto {
  id: string;
  label: string;
  /** Nome do arquivo em public/samples. */
  file: string;
  theme: StockTheme;
  usages: StockUsage[];
  creditUrl: string;
}

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const STOCK_PHOTOS: StockPhoto[] = [
  // Beleza
  { id: 'capa-beleza', label: 'Beleza', file: 'beauty-cover.jpg', theme: 'beleza', usages: ['cover'], creditUrl: unsplash('1522337360788-8b13dee7a37e') },
  { id: 'item-alongamento', label: 'Alongamento', file: 'beauty-hands.jpg', theme: 'beleza', usages: ['item'], creditUrl: unsplash('1610992015732-2449b76344bc') },
  { id: 'item-unhas', label: 'Unhas', file: 'beauty-nails.jpg', theme: 'beleza', usages: ['item'], creditUrl: unsplash('1607779097040-26e80aa78e66') },
  { id: 'item-maquiagem', label: 'Maquiagem', file: 'beauty-makeup.jpg', theme: 'beleza', usages: ['item'], creditUrl: unsplash('1596462502278-27bfdc403348') },
  { id: 'stock-barbearia', label: 'Barbearia', file: 'stock-barbearia.jpg', theme: 'beleza', usages: ['cover', 'item'], creditUrl: unsplash('1503951914875-452162b0f3f1') },
  { id: 'stock-cabelo', label: 'Salão de cabelo', file: 'stock-cabelo.jpg', theme: 'beleza', usages: ['cover', 'item'], creditUrl: unsplash('1560066984-138dadb4c035') },
  { id: 'stock-manicure', label: 'Manicure', file: 'stock-unhas-extra.jpg', theme: 'beleza', usages: ['item'], creditUrl: unsplash('1604654894610-df63bc536371') },

  // Serviços
  { id: 'capa-servicos', label: 'Serviços', file: 'services-cover.jpg', theme: 'servicos', usages: ['cover'], creditUrl: unsplash('1625047509248-ec889cbff17f') },
  { id: 'item-motor', label: 'Motor', file: 'services-engine.jpg', theme: 'servicos', usages: ['item'], creditUrl: unsplash('1486262715619-67b85e0b08d3') },
  { id: 'stock-oficina', label: 'Oficina', file: 'stock-oficina.jpg', theme: 'servicos', usages: ['cover', 'item'], creditUrl: unsplash('1487754180451-c456f719a1fc') },
  { id: 'stock-limpeza', label: 'Limpeza', file: 'stock-limpeza.jpg', theme: 'servicos', usages: ['cover', 'item'], creditUrl: unsplash('1581578731548-c64695cc6952') },
  { id: 'stock-academia', label: 'Academia', file: 'stock-academia.jpg', theme: 'servicos', usages: ['cover', 'item'], creditUrl: unsplash('1534438327276-14e5300c3a48') },
  { id: 'stock-pet', label: 'Pet', file: 'stock-pet.jpg', theme: 'servicos', usages: ['cover', 'item'], creditUrl: unsplash('1543466835-00a7907e9de1') },

  // Alimentação
  { id: 'capa-alimentacao', label: 'Alimentação', file: 'food-cover.jpg', theme: 'alimentacao', usages: ['cover'], creditUrl: unsplash('1550547660-d9450f859349') },
  { id: 'capa-cafe', label: 'Café', file: 'food-coffee.jpg', theme: 'alimentacao', usages: ['cover', 'item'], creditUrl: unsplash('1509042239860-f550ce710b93') },
  { id: 'item-hamburguer', label: 'Hambúrguer', file: 'food-burger.jpg', theme: 'alimentacao', usages: ['item'], creditUrl: unsplash('1568901346375-23c9450c58cd') },
  { id: 'item-pizza', label: 'Pizza', file: 'food-pizza.jpg', theme: 'alimentacao', usages: ['item'], creditUrl: unsplash('1513104890138-7c749659a591') },
  { id: 'item-bebida', label: 'Bebida', file: 'food-drink.jpg', theme: 'alimentacao', usages: ['item'], creditUrl: unsplash('1497534446932-c925b458314e') },
  { id: 'stock-bolo', label: 'Bolo', file: 'stock-bolo.jpg', theme: 'alimentacao', usages: ['cover', 'item'], creditUrl: unsplash('1578985545062-69928b1d9587') },
  { id: 'stock-cafeteria', label: 'Cafeteria', file: 'stock-cafeteria.jpg', theme: 'alimentacao', usages: ['cover', 'item'], creditUrl: unsplash('1554118811-1e0d58224f24') },
  { id: 'stock-cafe-coado', label: 'Café coado', file: 'stock-cafe-coado.jpg', theme: 'alimentacao', usages: ['cover', 'item'], creditUrl: unsplash('1495474472287-4d71bcdd2085') },
  { id: 'stock-salada', label: 'Salada', file: 'stock-salada.jpg', theme: 'alimentacao', usages: ['cover', 'item'], creditUrl: unsplash('1512621776951-a57141f2eefd') },
  { id: 'stock-pizza-extra', label: 'Pizza artesanal', file: 'stock-pizza-extra.jpg', theme: 'alimentacao', usages: ['item'], creditUrl: unsplash('1565299624946-b28f40a0ae38') },

  // Outros
  { id: 'stock-moda', label: 'Moda', file: 'stock-moda.jpg', theme: 'outros', usages: ['cover', 'item'], creditUrl: unsplash('1441986300917-64674bd600d8') },
  { id: 'stock-flores', label: 'Flores', file: 'stock-flores.jpg', theme: 'outros', usages: ['cover', 'item'], creditUrl: unsplash('1490750967868-88aa4486c946') },
];

export function stockPhotosFor(usage: StockUsage, theme?: StockTheme | 'todos'): StockPhoto[] {
  return STOCK_PHOTOS.filter((photo) => photo.usages.includes(usage) && (!theme || theme === 'todos' || photo.theme === theme));
}

export function getStockPhoto(id: string): StockPhoto | undefined {
  return STOCK_PHOTOS.find((photo) => photo.id === id);
}
