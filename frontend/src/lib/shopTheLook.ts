/**
 * "Shop the look" on the home page: the FORya team's burgundy womenswear flat lay, rebuilt on a FORya
 * Canvas with every piece identified and priced.
 *
 * Prices are UK prices from the brand or a UK stockist, checked November 2026. The Sportmax blazer is
 * sold out with no UK listing; its price is Mytheresa's €735 converted at Mytheresa's own UK/EU ratio for
 * the Max Mara tank (£295/€270), so treat it as an estimate until confirmed.
 *
 * Layout: percentages of a 4:5 canvas. `x`/`y` = top-left corner, `w` = width; height follows from the
 * cut-out's own aspect `ratio`, so pieces sit side by side without overlapping. `depth` sets how far a
 * piece drifts when the pointer moves over the canvas. `colour` is the piece's main colour, used for its
 * share of the total.
 */
export type LookPiece = {
  id: string;
  brand: string;
  name: string;
  /** what it is, in a word, for sentences */
  kind: string;
  price: number;
  src: string;
  ratio: number;
  x: number;
  y: number;
  w: number;
  depth: number;
  colour: string;
  alt: string;
};

const W = '/images/looks/women/';

export const SHOP_THE_LOOK = {
  moment: 'Dinner in Mayfair',
  when: 'Thu · 8pm · 9°',
  note: 'burgundy, head to toe',
  pieces: [
    { id: 'blazer', kind: 'blazer', brand: 'Sportmax', name: 'Cocco double-breasted blazer', price: 805, src: W + 'blazer.webp', ratio: 0.669, x: 3, y: 3, w: 40, depth: 0.6, colour: '#5a2229', alt: 'Burgundy double-breasted wool-blend blazer' },
    { id: 'tank', kind: 'tank top', brand: 'Max Mara', name: 'Ribbed-knit tank top', price: 295, src: W + 'tank.webp', ratio: 0.542, x: 46.5, y: 10.5, w: 20.5, depth: 1, colour: '#ece6dc', alt: 'White ribbed scoop-neck tank top' },
    { id: 'earrings', kind: 'earrings', brand: 'Messika', name: 'Move Uno pavé earrings, pink gold', price: 4160, src: W + 'earrings.webp', ratio: 1.103, x: 72, y: 3.5, w: 21, depth: 1.6, colour: '#d9ab98', alt: 'Pink gold pavé diamond earrings with a moving diamond' },
    { id: 'jeans', kind: 'jeans', brand: 'FRAME', name: 'Le High Flare jeans', price: 255, src: W + 'jeans.webp', ratio: 0.323, x: 70.5, y: 23, w: 24.5, depth: 0.7, colour: '#1f2a44', alt: 'Dark-wash high-rise flared jeans' },
    { id: 'bag', kind: 'bag', brand: 'Dior', name: 'Small Lady D-Joy bag, cherry red patent', price: 3800, src: W + 'bag.webp', ratio: 1.078, x: 5, y: 53.5, w: 30, depth: 1.3, colour: '#6b2a36', alt: 'Cherry red patent Cannage top-handle bag with D.I.O.R. charms' },
    { id: 'watch', kind: 'watch', brand: 'Longines', name: 'Mini DolceVita, pink dial, diamonds', price: 3450, src: W + 'watch.webp', ratio: 0.362, x: 46.5, y: 49, w: 11, depth: 1.8, colour: '#e6c4bd', alt: 'Rectangular diamond-set watch with a pink dial and pink strap' },
    { id: 'loafers', kind: 'loafers', brand: 'Loro Piana', name: 'Summer Charms Walk suede loafers', price: 825, src: W + 'loafers.webp', ratio: 2.286, x: 7, y: 79, w: 47, depth: 1.1, colour: '#7a3034', alt: 'Burgundy suede loafers with a gold charm and white soles' },
  ] satisfies LookPiece[],
};
