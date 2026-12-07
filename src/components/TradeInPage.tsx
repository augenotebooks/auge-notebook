import { ChevronLeft, ChevronRight, ShoppingBag, Wrench } from 'lucide-react';
import {
  isModifiedMouseEvent,
  ROUTE_PATHS,
} from '../utils/navigation';
import { TradeInSection } from './TradeInSection';

interface TradeInPageProps {
  onNavigatePath: (path: string) => void;
}

export function TradeInPage({ onNavigatePath }: TradeInPageProps) {
  return (
    <main className="min-h-screen bg-[#05070b] text-[#f5f5f7]">
      {/* Breadcrumb Bar */}
      <div className="border-b border-white/[0.08] bg-[#080d16]/95 px-4 sm:px-6 py-3.5">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] text-[#86868b] min-w-0">
            <a
              href={ROUTE_PATHS.home}
              onClick={(e) => {
                if (isModifiedMouseEvent(e)) return;
                e.preventDefault();
                onNavigatePath(ROUTE_PATHS.home);
              }}
              className="inline-flex items-center gap-1 font-medium text-[#00a8f3] hover:underline whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Voltar ao início
            </a>
            <span aria-hidden="true">/</span>
            <span className="truncate font-medium text-white">
              Compramos seu notebook
            </span>
          </div>

          <a
            href={ROUTE_PATHS.store}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.store);
            }}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#cbd5e1] hover:text-[#00a8f3] whitespace-nowrap shrink-0"
          >
            Ver loja AUGE
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Existing Free Trade-In Evaluation Form & Brasília Visit Card */}
      <TradeInSection />

      {/* Related Destinations Strip */}
      <section className="border-t border-white/[0.06] bg-[#04060b] px-4 sm:px-6 py-10">
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-4 sm:grid-cols-2">
          <a
            href={ROUTE_PATHS.store}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.store);
            }}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#2b323c] bg-[#0b1018] p-5 transition-colors hover:border-[#0071e3]/70 hover:bg-[#101724]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0071e3]/15 text-[#00a8f3]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[14.5px] font-semibold text-white group-hover:text-[#7dd3fc]">
                  Explorar equipamentos na Loja
                </p>
                <p className="text-[12.5px] text-[#86868b]">
                  Use seu notebook usado como crédito na troca
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#86868b] group-hover:text-white" />
          </a>

          <a
            href={ROUTE_PATHS.assistance}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.assistance);
            }}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#2b323c] bg-[#0b1018] p-5 transition-colors hover:border-[#0071e3]/70 hover:bg-[#101724]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0071e3]/15 text-[#00a8f3]">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[14.5px] font-semibold text-white group-hover:text-[#7dd3fc]">
                  Precisa de reparo ou upgrade?
                </p>
                <p className="text-[12.5px] text-[#86868b]">
                  Conheça nossa Assistência Técnica em Brasília
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#86868b] group-hover:text-white" />
          </a>
        </div>
      </section>
    </main>
  );
}
