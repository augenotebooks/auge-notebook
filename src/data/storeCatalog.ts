import { ASSETS, FinishId, ScreenSize } from './augeCatalog';
import asusVivobookStudioImg from '../assets/images/asus_vivobook_studio_1796412071028.jpg';
import catGamerPcDarkImg from '../assets/images/cat_gamer_pc_dark_1796473593597.jpg';
import catHeadphonesDarkImg from '../assets/images/cat_headphones_dark_1796473593685.jpg';
import catMacbookLidDarkImg from '../assets/images/cat_macbook_lid_dark_1796473593368.jpg';
import catPrinterDarkImg from '../assets/images/cat_printer_dark_1796473593509.jpg';
import catSmartTvDarkImg from '../assets/images/cat_smart_tv_dark_1796473594738.jpg';
import chassisSilverImg from '../assets/images/chassis_silver_profile_1796409513244.jpg';
import dellG15StudioImg from '../assets/images/dell_g15_5515_studio_1796412075101.jpg';
import dellInspironStudioImg from '../assets/images/dell_inspiron_3530_studio.jpg';
import galaxyS26StudioImg from '../assets/images/galaxy_s26_studio_1796412072668.jpg';
import gamerTechHeroImg from '../assets/images/gamer_tech_hero_backdrop_1796413171287.jpg';
import iphone15ProStudioImg from '../assets/images/iphone_15_pro_studio_1796412073323.jpg';
import macbookAirM5StudioImg from '../assets/images/macbook_air_m5_studio_1796412074124.jpg';
import pcXeonStudioImg from '../assets/images/pc_xeon_aquarium_studio_1796412075826.jpg';

import {
  ProductCategory,
  ProductSwatch,
  StoreProduct,
  UsageArea,
} from '../types/catalog';

export type {
  ProductCategory,
  ProductSwatch,
  StoreProduct,
  UsageArea,
};

export interface HeroBannerSlide {
  id: string;
  backdropText: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  priceText: string;
  spotlightTitle: string;
  spotlightDesc: string;
  image: string;
  imageAlt: string;
  productId: string;
  categoryTarget: ProductCategory;
  themeBg: 'dark' | 'light';
}

export interface DockCategoryItem {
  id: string;
  label: string;
  categoryTarget?: ProductCategory;
  action?: 'assistance' | 'trade-in';
  image?: string;
  iconType?: 'assistance' | 'trade-in';
  badge4K?: boolean;
}

export interface ReasonCard {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  detailTitle: string;
  detailBody: string;
  detailBullets: string[];
  visualType: 'card' | 'education' | 'custom' | 'shipping' | 'care';
}

export const WHATSAPP_DISPLAY = '(61) 98487-8344';
export const WHATSAPP_BASE_URL = 'https://wa.me/5561984878344';

export function buildWhatsAppLink(message: string): string {
  return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(message)}`;
}

export const HERO_BANNER_IMAGE =
  '/assets/aistudio/fd3db9ca-64dd-444b-8e3a-bf07995c9e72_fb7168c6.png';

export const HERO_TECH_STAGE_IMAGE = '/assets/aistudio/image_7025c860.png';

export const DOCK_CATEGORIES: DockCategoryItem[] = [
  {
    id: 'dock-notebooks',
    label: 'Notebooks',
    categoryTarget: 'notebooks',
    image: HERO_TECH_STAGE_IMAGE,
  },
  {
    id: 'dock-macbook',
    label: 'MacBook',
    categoryTarget: 'macbook',
    image: catMacbookLidDarkImg,
  },
  {
    id: 'dock-computadores',
    label: 'Computadores',
    categoryTarget: 'computadores',
    image: catGamerPcDarkImg,
  },
  {
    id: 'dock-monitores',
    label: 'Monitores',
    categoryTarget: 'monitores',
    image: ASSETS.displayXdr,
  },
  {
    id: 'dock-impressoras',
    label: 'Impressoras',
    categoryTarget: 'impressoras',
    image: catPrinterDarkImg,
  },
  {
    id: 'dock-smart-tvs',
    label: 'Smart TVs',
    categoryTarget: 'smart-tvs',
    image: catSmartTvDarkImg,
    badge4K: true,
  },
  {
    id: 'dock-acessorios',
    label: 'Acessórios',
    categoryTarget: 'acessorios',
    image: catHeadphonesDarkImg,
  },
  {
    id: 'dock-assistencia',
    label: 'Assistência',
    action: 'assistance',
    iconType: 'assistance',
  },
  {
    id: 'dock-tradein',
    label: 'Compramos seu Notebook',
    action: 'trade-in',
    iconType: 'trade-in',
  },
];

export const CATEGORY_TABS: {
  id: ProductCategory;
  label: string;
  subfolders: string[];
}[] = [
  {
    id: 'all',
    label: 'Todos',
    subfolders: [],
  },
  {
    id: 'notebooks',
    label: 'Notebooks',
    subfolders: ['Lote Novo', 'Apple Silicon', 'Seminovos Revisados', 'Notebooks Gamer'],
  },
  {
    id: 'macbook',
    label: 'MacBook',
    subfolders: ['Apple Silicon'],
  },
  {
    id: 'computadores',
    label: 'Computadores',
    subfolders: ['Desktops Gamer'],
  },
  {
    id: 'gamer',
    label: 'Gamer',
    subfolders: ['Notebooks Gamer', 'Desktops Gamer'],
  },
  {
    id: 'celulares',
    label: 'Celulares',
    subfolders: ['Smartphones Flagship', 'Apple Seminovos'],
  },
  {
    id: 'seminovos',
    label: 'Seminovos',
    subfolders: ['Apple Silicon', 'Apple Seminovos', 'Seminovos Revisados', 'Notebooks Gamer'],
  },
  {
    id: 'monitores',
    label: 'Monitores',
    subfolders: [],
  },
  {
    id: 'impressoras',
    label: 'Impressoras',
    subfolders: [],
  },
  {
    id: 'smart-tvs',
    label: 'Smart TVs',
    subfolders: [],
  },
  {
    id: 'acessorios',
    label: 'Acessórios',
    subfolders: [],
  },
];

export const USAGE_AREAS: { id: UsageArea; label: string }[] = [
  { id: 'all', label: 'Todas as áreas' },
  { id: 'trabalho', label: 'Produtividade & Trabalho' },
  { id: 'edicao', label: 'Criação & Portabilidade' },
  { id: 'gamer', label: 'Jogos & Performance' },
  { id: 'mobilidade', label: 'Smartphones & Mobilidade' },
];

export const HERO_BANNER_SLIDES: HeroBannerSlide[] = [
  {
    id: 'banner-gamer-auge',
    backdropText: 'GAMER & TECH',
    eyebrow: 'Área Gamer & Alta Performance',
    title: 'Poder Gamer em Nova Dimensão.',
    subtitle:
      'Setups refrigerados a líquido, placas dedicadas RX 5500 XT e notebooks Dell G15 com curadoria técnica em Brasília.',
    priceText: 'PC Xeon RX 5500 XT R$ 1.999,99 · Dell G15 5515 R$ 3.749,99 no Pix',
    spotlightTitle: 'Linha Gamer Pronta Entrega',
    spotlightDesc: 'Compare setups gamer e preço de revenda no Pix.',
    image: gamerTechHeroImg,
    imageAlt: 'Setup de tecnologia gamer com gabinete refrigerado a líquido, notebook e monitor curvo sob luz azul atmosférica',
    productId: 'dell-g15-5515',
    categoryTarget: 'gamer',
    themeBg: 'dark',
  },
  {
    id: 'banner-vivobook-lote',
    backdropText: 'ASUS VIVOBOOK',
    eyebrow: 'Novo · Lote com 10 unidades disponíveis',
    title: 'ASUS Vivobook 15.',
    subtitle:
      'Ryzen 7 5825U, 8 GB RAM, SSD 512 GB NVMe e tela 15,6” Full HD antirreflexo para produtividade e empresas.',
    priceText: 'R$ 3.499,99 no varejo · R$ 2.999,99 no atacado',
    spotlightTitle: 'Lote Varejo e Atacado',
    spotlightDesc: '10 unidades novas disponíveis para retirada imediata.',
    image: ASSETS.heroBlack,
    imageAlt: 'Notebook profissional aberto em estúdio com iluminação cinematográfica',
    productId: 'asus-vivobook-15',
    categoryTarget: 'notebooks',
    themeBg: 'dark',
  },
  {
    id: 'banner-macbook-air',
    backdropText: 'APPLE SILICON',
    eyebrow: 'Seminovos Apple Silicon · Saúde verificada',
    title: 'MacBook Air M5 e M3.',
    subtitle:
      'Modelos Midnight e Prata com ciclos mínimos, garantia ativa e condição especial para pagamento no Pix.',
    priceText: 'R$ 5.800,00 no Pix (M3) · R$ 7.999,00 no Pix (M5)',
    spotlightTitle: '5 a 50 ciclos de bateria',
    spotlightDesc: 'MacBooks seminovos revisados com transparência total.',
    image: ASSETS.workstationDark,
    imageAlt: 'Estação de criação com notebook ultrafino em ambiente escuro',
    productId: 'macbook-air-m5',
    categoryTarget: 'macbook',
    themeBg: 'dark',
  },
  {
    id: 'banner-smartphones',
    backdropText: 'FLAGSHIP MOBILE',
    eyebrow: 'Smartphones selecionados',
    title: 'Galaxy S26 Ultra e iPhone 15 Pro Max.',
    subtitle:
      'Aparelhos topo de linha revisados pela equipe AUGE com disponibilidade imediata em Brasília.',
    priceText: 'iPhone 15 Pro Max R$ 3.199,99 no Pix · Galaxy S26 Ultra R$ 4.999,00',
    spotlightTitle: 'Titânio Preto e Natural',
    spotlightDesc: 'Consulte disponibilidade hoje direto pelo WhatsApp.',
    image: ASSETS.displayXdr,
    imageAlt: 'Tela de alta definição exibindo contraste vibrante',
    productId: 'samsung-galaxy-s26-ultra',
    categoryTarget: 'celulares',
    themeBg: 'dark',
  },
];

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'asus-vivobook-15',
    sku: 'AG-ASUS-M1502',
    categories: ['notebooks'],
    subfolder: 'Lote Novo',
    area: 'trabalho',
    areaLabel: 'Produtividade & Trabalho',
    stockCount: 10,
    stockStatus: 'Pronta entrega',
    conditionTag: 'Novo · lote de 10 unidades',
    name: 'ASUS Vivobook 15',
    priceLabel: 'R$ 3.499,99 no varejo',
    secondaryPriceLabel: 'R$ 2.999,99 no atacado',
    fullPrice: 3499.99,
    description:
      'AMD Ryzen 7 5825U, 8 GB RAM e 512 GB SSD NVMe em lote novo para varejo ou atacado.',
    specs: [
      'Processador AMD Ryzen 7 5825U (M1502YA-NJ611)',
      '8 GB de memória RAM DDR4',
      '512 GB de armazenamento SSD NVMe',
      'Tela 15,6” Full HD Antirreflexo',
      'Sistema KeepOS / Linux · Peso 1,7 kg',
      'Lote lacrado com 10 unidades disponíveis para varejo ou atacado',
    ],
    swatches: [{ id: 'cool-silver', label: 'Prata', hex: '#d5d8de' }],
    photoSrc: asusVivobookStudioImg,
    configSize: '14',
    configFinish: 'titanium-silver',
  },
  {
    id: 'samsung-galaxy-s26-ultra',
    sku: 'AG-S26U-TIT',
    categories: ['celulares'],
    subfolder: 'Smartphones Flagship',
    area: 'mobilidade',
    areaLabel: 'Smartphones & Mobilidade',
    stockCount: 1,
    stockStatus: 'Pronta entrega',
    conditionTag: 'Titânio preto',
    name: 'Samsung Galaxy S26 Ultra',
    priceLabel: 'R$ 4.999,00',
    fullPrice: 4999,
    description:
      'Acabamento Titânio preto com caixa original e disponibilidade imediata.',
    specs: [
      'Acabamento em Titânio preto',
      'Acompanha caixa original',
      'Aparelho conferido e pronto para retirada em Brasília',
    ],
    swatches: [{ id: 'titanium-black', label: 'Titânio preto', hex: '#232428' }],
    photoSrc: galaxyS26StudioImg,
    configSize: '14',
    configFinish: 'space-black',
  },
  {
    id: 'iphone-15-pro-max',
    sku: 'AG-IP15PM-NAT',
    categories: ['celulares', 'seminovos'],
    subfolder: 'Apple Seminovos',
    area: 'mobilidade',
    areaLabel: 'Smartphones & Mobilidade',
    stockCount: 1,
    stockStatus: 'Pronta entrega',
    conditionTag: 'Somente o aparelho',
    name: 'iPhone 15 Pro Max',
    priceLabel: 'R$ 3.199,99 no Pix',
    fullPrice: 3199.99,
    description:
      'Chassi em titânio com conjunto triplo de câmeras Pro, entregue somente o aparelho.',
    specs: [
      'Modalidade: somente o aparelho',
      'Estrutura em titânio e sistema triplo de câmeras Pro',
      'Testado pela equipe técnica AUGE em Brasília',
      'Valor promocional para pagamento no Pix',
    ],
    swatches: [{ id: 'natural-titanium', label: 'Titânio Natural', hex: '#8e8a83' }],
    photoSrc: iphone15ProStudioImg,
    configSize: '14',
    configFinish: 'space-black',
  },
  {
    id: 'macbook-air-m5',
    sku: 'AG-MBA-M5',
    categories: ['notebooks', 'macbook', 'seminovos'],
    subfolder: 'Apple Silicon',
    area: 'edicao',
    areaLabel: 'Criação & Portabilidade',
    stockCount: 1,
    stockStatus: 'Pronta entrega',
    conditionTag: 'Seminovo · Midnight',
    name: 'MacBook Air M5',
    priceLabel: 'R$ 7.999,00 no Pix',
    fullPrice: 7999,
    description:
      'Chip Apple M5, 16 GB unificada, 512 GB SSD, 5 ciclos e garantia até junho/2027.',
    specs: [
      'Chip Apple M5 com alta eficiência e potência',
      '16 GB de memória unificada',
      '512 GB de armazenamento SSD',
      'Tela Liquid Retina de 13,6” de alta definição',
      'Apenas 5 ciclos de bateria · Garantia ativa até junho/2027',
    ],
    swatches: [{ id: 'midnight', label: 'Midnight', hex: '#262d3b' }],
    photoSrc: macbookAirM5StudioImg,
    configSize: '14',
    configFinish: 'space-black',
  },
  {
    id: 'macbook-air-m3',
    sku: 'AG-MBA-M3',
    categories: ['notebooks', 'macbook', 'seminovos'],
    subfolder: 'Apple Silicon',
    area: 'edicao',
    areaLabel: 'Criação & Portabilidade',
    stockCount: 1,
    stockStatus: 'Pronta entrega',
    conditionTag: 'Seminovo · Prata',
    name: 'MacBook Air M3',
    priceLabel: 'R$ 5.800,00 no Pix',
    fullPrice: 5800,
    description:
      'Chip Apple M3, 8 GB RAM, 256 GB SSD e bateria com saúde 100% (50 ciclos).',
    specs: [
      'Processador Apple M3',
      '8 GB de memória RAM · SSD de 256 GB',
      'Tela Liquid Retina de 13,6” com Touch ID e macOS',
      'Saúde da bateria em 100% (apenas 50 ciclos)',
      'Produto seminovo revisado com padrão AUGE',
    ],
    swatches: [{ id: 'silver', label: 'Prata', hex: '#d8dade' }],
    photoSrc: chassisSilverImg,
    configSize: '14',
    configFinish: 'titanium-silver',
  },
  {
    id: 'dell-inspiron-3530',
    sku: 'AG-DELL-3530',
    categories: ['notebooks', 'seminovos'],
    subfolder: 'Seminovos Revisados',
    area: 'trabalho',
    areaLabel: 'Produtividade & Trabalho',
    stockCount: 1,
    stockStatus: 'Pronta entrega',
    conditionTag: 'Estado de nova',
    name: 'Dell Inspiron 3530',
    priceLabel: 'R$ 2.999,99 no Pix',
    fullPrice: 2999.99,
    description:
      'Notebook Dell em estado de nova, pronto para escritório, faculdade e uso diário.',
    specs: [
      'Conservação impecável em estado de nova',
      'Teclado completo com bloco numérico dedicado',
      'Revisão preventiva completa realizada pela equipe AUGE',
      'Pronta entrega em Brasília com valor especial no Pix',
    ],
    swatches: [{ id: 'carbon-black', label: 'Carbon Black', hex: '#2a2b2f' }],
    photoSrc: dellInspironStudioImg,
    configSize: '14',
    configFinish: 'space-black',
  },
  {
    id: 'pc-xeon-rx-5500-xt',
    sku: 'AG-PC-XEON-RX',
    categories: ['gamer', 'computadores'],
    subfolder: 'Desktops Gamer',
    area: 'gamer',
    areaLabel: 'Jogos & Performance',
    stockCount: 1,
    stockStatus: 'Pronta entrega',
    conditionTag: 'Preço de revenda',
    name: 'PC Xeon com RX 5500 XT',
    priceLabel: 'R$ 1.999,99 no Pix',
    fullPrice: 1999.99,
    description:
      'Desktop gamer branco estilo aquário com water cooler, placa RX 5500 XT e preço de revenda.',
    specs: [
      'Plataforma Intel Xeon com placa de vídeo dedicada RX 5500 XT',
      'Gabinete aquário branco com vidro panorâmico e refrigeração líquida',
      'Conjunto de ventoinhas com iluminação e fluxo otimizado',
      'Oportunidade com preço de revenda no Pix',
    ],
    swatches: [{ id: 'white-aquarium', label: 'Aquário Branco', hex: '#ebedf0' }],
    photoSrc: pcXeonStudioImg,
    configSize: '16',
    configFinish: 'titanium-silver',
  },
  {
    id: 'dell-g15-5515',
    sku: 'AG-DELL-G15',
    categories: ['notebooks', 'gamer', 'seminovos'],
    subfolder: 'Notebooks Gamer',
    area: 'gamer',
    areaLabel: 'Jogos & Performance',
    stockCount: 1,
    stockStatus: 'Últimas unidades',
    conditionTag: 'Marcas na tampa · Funcionando tudo',
    name: 'Dell G15 5515',
    priceLabel: 'R$ 3.749,99 no Pix',
    fullPrice: 3749.99,
    description:
      'Notebook gamer com refrigeração dupla, marcas leves na tampa e 100% funcional.',
    specs: [
      'Notebook gamer Dell G15 5515 de alta performance',
      'Apresenta apenas marcas estéticas na tampa — tudo funcionando perfeitamente',
      'Teclado completo com numérico e tela gamer de alta definição',
      'Disponível em Brasília com desconto no Pix',
    ],
    swatches: [{ id: 'phantom-grey', label: 'Dark Shadow Grey', hex: '#393b40' }],
    photoSrc: dellG15StudioImg,
    configSize: '16',
    configFinish: 'space-black',
  },
];

export const REASON_CARDS: ReasonCard[] = [
  {
    id: 'payment',
    eyebrow: 'Opções de pagamento',
    title: 'Condições no Pix e atacado.',
    description: 'Preços especiais à vista no Pix e tabela diferenciada para lotes.',
    detailTitle: 'Pagamento transparente no Pix ou parcelado',
    detailBody:
      'Aproveite os valores promocionais à vista no Pix anunciados no estoque ou consulte nossa equipe em Brasília para condições em lotes e parcelamento.',
    detailBullets: [
      'Valores reduzidos para pagamento imediato no Pix.',
      'Lotes novos com preço especial de atacado (ex.: ASUS Vivobook 15).',
      'Atendimento consultivo direto com a equipe AUGE.',
    ],
    visualType: 'card',
  },
  {
    id: 'tradein',
    eyebrow: 'Compramos seu notebook',
    title: 'Avaliação gratuita e rápida.',
    description: 'Envie os detalhes do seu equipamento usado para venda ou troca.',
    detailTitle: 'Transforme seu notebook usado em crédito ou Pix',
    detailBody:
      'Preencha nossa ficha de avaliação grátis com modelo, configuração e fotos reais do aparelho para receber uma proposta rápida pelo WhatsApp.',
    detailBullets: [
      'Avaliação transparente baseada na configuração e conservação.',
      'Possibilidade de usar seu notebook como parte do pagamento.',
      'Recebimento presencial em Brasília mediante agendamento.',
    ],
    visualType: 'education',
  },
  {
    id: 'revision',
    eyebrow: 'Curadoria técnica',
    title: 'Seminovos testados.',
    description: 'Bateria, tela, ciclos e funcionamento validados antes de ir ao catálogo.',
    detailTitle: 'Transparência total em cada item do estoque',
    detailBody:
      'Informamos claramente ciclos de bateria, saúde, garantia ativa e qualquer marca estética antes mesmo da sua visita.',
    detailBullets: [
      'Histórico de ciclos informado nos modelos MacBook Air M5 e M3.',
      'Descrição honesta de acessórios e detalhes de carcaça.',
      'Equipamentos prontos para testar pessoalmente.',
    ],
    visualType: 'custom',
  },
  {
    id: 'visit',
    eyebrow: 'Brasília · DF',
    title: 'Combine sua visita.',
    description: 'Confira os equipamentos pessoalmente antes de fechar negócio.',
    detailTitle: 'Atendimento presencial em Brasília',
    detailBody:
      'Prefere ver o notebook, testar o teclado e conferir a tela de perto? Fale com a equipe, confirme a disponibilidade e agende seu horário.',
    detailBullets: [
      'Reserva prévia do item desejado antes do deslocamento.',
      'Teste prático do equipamento na hora.',
      'Suporte direto para dúvidas de configuração.',
    ],
    visualType: 'shipping',
  },
  {
    id: 'care',
    eyebrow: 'Suporte técnico',
    title: 'Especialistas AUGE ao seu lado.',
    description: 'Orientação honesta para trabalho, estudos, criação ou jogos.',
    detailTitle: 'Recomendação certa para sua área',
    detailBody:
      'Nossa equipe ajuda você a comparar lotes novos, MacBooks Apple Silicon, notebooks gamer e desktops de revenda.',
    detailBullets: [
      'Comparação real entre modelos disponíveis no dia.',
      'Orientação para upgrades e escolha de equipamento.',
      'Canal direto pelo WhatsApp sem robôs.',
    ],
    visualType: 'care',
  },
];

export function formatBRLFull(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatBRLDecimal(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
