import { formatBRLDecimal } from './storeCatalog';

export const money = (cents: number) => formatBRLDecimal(cents / 100);

export function paymentPrices(fullPrice: number) {
  const base = Number.isFinite(fullPrice) && fullPrice > 0 ? Math.round(fullPrice * 100) : 0;
  return { base, pix: Math.round(base * 85 / 100), card: Math.round(base * 1119 / 1000) };
}

export function paymentSummary(fullPrice: number, quantity = 1) {
  const { base, pix, card } = paymentPrices(fullPrice);
  return base ? `Pix: ${money(pix * quantity)} (15% OFF) | Cartão: ${money(card * quantity)} em até 18x com juros` : 'Sob consulta';
}
