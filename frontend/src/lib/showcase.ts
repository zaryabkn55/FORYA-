import { img } from './imagery';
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

/**
 * Step 03 ("Pay the right price") keeps the Fendi Leather Shoulder Bag, with the prices the site
 * already showed for it. Each offer carries the retailer's square logo mark.
 */
export const STEP_PIECE: Product = {
  id: 'showcase-fendi-leather-shoulder-bag',
  sku: 'FEN-LTH-BAG-CRM',
  brand: 'Fendi',
  name: 'Leather Shoulder Bag',
  category: 'Bags',
  tier: 'Aspirational',
  price: 2450,
  colorName: 'Cream',
  material: 'Calf leather',
  imageUrl: img('shoulderBag'),
  weather: ['warm', 'mild', 'cold'],
};

const stepOffers: PriceCheck['offers'] = [
  { retailer: 'The RealReal', logo: '/images/retailers/the-realreal.webp', kind: 'resale', condition: 'Pre-owned', price: 994, delivery: '' },
  { retailer: 'Vestiaire Collective', logo: '/images/retailers/vestiaire-collective.webp', kind: 'resale', condition: 'Pre-owned', price: 1057, delivery: '' },
  { retailer: 'Harrods', logo: '/images/retailers/harrods.webp', kind: 'retail', condition: 'New', price: 2267, delivery: '' },
  { retailer: 'Fendi', logo: '/images/retailers/fendi.webp', kind: 'retail', condition: 'New', price: 2450, delivery: '' },
];

export const STEP_CHECK: PriceCheck = {
  productId: STEP_PIECE.id,
  verdict: 'good',
  typicalLow: 2267,
  typicalHigh: 2450,
  best: stepOffers[0],
  offers: stepOffers,
  illustrative: false,
};
