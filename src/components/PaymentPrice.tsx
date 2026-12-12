import { money, paymentPrices } from '../data/paymentPricing';

export function PaymentPrice({ fullPrice }: { fullPrice: number }) {
  const { base, pix, card } = paymentPrices(fullPrice);
  if (!base) return <p>Sob consulta</p>;
  const installment = Math.floor(card / 18);
  const last = card - installment * 17;
  return (
    <div className="space-y-1 tabular-nums">
      <p className="text-sm">de <s>{money(base)}</s> por</p>
      <p className="font-display text-xl font-semibold text-[#005a9d] dark:text-[#7dd3fc]">{money(pix)}</p>
      <p className="text-sm">à vista no Pix (15% OFF)</p>
      <p className="text-xs">ou em até 18x com juros no cartão</p>
      <p className="text-xs">{last === installment ? `18x de ${money(installment)}` : `17x de ${money(installment)} + última de ${money(last)}`} · Total {money(card)}</p>
    </div>
  );
}
