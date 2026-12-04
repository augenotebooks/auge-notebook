import { ProductCategory } from '../data/storeCatalog';
import { AugeLogo2D } from './AugeLogo2D';

interface FooterProps {
  onNavigateHome?: () => void;
  onSelectCategory?: (category: ProductCategory) => void;
  onOpenShowcase?: () => void;
  onOpenTradeIn?: () => void;
}

export function Footer({
  onNavigateHome,
  onSelectCategory,
  onOpenShowcase,
  onOpenTradeIn,
}: FooterProps) {
  return (
    <footer className="border-t border-black/[0.08] bg-white text-[#424245] dark:border-white/[0.1] dark:bg-black dark:text-[#a1a1a6] px-6 py-16">
      <div className="mx-auto max-w-[1280px]">
        {/* 2D SVG Brand Emblem */}
        <div className="mb-10 flex items-center justify-between gap-6 border-b border-black/[0.08] dark:border-white/[0.08] pb-8">
          <AugeLogo2D className="h-14 w-auto" />
          <p className="hidden sm:block text-[13px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
            Brasília · Estoque verificado · Avaliação gratuita de usados
          </p>
        </div>

        {/* Legal / Technical Footnotes */}
        <div className="space-y-2.5 border-b border-black/[0.08] dark:border-white/[0.08] pb-8 text-[12px] leading-[1.5] text-[#6e6e73] dark:text-[#86868b]">
          <p>
            * Os valores promocionais anunciados no Pix são válidos para pagamento à vista com confirmação junto à equipe AUGE.
          </p>
          <p>
            ** Preços de atacado aplicáveis conforme disponibilidade do lote vigente (ex.: ASUS Vivobook 15 em lote de 10 unidades).
          </p>
          <p>
            1. Disponibilidade, ciclos de bateria e condições de retirada presencial em Brasília confirmados diretamente via WhatsApp.
          </p>
        </div>

        {/* Directory Columns */}
        <div className="grid grid-cols-2 gap-8 py-10 sm:grid-cols-4 text-[12px]">
          <div>
            <h3 className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              Categorias
            </h3>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('all')}
                  className="hover:underline text-left"
                >
                  Todos os itens
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('notebooks')}
                  className="hover:underline text-left"
                >
                  Notebooks
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('macbook')}
                  className="hover:underline text-left"
                >
                  MacBook
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('celulares')}
                  className="hover:underline text-left"
                >
                  Celulares
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('gamer')}
                  className="hover:underline text-left"
                >
                  Gamer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('seminovos')}
                  className="hover:underline text-left"
                >
                  Seminovos
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              Destaques em Estoque
            </h3>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onOpenShowcase}
                  className="hover:underline text-left"
                >
                  ASUS Vivobook 15 (Lote 10 un.)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('macbook')}
                  className="hover:underline text-left"
                >
                  MacBook Air M5 & M3
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('gamer')}
                  className="hover:underline text-left"
                >
                  Dell G15 5515 & PC Xeon
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              Serviços
            </h3>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onOpenTradeIn}
                  className="hover:underline text-left"
                >
                  Compramos seu notebook
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTradeIn}
                  className="hover:underline text-left"
                >
                  A Auge em Brasília
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              Navegação
            </h3>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="hover:underline text-left"
                >
                  Página principal
                </button>
              </li>
              <li>
                <a href="#hero" className="hover:underline">
                  Voltar ao topo
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-black/[0.08] dark:border-white/[0.08] pt-6 text-[12px] text-[#6e6e73] dark:text-[#86868b] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AUGE Notebooks Brasil. Todos os direitos reservados.</p>
          <p>Brasília · Estoque atualizado com a equipe</p>
        </div>
      </div>
    </footer>
  );
}
