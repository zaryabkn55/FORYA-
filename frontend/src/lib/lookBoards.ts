/**
 * The two looks on the home page ("Shop the look"): a womenswear look and a menswear look, each laid
 * out as a flat lay on a FORya Canvas with the pieces' prices totalled underneath.
 *
 * Positions are percentages of a 4:5 canvas: `x`/`y` = top-left corner, `w` = width. Heights follow
 * from each cut-out's own aspect ratio, so pieces never overlap as long as the boxes below don't.
 *
 * Womenswear: the pieces in the FORya team's burgundy flat lay, identified and priced in November 2026
 * (UK prices from the brand or a UK stockist). The Sportmax blazer is sold out with no UK listing; its
 * price is Mytheresa's €735 converted at Mytheresa's own UK/EU ratio for the Max Mara tank (£295/€270).
 * Menswear: catalogue pieces.
 */
export type BoardPiece = {
  id: string;
  brand: string;
  name: string;
  price: number;
  src: string;
  /** cut-out width / height */
  ratio: number;
  x: number;
  y: number;
  w: number;
  alt: string;
};

export type LookBoard = {
  id: string;
  label: string;
  moment: string;
  note?: string;
  pieces: BoardPiece[];
};

const W = '/images/looks/women/';
const M = '/images/looks/men/';

export const WOMENS_LOOK: LookBoard = {
  id: 'women',
  label: 'Womenswear',
  moment: 'Dinner in Mayfair · Thu 8pm',
  pieces: [
    { id: 'blazer', brand: 'Sportmax', name: 'Cocco double-breasted blazer', price: 805, src: W + 'blazer.webp', ratio: 0.669, x: 3, y: 3, w: 40, alt: 'Burgundy double-breasted wool-blend blazer' },
    { id: 'tank', brand: 'Max Mara', name: 'Ribbed-knit tank top', price: 295, src: W + 'tank.webp', ratio: 0.557, x: 46, y: 11, w: 20.5, alt: 'White ribbed scoop-neck tank top' },
    { id: 'earrings', brand: 'Messika', name: 'Move Uno pavé earrings, pink gold', price: 4160, src: W + 'earrings.webp', ratio: 1.103, x: 72, y: 3.5, w: 21, alt: 'Pink gold pavé diamond earrings with a moving diamond' },
    { id: 'jeans', brand: 'FRAME', name: 'Le High Flare jeans', price: 255, src: W + 'jeans.webp', ratio: 0.324, x: 70.5, y: 23.5, w: 24.5, alt: 'Dark-wash high-rise flared jeans' },
    { id: 'bag', brand: 'Dior', name: 'Small Lady D-Joy bag, cherry red patent', price: 3800, src: W + 'bag.webp', ratio: 1.016, x: 7, y: 51, w: 28, alt: 'Cherry red patent Cannage top-handle bag with D.I.O.R. charms' },
    { id: 'watch', brand: 'Longines', name: 'Mini DolceVita, pink dial, diamonds', price: 3450, src: W + 'watch.webp', ratio: 0.479, x: 47, y: 55, w: 12.5, alt: 'Rectangular diamond-set watch with a pink dial and pink strap' },
    { id: 'loafers', brand: 'Loro Piana', name: 'Summer Charms Walk suede loafers', price: 825, src: W + 'loafers.webp', ratio: 2.07, x: 8, y: 77, w: 40, alt: 'Burgundy suede loafers with a gold charm and white soles' },
  ],
};

export const MENS_LOOK: LookBoard = {
  id: 'men',
  label: 'Menswear',
  moment: 'Wedding in Ibiza · Sat 4pm',
  note: 'linen does the work',
  pieces: [
    { id: 'blazer', brand: 'Zara', name: '100% Linen Suit Blazer', price: 89.99, src: M + 'blazer.webp', ratio: 0.764, x: 3, y: 4, w: 43, alt: 'Sand linen single-breasted blazer' },
    { id: 'shirt', brand: 'Zara', name: '100% Linen Regular Fit Shirt', price: 35.99, src: M + 'shirt.webp', ratio: 0.976, x: 52, y: 4, w: 34, alt: 'White linen shirt' },
    { id: 'trousers', brand: 'Zara', name: '100% Linen Suit Trousers', price: 49.99, src: M + 'trousers.webp', ratio: 0.45, x: 72, y: 37, w: 25, alt: 'Sand pleated linen trousers' },
    { id: 'belt', brand: 'Mango', name: 'Leather Belt', price: 22.99, src: M + 'belt.webp', ratio: 1.071, x: 47, y: 43, w: 22, alt: 'Brown leather belt with a brass buckle' },
    { id: 'loafers', brand: 'Massimo Dutti', name: 'Suede Loafers', price: 119, src: M + 'loafers.webp', ratio: 2.018, x: 6, y: 63, w: 52, alt: 'Chocolate suede loafers with white soles' },
  ],
};

export const LOOK_BOARDS = [WOMENS_LOOK, MENS_LOOK];
