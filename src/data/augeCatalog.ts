export type FinishId = 'space-black' | 'titanium-silver';
export type ChipId = 'x4' | 'x4-pro' | 'x4-max';
export type ScreenSize = '14' | '16';
export type GlassOption = 'standard' | 'nano-texture';

export const ASSETS = {
  logo: '/assets/aistudio/image_1c16017f.png',
  heroBlack: '/src/assets/images/hero_auge_pro_black_1796409511755.jpg',
  chipSilicon: '/src/assets/images/chip_silicon_architecture_1796409511998.jpg',
  displayXdr: '/src/assets/images/display_xdr_cinema_1796409513085.jpg',
  chassisSilver: '/src/assets/images/chassis_silver_profile_1796409513244.jpg',
  workstationDark: '/src/assets/images/studio_workstation_setup_1796409513994.jpg',
} as const;

export interface HighlightSlide {
  id: string;
  tabLabel: string;
  headline: string;
  description: string;
  metric: string;
  image: string;
  imageAlt: string;
}

export const HIGHLIGHT_SLIDES: HighlightSlide[] = [
  {
    id: 'silicon',
    tabLabel: 'Arquitetura X4',
    headline: 'Auge X4, X4 Pro e X4 Max. Velocidade monumental.',
    description:
      'Construídos em litografia de 3 nanômetros de segunda geração, entregando largura de banda unificada de até 546 GB/s para fluxos 8K e modelos neurais locais.',
    metric: 'Até 3,4x mais rápido que a geração anterior',
    image: ASSETS.chipSilicon,
    imageAlt: 'Macro do processador Auge X4 em substrato anodizado escuro',
  },
  {
    id: 'display',
    tabLabel: 'Tela Liquid XDR',
    headline: '1600 nits de pico HDR. Contraste absoluto em qualquer luz.',
    description:
      'Painel Mini-LED de precisão com 10.000 zonas de escurecimento local, taxa adaptativa de 120 Hz e opção de vidro Nano-Texture antirreflexo.',
    metric: '1.000.000:1 de taxa de contraste real',
    image: ASSETS.displayXdr,
    imageAlt: 'Tela Liquid XDR exibindo paisagem vulcânica em alto alcance dinâmico',
  },
  {
    id: 'battery',
    tabLabel: 'Autonomia de 24h',
    headline: 'O dia inteiro de estúdio, longe da tomada.',
    description:
      'Desempenho idêntico conectado à energia ou na bateria. Arquitetura térmica de câmara dupla mantém a operação em 0 dB nas tarefas cotidianas.',
    metric: 'Até 24 horas contínuas de reprodução e edição',
    image: ASSETS.workstationDark,
    imageAlt: 'Auge Pro aberto em estação de trabalho minimalista escura',
  },
  {
    id: 'chassis',
    tabLabel: 'Alumínio Unibody',
    headline: 'Fresado em bloco único. Resistência aeroespacial.',
    description:
      'Chassi em liga 100% reciclada com acabamento anodizado microjateado que reduz drasticamente marcas de toque no Preto Espacial.',
    metric: '15,5 mm de espessura no modelo de 14 polegadas',
    image: ASSETS.heroBlack,
    imageAlt: 'Perfil flutuante do Auge Pro Preto Espacial em fundo preto absoluto',
  },
];

export interface ChipSpec {
  id: ChipId;
  name: string;
  tagline: string;
  cpu: string;
  gpu: string;
  neural: string;
  bandwidth: string;
  maxMemoryGb: number;
  allowedMemories: number[];
  priceDelta: number;
  benchmarks: {
    label: string;
    multiplier: number;
    unit: string;
  }[];
}

export const CHIP_SPECS: Record<ChipId, ChipSpec> = {
  x4: {
    id: 'x4',
    name: 'Auge X4',
    tagline: 'Fluidez imediata para engenharia de software, fotografia RAW e edição 4K.',
    cpu: 'CPU de 10 núcleos (4 desempenho + 6 eficiência)',
    gpu: 'GPU de 10 núcleos com Ray Tracing em hardware',
    neural: 'Motor Neural de 16 núcleos (38 TOPS)',
    bandwidth: '120 GB/s de largura de banda unificada',
    maxMemoryGb: 32,
    allowedMemories: [24, 32],
    priceDelta: 0,
    benchmarks: [
      { label: 'Compilação de código multithread', multiplier: 1.8, unit: '1,8x mais rápido' },
      { label: 'Exportação ProRes 4K multicam', multiplier: 2.1, unit: '2,1x mais rápido' },
      { label: 'Inferência de modelos de visão', multiplier: 2.4, unit: '2,4x mais rápido' },
      { label: 'Renderização 3D com Ray Tracing', multiplier: 1.9, unit: '1,9x mais rápido' },
    ],
  },
  'x4-pro': {
    id: 'x4-pro',
    name: 'Auge X4 Pro',
    tagline: 'Projetado para simulações pesadas, colorização HDR e pipelines complexos.',
    cpu: 'CPU de 14 núcleos (10 desempenho + 4 eficiência)',
    gpu: 'GPU de 20 núcleos com cache dinâmico',
    neural: 'Motor Neural de 16 núcleos (44 TOPS)',
    bandwidth: '273 GB/s de largura de banda unificada',
    maxMemoryGb: 48,
    allowedMemories: [24, 48],
    priceDelta: 3800,
    benchmarks: [
      { label: 'Compilação de código multithread', multiplier: 2.6, unit: '2,6x mais rápido' },
      { label: 'Exportação ProRes 8K multicam', multiplier: 2.9, unit: '2,9x mais rápido' },
      { label: 'Inferência LLM local quantizada', multiplier: 3.1, unit: '3,1x mais rápido' },
      { label: 'Renderização 3D com Ray Tracing', multiplier: 2.8, unit: '2,8x mais rápido' },
    ],
  },
  'x4-max': {
    id: 'x4-max',
    name: 'Auge X4 Max',
    tagline: 'Estação de trabalho móvel sem concessões para VFX, 3D cinema e IA de ponta.',
    cpu: 'CPU de 16 núcleos (12 desempenho + 4 eficiência)',
    gpu: 'GPU de 40 núcleos com aceleração dupla ProRes',
    neural: 'Motor Neural de 16 núcleos (52 TOPS)',
    bandwidth: '546 GB/s de largura de banda unificada',
    maxMemoryGb: 128,
    allowedMemories: [48, 64, 128],
    priceDelta: 9400,
    benchmarks: [
      { label: 'Compilação de código multithread', multiplier: 3.4, unit: '3,4x mais rápido' },
      { label: 'Exportação ProRes 8K multicam', multiplier: 4.1, unit: '4,1x mais rápido' },
      { label: 'Inferência LLM 70B em memória', multiplier: 4.2, unit: '4,2x mais rápido' },
      { label: 'Renderização 3D com Ray Tracing', multiplier: 3.9, unit: '3,9x mais rápido' },
    ],
  },
};

export interface PortHotspot {
  id: string;
  name: string;
  side: 'Esquerda' | 'Direita';
  spec: string;
  detail: string;
  xPercent: number;
}

export const PORT_HOTSPOTS: PortHotspot[] = [
  {
    id: 'magcharge',
    name: 'MagCharge 4',
    side: 'Esquerda',
    spec: '140 W Carga Rápida',
    detail: 'Conector magnético com desacoplamento seguro e recarga de 0% a 50% em 30 minutos.',
    xPercent: 14,
  },
  {
    id: 'tb5-1',
    name: 'Thunderbolt 5',
    side: 'Esquerda',
    spec: 'Até 120 Gb/s Bidirecional',
    detail: 'Duas portas na lateral esquerda para matrizes NVMe RAID e monitores externos 6K/8K.',
    xPercent: 27,
  },
  {
    id: 'jack',
    name: 'Áudio 3,5 mm Pro',
    side: 'Esquerda',
    spec: 'DAC de Alta Impedância',
    detail: 'Detecção automática de fones de estúdio de referência com saída limpa sem distorção.',
    xPercent: 39,
  },
  {
    id: 'hdmi',
    name: 'HDMI 2.1 Cinema',
    side: 'Direita',
    spec: '8K a 60 Hz · 4K a 240 Hz',
    detail: 'Conexão direta sem adaptadores para monitores de referência e projetores HDR.',
    xPercent: 64,
  },
  {
    id: 'tb5-right',
    name: 'Thunderbolt 5 Aux',
    side: 'Direita',
    spec: 'DisplayPort 2.1 + Energia',
    detail: 'Terceira porta dedicada na lateral direita para flexibilidade total de cabeamento na mesa.',
    xPercent: 76,
  },
  {
    id: 'sdxc',
    name: 'Leitor SDXC UHS-II',
    side: 'Direita',
    spec: '312 MB/s Transferência',
    detail: 'Importação direta de cartões de câmeras de cinema e fotografia sem leitor externo.',
    xPercent: 87,
  },
];

export interface ModelBase {
  size: ScreenSize;
  title: string;
  subtitle: string;
  basePrice: number;
  dimensions: string;
  weight: string;
  battery: string;
  displayRes: string;
  audio: string;
  availableChips: ChipId[];
}

export const MODELS: Record<ScreenSize, ModelBase> = {
  '14': {
    size: '14',
    title: 'Auge Pro 14"',
    subtitle: 'Mobilidade extrema com potência de estúdio.',
    basePrice: 14990,
    dimensions: '31,26 × 22,12 × 1,55 cm',
    weight: '1,55 kg',
    battery: 'Até 24 horas (72,4 Wh)',
    displayRes: '14,2" Liquid XDR · 3024 × 1964 px',
    audio: 'Sistema de 6 alto-falantes com woofers anti-ressonância',
    availableChips: ['x4', 'x4-pro', 'x4-max'],
  },
  '16': {
    size: '16',
    title: 'Auge Pro 16"',
    subtitle: 'Área de trabalho expandida e resfriamento máximo.',
    basePrice: 19990,
    dimensions: '35,57 × 24,81 × 1,68 cm',
    weight: '2,14 kg',
    battery: 'Até 24 horas (100 Wh)',
    displayRes: '16,2" Liquid XDR · 3456 × 2234 px',
    audio: 'Sistema de 6 alto-falantes com Áudio Espacial calibrado',
    availableChips: ['x4-pro', 'x4-max'],
  },
};

export const MEMORY_PRICING: Record<number, number> = {
  24: 0,
  32: 1800,
  48: 3600,
  64: 5400,
  128: 10800,
};

export const STORAGE_OPTIONS: { tb: number; label: string; priceDelta: number }[] = [
  { tb: 1, label: '1 TB SSD NVMe', priceDelta: 0 },
  { tb: 2, label: '2 TB SSD NVMe', priceDelta: 3200 },
  { tb: 4, label: '4 TB SSD NVMe', priceDelta: 7800 },
];

export const NANO_TEXTURE_PRICE = 1200;

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}
