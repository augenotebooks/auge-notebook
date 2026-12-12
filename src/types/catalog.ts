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
  productId?: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  hex: string;
  name: string;
  photoSrc: string;
  stockCount: number;
  stockStatus: StoreProduct['stockStatus'];
  specs: string[];
  description: string;
}

export interface StoreProduct {
  variants?: ProductVariant[];
  listingId?: string;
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

// Pedido online (InfinitePay + Melhor Envio) — espelha o CheckoutOrder do
// servidor (server.ts). O painel admin lista esses pedidos com etiqueta e
// status do e-mail de venda.
export interface OnlineOrderItem {
  id: string;
  name: string;
  quantity: number;
  priceCents: number;
}

export interface OnlineOrderCustomer {
  name: string;
  email: string;
  phone: string;
  document?: string;
  postal_code: string;
  address: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state_abbr: string;
}

export interface OnlineOrderShipping {
  mode: 'delivery' | 'pickup';
  service_id?: number;
  service_name?: string;
  company_name?: string;
  price_cents?: number;
  delivery_days?: number;
  delivery_range_min?: number;
  delivery_range_max?: number;
}

export interface OnlineOrderShipment {
  status: 'processing' | 'ready' | 'error' | 'no-address';
  service_id?: number;
  service_name?: string;
  cart_ids?: string[];
  purchase_id?: string;
  me_order_ids?: string[];
  tracking_code?: string;
  label_url?: string;
  print_url?: string;
  error?: string;
  updatedAt: string;
}

export interface OnlineOrder {
  order_nsu: string;
  items: OnlineOrderItem[];
  amountCents: number;
  status: 'created' | 'paid';
  checkout_url: string;
  slug?: string;
  transaction_nsu?: string;
  capture_method?: string;
  paid_amount_cents?: number;
  installments?: number;
  createdAt: string;
  paidAt?: string;
  customer?: OnlineOrderCustomer;
  shipping?: OnlineOrderShipping;
  shipment?: OnlineOrderShipment;
  saleEmail?: {
    sent: boolean;
    error?: string;
    sentAt?: string;
  };
}

export interface AuthUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
}
