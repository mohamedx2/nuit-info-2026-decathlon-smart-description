import socksRaw from '../data/chaussettes.json' with { type: 'json' };
import bikeRaw from '../data/velo.json' with { type: 'json' };
import { normalizeProduct } from './normalize.ts';
import type { RawDecathlonProduct } from './raw-product.ts';
import type { Product } from './product.model.ts';

/** Add new Decathlon products here (drop the raw JSON in src/data/). */
const RAW_PRODUCTS = [socksRaw, bikeRaw] as unknown as RawDecathlonProduct[];

export const PRODUCTS: Product[] = RAW_PRODUCTS.map(normalizeProduct);

export const SOCKS_ID = '300219';
export const GRAVEL_BIKE_ID = '342976';

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
