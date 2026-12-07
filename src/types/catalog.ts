export type ProductCategory =
  | 'all'
  | 'notebooks'
  | 'macbook'
  | 'computadores'
  | 'monitores'
  | 'impressoras'
  | 'smart-tvs'
  | 'acessorios'
  | 'celulares'
  | 'gamer'
  | 'seminovos';

export type UsageArea =
  | 'all'
  | 'trabalho'
  | 'edicao'
  | 'gamer'
  | 'mobilidade';

export interface ProductSwatch {
  id: string;
  label: string;
  hex: string;
}

export interface StoreProduct {
  id: string;
  sku: string;
  categories: Exclude<ProductCategory, 'all'>[];
  subfolder: string;
  area: Exclude<UsageArea, 'all'>;
  areaLabel: string;
  stockCount: number;
  stockStatus: 'Pronta entrega' | 'Últimas unidades';
  conditionTag: string;
  name: string;
  priceLabel: string;
  secondaryPriceLabel?: string;
  fullPrice: number;
  description: string;
  specs: string[];
  swatches: ProductSwatch[];
  photoSrc: string;
  galleryPhotoUrls?: string[];
  configSize?: '14' | '16';
  configFinish?: 'space-black' | 'titanium-silver';
  createdVia?: 'seed' | 'dashboard' | 'chatgpt-api' | 'gpt-actions';
  updatedAt?: string;
}

export interface AdminActivityItem {
  id: string;
  timestamp: string;
  source: 'dashboard' | 'chatgpt-api' | 'gpt-actions' | 'system';
  action: string;
  productName: string;
  summary: string;
}

export interface IntegrationStatus {
  openaiConfigured: boolean;
  openaiModel: string;
  gptActionsTokenConfigured: boolean;
  openApiUrl: string;
  gptActionsEndpoint: string;
}

export type UserRole = 'admin' | 'customer';

export interface AuthUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
}
