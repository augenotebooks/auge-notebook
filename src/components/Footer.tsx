import { ProductCategory } from '../data/storeCatalog';

interface FooterProps {
  onNavigateHome?: () => void;
  onSelectCategory?: (category: ProductCategory) => void;
  onOpenShowcase?: () => void;
  onOpenTradeIn?: () => void;
  onOpenAssistance?: () => void;
  onOpenAdmin?: () => void;
}

export function Footer({
  onNavigateHome,
  onSelectCategory,
  onOpenShowcase,
  onOpenTradeIn,
  onOpenAssistance,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#05070b] text-[#a1a1a6] px-4 sm:px-6 py-12 sm:py-16">
      <div className="mx-auto max-w-[1380px]">
        {/* Official Brand Emblem */}
        <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4 sm:gap-6 border-b border-white/[0.08] pb-6 sm:pb-8">
          <img
            src="/assets/aistudio/image_1c16017f.png"
            alt="AUGE Notebooks"
            className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_0_12px_rgba(0,168,243,0.28)]"
          />
          <p className="hidden sm:block text-[13px] text-[#86868b]">
            Brasília / DF · Compra Segura · Retirada na Loja · Suporte Especializado
          </p>
        </div>

        {/* Legal / Technical Footnotes */}
        <div className="space-y-2.5 border-b border-white/[0.08] pb-8 text-[12px] leading-[1.5] text-[#86868b]">
          <p>
            * Os valores promocionais anunciados no Pix são válidos para pagamento à vista com confirmação junto à equipe AUGE.
          </p>
          <p>
            ** Preços de atacado aplicáveis conforme disponibilidade do lote vigente (ex.: ASUS Vivobook 15 em lote de 10 unidades).
          </p>
          <p>
            1. Disponibilidade, ciclos de bateria, assistência técnica e condições de retirada presencial em Brasília confirmados diretamente via WhatsApp.
          </p>
        </div>

        {/* Directory Columns */}
        <div className="grid grid-cols-2 gap-8 py-10 sm:grid-cols-4 text-[12px]">
          <div>
            <h3 className="font-semibold text-[#f5f5f7]">Categorias</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('all')}
                  className="hover:text-white hover:underline text-left"
                >
                  Todos os itens
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('notebooks')}
                  className="hover:text-white hover:underline text-left"
                >
                  Notebooks
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('macbook')}
                  className="hover:text-white hover:underline text-left"
                >
                  Apple / MacBook
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('computadores')}
                  className="hover:text-white hover:underline text-left"
                >
                  Computadores
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('monitores')}
                  className="hover:text-white hover:underline text-left"
                >
                  Monitores &amp; Smart TVs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('impressoras')}
                  className="hover:text-white hover:underline text-left"
                >
                  Impressoras &amp; Acessórios
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#f5f5f7]">Destaques em Estoque</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onOpenShowcase}
                  className="hover:text-white hover:underline text-left"
                >
                  ASUS Vivobook 15 (Lote 10 un.)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('macbook')}
                  className="hover:text-white hover:underline text-left"
                >
                  MacBook Air M5 &amp; M3
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('gamer')}
                  className="hover:text-white hover:underline text-left"
                >
                  Dell G15 5515 &amp; PC Xeon
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.('celulares')}
                  className="hover:text-white hover:underline text-left"
                >
                  Galaxy S26 Ultra &amp; iPhone 15 Pro Max
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#f5f5f7]">Serviços</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onOpenAssistance}
                  className="hover:text-white hover:underline text-left"
                >
                  Assistência Técnica Especializada
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTradeIn}
                  className="hover:text-white hover:underline text-left"
                >
                  Compramos seu Notebook
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTradeIn}
                  className="hover:text-white hover:underline text-left"
                >
                  Retirada em Brasília / DF
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#f5f5f7]">Navegação</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="hover:text-white hover:underline text-left"
                >
                  Loja
                </button>
              </li>
              <li>
                <a href="#hero" className="hover:text-white hover:underline">
                  Voltar ao topo
                </a>
              </li>
              {onOpenAdmin && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="hover:text-white hover:underline text-left"
                  >
                    Painel de Controle
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/[0.08] pt-6 text-[12px] text-[#86868b] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AUGE Notebooks Brasil. Todos os direitos reservados.</p>
          <p>Brasília / DF · Estoque atualizado com a equipe</p>
        </div>
      </div>
    </footer>
  );
}
