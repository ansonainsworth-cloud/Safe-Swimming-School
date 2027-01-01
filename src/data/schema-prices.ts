import { CATALOG, type ItemId } from '../../functions/_lib/prices';

type Json = null | string | number | boolean | Json[] | { [key: string]: Json };

const OFFER_ITEM_IDS: Record<string, ItemId> = {
  '8-Lesson Package': 'pkg-8',
  '8 lessons': 'pkg-8',
  '8 Private Lessons (30 min)': 'pkg-8',
  '12-Lesson Package': 'pkg-12',
  '12 lessons': 'pkg-12',
  '12 Private Lessons (30 min)': 'pkg-12',
  '20-Lesson Package': 'pkg-20',
  '20 lessons': 'pkg-20',
  '20 Private Lessons (30 min)': 'pkg-20',
  'Single lesson': 'trial',
  'Annual Registration': 'registration-annual',
  Registration: 'registration-annual',
};

const catalogById = new Map(CATALOG.map((item) => [item.id, item]));

export function catalogPrice(id: ItemId): string {
  const item = catalogById.get(id);
  if (!item) throw new Error(`Unknown catalog item: ${id}`);
  return (item.priceCents / 100).toFixed(2);
}

function walk(node: Json, visit: (record: { [key: string]: Json }) => void) {
  if (Array.isArray(node)) {
    node.forEach((item) => walk(item, visit));
    return;
  }
  if (!node || typeof node !== 'object') return;
  visit(node);
  Object.values(node).forEach((value) => walk(value, visit));
}

/** Stamp lesson Offer prices from the same catalog the cart and checkout use. */
export function withCatalogPrices(raw: string): string {
  const data = JSON.parse(raw) as Json;
  walk(data, (record) => {
    if (record['@type'] === 'Offer' && typeof record.name === 'string') {
      const id = OFFER_ITEM_IDS[record.name];
      if (id) record.price = catalogPrice(id);
    }
  });
  return JSON.stringify(data);
}
