import { isRecord } from './local.ts';

export type CartLine = { sku: string; qty: number };

export type Offer = {
  sku: string;
  slug: string;
  name: string;
  capacity: string;
  price: number;
  stock: number;
};

export type BillLine = Omit<Offer, 'slug' | 'stock'> & { qty: number };

export type Buyer = {
  name: string;
  contact: string;
};

export type Bill = {
  id: string;
  issued: string;
  lines: BillLine[];
  /** Optional snapshot of the buyer details typed in the cart. */
  buyer?: Buyer;
};

export function cleanCart(raw: unknown, offers: Offer[]): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const amounts = new Map<string, number>();
  for (const row of raw.slice(0, 200)) {
    if (
      !isRecord(row) ||
      typeof row.sku !== 'string' ||
      typeof row.qty !== 'number' ||
      !Number.isSafeInteger(row.qty) ||
      row.qty < 1
    )
      continue;
    const found = offers.find((value) => value.sku === row.sku);
    if (found && found.stock > 0)
      amounts.set(
        row.sku,
        Math.min((amounts.get(row.sku) || 0) + row.qty, found.stock),
      );
  }
  return Array.from(amounts, ([sku, qty]) => ({ sku, qty }));
}

export function validBuyer(value: unknown): value is Buyer {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    value.name.length <= 80 &&
    typeof value.contact === 'string' &&
    value.contact.length <= 100
  );
}

export function issueBill(
  cart: CartLine[],
  offers: Offer[],
  id: string,
  issued: string,
  buyer?: Buyer,
): Bill {
  const lines = cleanCart(cart, offers).map(({ sku, qty }) => {
    const { name, capacity, price } = offers.find((x) => x.sku === sku)!;
    return { sku, name, capacity, price, qty };
  });
  const bill: Bill = { id, issued, lines };
  if (buyer && validBuyer(buyer) && buyer.name.trim()) {
    bill.buyer = {
      name: buyer.name.trim().slice(0, 80),
      contact: buyer.contact.trim().slice(0, 100),
    };
  }
  return bill;
}

export function validBill(val: unknown): val is Bill {
  if (
    !isRecord(val) ||
    typeof val.id !== 'string' ||
    !/^ST-[A-Z0-9-]{8,45}$/.test(val.id) ||
    typeof val.issued !== 'string' ||
    !Number.isFinite(Date.parse(val.issued)) ||
    !Array.isArray(val.lines) ||
    val.lines.length === 0 ||
    val.lines.length > 120
  )
    return false;
  if (val.buyer !== undefined && !validBuyer(val.buyer)) return false;
  return val.lines.every(
    (line) =>
      isRecord(line) &&
      ['name', 'sku', 'capacity'].every(
        (key) => typeof line[key] === 'string' && (line[key] as string).length <= 150,
      ) &&
      typeof line.qty === 'number' &&
      Number.isSafeInteger(line.qty) &&
      line.qty > 0 &&
      line.qty <= 10000 &&
      typeof line.price === 'number' &&
      Number.isSafeInteger(line.price) &&
      line.price > 0 &&
      line.price <= 1e11,
  );
}

export const billTotal = (bill: Bill) =>
  bill.lines.reduce((sum, line) => sum + line.price * line.qty, 0);
