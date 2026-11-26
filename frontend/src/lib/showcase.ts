import type { PriceCheck, Product } from './types';

/**
 * The piece used to show FORya's price check on the home page (step 03 and the Price check section).
 * Real prices for the Valentino Garavani Rockstud Medium Bag, checked by the FORya team in November 2026.
 * Each offer's `logo` is the retailer's square logo mark, shown beside its name.
 */
export const SHOWCASE_PIECE: Product = {
  id: 'showcase-valentino-rockstud-medium',
  sku: 'VAL-ROCKSTUD-MED-PNK',
  brand: 'Valentino Garavani',
  name: 'Rockstud Medium Bag',
  category: 'Bags',
  tier: 'Aspirational',
  price: 2450,
  colorName: 'Pink',
  material: 'Quilted leather',
  imageUrl: '/images/look/rockstud-bag.webp',
  weather: ['warm', 'mild', 'cold'],
};

const offers: PriceCheck['offers'] = [
  { retailer: 'Vestiaire Collective', logo: '/images/retailers/vestiaire-collective.webp', kind: 'resale', condition: 'Pre-owned', price: 1286, delivery: '' },
  { retailer: 'Cettire', logo: '/images/retailers/cettire.webp', kind: 'retail', condition: 'New', price: 1672, delivery: '' },
  { retailer: 'Harrods', logo: '/images/retailers/harrods.webp', kind: 'retail', condition: 'New', price: 2399, delivery: '' },
  { retailer: 'Valentino Garavani', logo: '/images/retailers/valentino-garavani.webp', kind: 'retail', condition: 'New', price: 2450, delivery: '' },
];

export const SHOWCASE_CHECK: PriceCheck = {
  productId: SHOWCASE_PIECE.id,
  verdict: 'good',
  typicalLow: 2399,
  typicalHigh: 2450,
  best: offers[0],
  offers,
  illustrative: false,
};
