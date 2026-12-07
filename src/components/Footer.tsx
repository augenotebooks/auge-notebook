import { buildWhatsAppLink } from '../data/storeCatalog';
import {
  getCategoryPath,
  getProductPath,
  isModifiedMouseEvent,
  ROUTE_PATHS,
} from '../utils/navigation';

interface FooterProps {
  onNavigatePath?: (path: string) => void;
}

export function Footer({ onNavigatePath }: FooterProps) {
  const spaNav = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isModifiedMouseEvent(e) || !onNavigatePath) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#05070b] text-[#a1a1a6] px-4 sm:px-6 py-12 sm:py-16">
      <div className="mx-auto max-w-[1380px]">
        {/* Official Brand Emblem */}
        <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4 sm:gap-6 border-b border-white/[0.08] pb-6 sm:pb-8">
          <a
            href={ROUTE_PATHS.home}
            onClick={spaNav(ROUTE_PATHS.home)}
            aria-label="AUGE Notebooks — Início"
          >
            <img
              src="/assets/aistudio/image_1c16017f.png"
              alt="AUGE Notebooks"
              className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_0_12px_rgba(0,168,243,0.28)]"
            />
          </a>
          <p className="hidden sm:block text-[13px] text-[#86868b]">
            Brasília / DF · Compra Segura ·{' '}
            <a
              href={buildWhatsAppLink(
                'Olá, equipe AUGE Notebooks! Gostaria de falar com um consultor.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#00a8f3] hover:underline"
            >
              Atendimento via WhatsApp
            </a>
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
                <a
                  href={ROUTE_PATHS.store}
                  onClick={spaNav(ROUTE_PATHS.store)}
                  className="hover:text-white hover:underline"
                >
                  Todos os itens
                </a>
              </li>
              <li>
                <a
                  href={getCategoryPath('notebooks')}
                  onClick={spaNav(getCategoryPath('notebooks'))}
                  className="hover:text-white hover:underline"
                >
                  Notebooks
                </a>
              </li>
              <li>
                <a
                  href={getCategoryPath('macbook')}
                  onClick={spaNav(getCategoryPath('macbook'))}
                  className="hover:text-white hover:underline"
                >
                  Apple / MacBook
                </a>
              </li>
              <li>
                <a
                  href={getCategoryPath('computadores')}
                  onClick={spaNav(getCategoryPath('computadores'))}
                  className="hover:text-white hover:underline"
                >
                  Computadores
                </a>
              </li>
              <li>
                <a
                  href={getCategoryPath('monitores')}
                  onClick={spaNav(getCategoryPath('monitores'))}
                  className="hover:text-white hover:underline"
                >
                  Monitores &amp; Smart TVs
                </a>
              </li>
              <li>
                <a
                  href={getCategoryPath('impressoras')}
                  onClick={spaNav(getCategoryPath('impressoras'))}
                  className="hover:text-white hover:underline"
                >
                  Impressoras &amp; Acessórios
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#f5f5f7]">Destaques em Estoque</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <a
                  href={getProductPath('asus-vivobook-15')}
                  onClick={spaNav(getProductPath('asus-vivobook-15'))}
                  className="hover:text-white hover:underline"
                >
                  ASUS Vivobook 15 (Lote 10 un.)
                </a>
              </li>
              <li>
                <a
                  href={getCategoryPath('macbook')}
                  onClick={spaNav(getCategoryPath('macbook'))}
                  className="hover:text-white hover:underline"
                >
                  MacBook Air M5 &amp; M3
                </a>
              </li>
              <li>
                <a
                  href={getCategoryPath('gamer')}
                  onClick={spaNav(getCategoryPath('gamer'))}
                  className="hover:text-white hover:underline"
                >
                  Dell G15 5515 &amp; PC Xeon
                </a>
              </li>
              <li>
                <a
                  href={getCategoryPath('celulares')}
                  onClick={spaNav(getCategoryPath('celulares'))}
                  className="hover:text-white hover:underline"
                >
                  Galaxy S26 Ultra &amp; iPhone 15 Pro Max
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#f5f5f7]">Serviços</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <a
                  href={ROUTE_PATHS.assistance}
                  onClick={spaNav(ROUTE_PATHS.assistance)}
                  className="hover:text-white hover:underline"
                >
                  Assistência Técnica Especializada
                </a>
              </li>
              <li>
                <a
                  href={ROUTE_PATHS.tradeIn}
                  onClick={spaNav(ROUTE_PATHS.tradeIn)}
                  className="hover:text-white hover:underline"
                >
                  Compramos seu Notebook
                </a>
              </li>
              <li>
                <a
                  href={ROUTE_PATHS.tradeIn}
                  onClick={spaNav(ROUTE_PATHS.tradeIn)}
                  className="hover:text-white hover:underline"
                >
                  Retirada em Brasília / DF
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#f5f5f7]">Navegação</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <a
                  href={ROUTE_PATHS.home}
                  onClick={spaNav(ROUTE_PATHS.home)}
                  className="hover:text-white hover:underline"
                >
                  Início
                </a>
              </li>
              <li>
                <a
                  href={ROUTE_PATHS.store}
                  onClick={spaNav(ROUTE_PATHS.store)}
                  className="hover:text-white hover:underline"
                >
                  Loja
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="hover:text-white hover:underline text-left"
                >
                  Voltar ao topo
                </button>
              </li>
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
