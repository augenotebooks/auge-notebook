import { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, XCircle } from 'lucide-react';

type ConfirmState = 'loading' | 'confirmed' | 'pending' | 'error';

interface CheckoutReturnViewProps {
  onNavigatePath: (path: string) => void;
  onClearCart: () => void;
}

// Tela de retorno do pagamento online (InfinitePay Checkout Integrado).
// O cliente volta para /?pagamento=concluido&order_nsu=...&slug=...&transaction_nsu=...
// e esta tela confirma o pagamento no servidor (/api/checkout/confirm), que por
// sua vez confere com a InfinitePay pelo payment_check. "Pagamento confirmado"
// só aparece quando o servidor confirma paid:true.
export function CheckoutReturnView({
  onNavigatePath,
  onClearCart,
}: CheckoutReturnViewProps) {
  const [state, setState] = useState<ConfirmState>('loading');
  const [orderNsu, setOrderNsu] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const checkPayment = async () => {
    const params = new URLSearchParams(window.location.search);
    const order_nsu = params.get('order_nsu') ?? '';
    const slug = params.get('slug') ?? '';
    const transaction_nsu = params.get('transaction_nsu') ?? '';
    setOrderNsu(order_nsu);
    if (!order_nsu || !slug || !transaction_nsu) {
      setState('error');
      setErrorMessage(
        'Não foi possível identificar este pedido. Se você pagou, fale com a equipe AUGE pelo WhatsApp informando o comprovante.'
      );
      return;
    }
    setState('loading');
    try {
      const res = await fetch(
        `/api/checkout/confirm?order_nsu=${encodeURIComponent(order_nsu)}&slug=${encodeURIComponent(slug)}&transaction_nsu=${encodeURIComponent(transaction_nsu)}`
      );
      const data = (await res.json().catch(() => null)) as {
        paid?: boolean;
        error?: string;
      } | null;
      if (res.ok && data?.paid) {
        setState('confirmed');
        onClearCart();
      } else if (res.ok) {
        setState('pending');
      } else {
        setState('error');
        setErrorMessage(
          data?.error || 'Não foi possível confirmar o pagamento agora.'
        );
      }
    } catch {
      setState('error');
      setErrorMessage(
        'Falha de conexão ao confirmar o pagamento. Tente verificar novamente.'
      );
    }
  };

  useEffect(() => {
    void checkPayment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-[720px] flex-col items-center justify-center px-4 py-16 text-center">
      {state === 'loading' && (
        <>
          <Clock3
            className="h-12 w-12 animate-pulse text-[#00a8f3]"
            aria-hidden="true"
          />
          <h1 className="mt-5 font-display text-[28px] font-semibold text-white">
            Confirmando seu pagamento...
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#86868b]">
            Estamos conferindo com a InfinitePay. Só um instante.
          </p>
        </>
      )}

      {state === 'confirmed' && (
        <>
          <CheckCircle2
            className="h-12 w-12 text-emerald-400"
            aria-hidden="true"
          />
          <h1 className="mt-5 font-display text-[28px] font-semibold text-white">
            Pagamento confirmado
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#cbd5e1]">
            Obrigado pela compra! Seu pedido foi confirmado e a equipe AUGE
            Notebooks vai entrar em contato para combinar a entrega ou
            retirada em Brasília/DF.
          </p>
          {orderNsu && (
            <p className="mt-3 font-mono text-[12.5px] text-[#94a3b8]">
              Pedido {orderNsu}
            </p>
          )}
          <button
            type="button"
            onClick={() => onNavigatePath('/loja')}
            className="mt-7 rounded-full bg-[#0071e3] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
          >
            Voltar à loja
          </button>
        </>
      )}

      {state === 'pending' && (
        <>
          <Clock3 className="h-12 w-12 text-[#fbbf24]" aria-hidden="true" />
          <h1 className="mt-5 font-display text-[28px] font-semibold text-white">
            Aguardando confirmação do pagamento
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#cbd5e1]">
            Ainda não recebemos a confirmação da InfinitePay. Se você já
            pagou, aguarde alguns instantes e verifique novamente — pagamentos
            por Pix podem levar um pouco para compensar.
          </p>
          {orderNsu && (
            <p className="mt-3 font-mono text-[12.5px] text-[#94a3b8]">
              Pedido {orderNsu}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void checkPayment()}
              className="rounded-full bg-[#0071e3] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
            >
              Verificar novamente
            </button>
            <button
              type="button"
              onClick={() => onNavigatePath('/loja')}
              className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-white/[0.1]"
            >
              Voltar à loja
            </button>
          </div>
        </>
      )}

      {state === 'error' && (
        <>
          <XCircle className="h-12 w-12 text-red-400" aria-hidden="true" />
          <h1 className="mt-5 font-display text-[28px] font-semibold text-white">
            Não conseguimos confirmar o pagamento
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#cbd5e1]">
            {errorMessage}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void checkPayment()}
              className="rounded-full bg-[#0071e3] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
            >
              Tentar novamente
            </button>
            <button
              type="button"
              onClick={() => onNavigatePath('/loja')}
              className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-white/[0.1]"
            >
              Voltar à loja
            </button>
          </div>
        </>
      )}
    </main>
  );
}
