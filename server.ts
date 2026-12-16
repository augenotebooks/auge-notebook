import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import { INITIAL_STORE_PRODUCTS } from './server/seedCatalog.ts';
import type {
  AdminActivityItem,
  AuthUser,
  ProductCategory,
  StoreProduct,
  UsageArea,
  UserRole,
} from './src/types/catalog.ts';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'server', 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'store.json');
const ORDERS_FILE = path.resolve(DATA_DIR, 'orders.json');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'public', 'uploads');
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const VALID_CATEGORIES: Exclude<ProductCategory, 'all'>[] = [
  'notebooks',
  'macbook',
  'computadores',
  'monitores',
  'impressoras',
  'smart-tvs',
  'acessorios',
  'celulares',
  'gamer',
  'seminovos',
];

const VALID_AREAS: Record<Exclude<UsageArea, 'all'>, string> = {
  trabalho: 'Produtividade & Trabalho',
  edicao: 'Criação & Portabilidade',
  gamer: 'Jogos & Performance',
  mobilidade: 'Smartphones & Mobilidade',
};

interface PersistedCustomer {
  welcomeCouponUsedAt?: string;
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface PersistedAdminAccount {
  email: string;
  passwordHash: string;
  updatedAt?: string;
}

interface PersistedStore {
  products: StoreProduct[];
  activities: AdminActivityItem[];
  adminPasswordHash: string | null;
  adminAccount: PersistedAdminAccount | null;
  customers: PersistedCustomer[];
  gptActionsTokenHash: string | null;
}

function ensureDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readStore(): PersistedStore {
  ensureDirs();
  if (!fs.existsSync(STORE_FILE)) {
    const initial: PersistedStore = {
      products: INITIAL_STORE_PRODUCTS,
      activities: [
        {
          id: 'act-seed',
          timestamp: new Date().toISOString(),
          source: 'system',
          action: 'Catálogo inicial carregado',
          productName: 'Estoque AUGE Notebooks',
          summary: `${INITIAL_STORE_PRODUCTS.length} itens sincronizados com o painel.`,
        },
      ],
      adminPasswordHash: null,
      adminAccount: null,
      customers: [],
      gptActionsTokenHash: null,
    };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const adminAccount =
      parsed.adminAccount &&
      typeof parsed.adminAccount.email === 'string' &&
      typeof parsed.adminAccount.passwordHash === 'string'
        ? parsed.adminAccount
        : null;
    const customers = Array.isArray(parsed.customers)
      ? parsed.customers.filter(
          (c): c is PersistedCustomer =>
            Boolean(c) &&
            typeof c.id === 'string' &&
            typeof c.name === 'string' &&
            typeof c.email === 'string' &&
            typeof c.passwordHash === 'string'
        )
      : [];

    return {
      products: Array.isArray(parsed.products)
        ? parsed.products
        : INITIAL_STORE_PRODUCTS,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      adminPasswordHash:
        typeof parsed.adminPasswordHash === 'string'
          ? parsed.adminPasswordHash
          : null,
      adminAccount,
      customers,
      gptActionsTokenHash:
        typeof parsed.gptActionsTokenHash === 'string'
          ? parsed.gptActionsTokenHash
          : null,
    };
  } catch {
    return {
      products: INITIAL_STORE_PRODUCTS,
      activities: [],
      adminPasswordHash: null,
      adminAccount: null,
      customers: [],
      gptActionsTokenHash: null,
    };
  }
}

function writeStore(data: PersistedStore): void {
  ensureDirs();
  const tmpFile = `${STORE_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, STORE_FILE);
}

// ── InfinitePay Checkout Integrado (pagamento online) ──────────────────────
// Docs: https://www.infinitepay.io/checkout-documentacao
// O site cria um link de pagamento pela API; o cliente paga na página da
// InfinitePay (Pix taxa zero, cartão em até 12x) e volta pela redirect_url.
// Credenciais SEMPRE de variáveis de ambiente (nunca fixas no código):
//   INFINITEPAY_HANDLE   = InfiniteTag da conta, sem o "$" (ex.: auge-notebooks)
//   INFINITEPAY_API_KEY  = chave de API da conta (começa com inchk_)
// Sem elas, /api/checkout/create responde 503. O arquivo orders.json é dado
// vivo (server/data, nunca vai para o GitHub) como o store.json.
const INFINITEPAY_LINKS_URL = 'https://api.checkout.infinitepay.io/links';
const INFINITEPAY_PAYMENT_CHECK_URL =
  'https://api.checkout.infinitepay.io/payment_check';
const INFINITEPAY_REDIRECT_URL =
  'https://augenotebooks.com.br/?pagamento=concluido';
const INFINITEPAY_WEBHOOK_URL =
  'https://augenotebooks.com.br/api/checkout/webhook';
const INFINITEPAY_PIX_DISCOUNT = 15;

interface CheckoutOrderItem {
  id: string;
  name: string;
  quantity: number;
  priceCents: number;
}

interface CheckoutCustomer {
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

interface CheckoutShipping {
  mode: 'delivery' | 'pickup';
  service_id?: number;
  service_name?: string;
  company_name?: string;
  price_cents?: number;
  delivery_days?: number;
  delivery_range_min?: number;
  delivery_range_max?: number;
}

interface CheckoutShipment {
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

interface SaleEmailStatus {
  sent: boolean;
  error?: string;
  sentAt?: string;
}

interface CheckoutOrder {
  order_nsu: string;
  items: CheckoutOrderItem[];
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
  customer?: CheckoutCustomer;
  shipping?: CheckoutShipping;
  shipment?: CheckoutShipment;
  saleEmail?: SaleEmailStatus;
}

function readOrders(): CheckoutOrder[] {
  ensureDirs();
  if (!fs.existsSync(ORDERS_FILE)) return [];
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (o): o is CheckoutOrder =>
        Boolean(o) &&
        typeof (o as CheckoutOrder).order_nsu === 'string' &&
        Array.isArray((o as CheckoutOrder).items)
    );
  } catch {
    return [];
  }
}

function writeOrders(orders: CheckoutOrder[]): void {
  ensureDirs();
  const tmpFile = `${ORDERS_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(orders, null, 2), 'utf8');
  fs.renameSync(tmpFile, ORDERS_FILE);
}

function getInfinitePayConfig(): { handle: string; apiKey: string } | null {
  const handle = process.env.INFINITEPAY_HANDLE?.trim() || '';
  const apiKey = process.env.INFINITEPAY_API_KEY?.trim() || '';
  if (!handle || !apiKey) return null;
  return { handle, apiKey };
}

interface PaymentCheckResult {
  paid: boolean;
  capture_method?: string;
  paid_amount_cents?: number;
  installments?: number;
}

async function infinitePayPaymentCheck(
  config: { handle: string; apiKey: string },
  orderNsu: string,
  slug: string,
  transactionNsu: string
): Promise<PaymentCheckResult | null> {
  try {
    const res = await fetch(INFINITEPAY_PAYMENT_CHECK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': config.apiKey,
      },
      body: JSON.stringify({
        handle: config.handle,
        order_nsu: orderNsu,
        transaction_nsu: transactionNsu,
        slug,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      success?: boolean;
      paid?: boolean;
      paid_amount?: number;
      installments?: number;
      capture_method?: string;
    };
    return {
      paid: data.success !== false && data.paid === true,
      capture_method:
        typeof data.capture_method === 'string' ? data.capture_method : undefined,
      paid_amount_cents:
        typeof data.paid_amount === 'number' ? data.paid_amount : undefined,
      installments:
        typeof data.installments === 'number' ? data.installments : undefined,
    };
  } catch {
    return null;
  }
}

// Confirma o pagamento na InfinitePay e, só com paid:true, marca o pedido
// como pago e baixa o estoque. O webhook da InfinitePay não tem assinatura,
// por isso nunca se confia nele sozinho: todo aviso passa pelo payment_check.
// Idempotente: a baixa de estoque só acontece uma vez, na transição
// created -> paid (o webhook pode chegar mais de uma vez).
async function confirmInfinitePayOrder(
  orderNsu: string,
  slug: string,
  transactionNsu: string
): Promise<{ found: boolean; paid: boolean; order?: CheckoutOrder }> {
  const config = getInfinitePayConfig();
  if (!config) return { found: false, paid: false };
  const orders = readOrders();
  const order = orders.find((o) => o.order_nsu === orderNsu);
  if (!order) return { found: false, paid: false };
  if (order.status === 'paid') return { found: true, paid: true, order };

  const check = await infinitePayPaymentCheck(
    config,
    orderNsu,
    slug,
    transactionNsu
  );
  if (!check || !check.paid) return { found: true, paid: false, order };

  // Releitura antes de gravar: o webhook e a tela de retorno podem confirmar
  // o mesmo pedido ao mesmo tempo. Só a primeira confirmação baixa o estoque
  // e dispara frete/e-mail — sem isso, a segunda confirmação repetiria a
  // baixa de estoque e compraria a etiqueta duas vezes.
  const freshOrders = readOrders();
  const freshOrder = freshOrders.find((o) => o.order_nsu === orderNsu);
  if (!freshOrder) return { found: false, paid: false };
  if (freshOrder.status === 'paid') {
    return { found: true, paid: true, order: freshOrder };
  }

  freshOrder.status = 'paid';
  freshOrder.slug = slug;
  freshOrder.transaction_nsu = transactionNsu;
  freshOrder.capture_method = check.capture_method;
  freshOrder.paid_amount_cents = check.paid_amount_cents;
  freshOrder.installments = check.installments;
  freshOrder.paidAt = new Date().toISOString();
  writeOrders(freshOrders);

  const store = readStore();
  let changed = false;
  for (const item of freshOrder.items) {
    const product = store.products.find((p) => p.id === item.id);
    if (product && product.stockCount > 0) {
      product.stockCount = Math.max(0, product.stockCount - item.quantity);
      changed = true;
    }
  }
  if (changed) {
    appendActivity(store, {
      source: 'system',
      action: 'Pagamento online confirmado (InfinitePay)',
      productName: `Pedido ${orderNsu}`,
      summary: `${formatBRL(freshOrder.amountCents / 100)} · ${freshOrder.items.length} item(ns) · estoque baixado.`,
    });
    writeStore(store);
  }

  // Efeitos pós-pagamento (etiqueta Melhor Envio + e-mail de venda). Têm
  // timeout próprio e nunca quebram a confirmação do pagamento.
  await processPaidOrderSideEffects(freshOrder.order_nsu);
  return { found: true, paid: true, order: freshOrder };
}


// ── Frete Melhor Envio + e-mail de venda ────────────────────────────────────
// Variáveis de ambiente (nunca fixar segredos no código):
//   MELHOR_ENVIO_TOKEN      = token gerado no painel do Melhor Envio (Bearer)
//   MELHOR_ENVIO_ORIGIN_CEP = CEP de origem (padrão: 72016-010, loja Taguatinga Sul)
//   ZOHO_SMTP_USER          = e-mail remetente da caixa Zoho
//   ZOHO_SMTP_PASS          = senha (ou senha de app) da caixa Zoho
//   ZOHO_SMTP_HOST          = host SMTP (padrão: smtp.zoho.com)
//   ZOHO_SMTP_PORT          = porta SMTP (padrão: 465)
//   SALE_NOTIFICATION_EMAIL = destino do e-mail de venda (padrão: suporte@augenotebooks.com.br)
// Sem MELHOR_ENVIO_TOKEN, a cotação responde 503 e a compra online continua
// funcionando como retirada na loja. Sem ZOHO_SMTP_*, o e-mail é registrado
// como não enviado — o pedido continua sendo confirmado normalmente.
// Docs Melhor Envio: https://docs.melhorenvio.com.br/
const MELHOR_ENVIO_BASE_URL = 'https://www.melhorenvio.com.br/api/v2';
const MELHOR_ENVIO_ORIGIN_CEP = (
  process.env.MELHOR_ENVIO_ORIGIN_CEP?.trim() || '72016-010'
).replace(/\D/g, '');
const SALE_NOTIFICATION_EMAIL =
  process.env.SALE_NOTIFICATION_EMAIL?.trim() ||
  'suporte@augenotebooks.com.br';

// Peso e dimensões da caixa de envio por categoria — VALORES ASSUMIDOS.
// O catálogo não tem peso/dimensões por produto; estes são as medidas da
// caixa com proteção, por tipo de produto. Ajustar por produto quando a
// loja tiver as medidas reais. Dimensões em cm, peso em kg.
const SHIPPING_PACKAGE_BY_CATEGORY: Record<
  string,
  { width: number; height: number; length: number; weight: number }
> = {
  notebooks: { width: 40, height: 6, length: 30, weight: 2.5 },
  macbook: { width: 40, height: 6, length: 30, weight: 2.5 },
  seminovos: { width: 40, height: 6, length: 30, weight: 2.5 },
  computadores: { width: 45, height: 35, length: 20, weight: 7 },
  monitores: { width: 65, height: 45, length: 15, weight: 6 },
  impressoras: { width: 50, height: 45, length: 30, weight: 10 },
  'smart-tvs': { width: 90, height: 60, length: 15, weight: 8 },
  acessorios: { width: 20, height: 15, length: 8, weight: 0.5 },
  celulares: { width: 20, height: 15, length: 8, weight: 0.5 },
  gamer: { width: 45, height: 35, length: 15, weight: 6 },
};
const SHIPPING_PACKAGE_DEFAULT = {
  width: 40,
  height: 30,
  length: 10,
  weight: 3,
};

function shippingPackageFor(product: StoreProduct): {
  width: number;
  height: number;
  length: number;
  weight: number;
} {
  for (const category of product.categories) {
    const found = SHIPPING_PACKAGE_BY_CATEGORY[category];
    if (found) return found;
  }
  return SHIPPING_PACKAGE_DEFAULT;
}

function getMelhorEnvioToken(): string | null {
  return process.env.MELHOR_ENVIO_TOKEN?.trim() || null;
}

interface MelhorEnvioResponse {
  ok: boolean;
  status: number;
  data: unknown;
}

async function melhorEnvioFetch(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<MelhorEnvioResponse> {
  const token = getMelhorEnvioToken();
  if (!token) return { ok: false, status: 0, data: null };
  try {
    const res = await fetch(`${MELHOR_ENVIO_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'AUGE Notebooks (suporte@augenotebooks.com.br)',
      },
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    const data: unknown = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

interface ShippingQuoteOption {
  service_id: number;
  service_name: string;
  company_name: string;
  price_cents: number;
  delivery_time: number;
  delivery_range_min?: number;
  delivery_range_max?: number;
}

interface ShippingQuoteResult {
  options: ShippingQuoteOption[];
  // Cotação crua por serviço (para reaproveitar os pacotes/volumes na hora
  // de inserir no carrinho do Melhor Envio).
  byService: Record<number, Record<string, any>>;
  error?: string;
}

function buildMelhorEnvioProducts(
  cartItems: Array<{ product: StoreProduct; quantity: number }>
): Array<Record<string, unknown>> {
  return cartItems.map(({ product, quantity }) => {
    const pkg = shippingPackageFor(product);
    return {
      id: product.id,
      width: pkg.width,
      height: pkg.height,
      length: pkg.length,
      weight: pkg.weight,
      insurance_value: product.fullPrice,
      quantity,
    };
  });
}

async function calculateMelhorEnvioQuotes(
  postalCode: string,
  cartItems: Array<{ product: StoreProduct; quantity: number }>
): Promise<ShippingQuoteResult> {
  const insuranceValue = cartItems.reduce(
    (sum, item) => sum + item.product.fullPrice * item.quantity,
    0
  );
  const res = await melhorEnvioFetch('/me/shipment/calculate', {
    method: 'POST',
    body: {
      from: { postal_code: MELHOR_ENVIO_ORIGIN_CEP },
      to: { postal_code: postalCode },
      products: buildMelhorEnvioProducts(cartItems),
      options: {
        insurance_value: insuranceValue,
        receipt: false,
        own_hand: false,
      },
    },
  });
  if (!res.ok || !Array.isArray(res.data)) {
    return {
      options: [],
      byService: {},
      error: 'Melhor Envio indisponível',
    };
  }
  const options: ShippingQuoteOption[] = [];
  const byService: Record<number, Record<string, any>> = {};
  for (const quote of res.data as Array<Record<string, any>>) {
    if (!quote || quote.error) continue;
    const serviceId = Number(quote.id);
    const price = Number(quote.custom_price ?? quote.price);
    if (!serviceId || !(price > 0)) continue;
    byService[serviceId] = quote;
    options.push({
      service_id: serviceId,
      service_name: String(quote.name ?? ''),
      company_name: String(quote.company?.name ?? ''),
      price_cents: Math.round(price * 100),
      delivery_time: Number(
        quote.custom_delivery_time ?? quote.delivery_time ?? 0
      ),
      delivery_range_min: Number(
        quote.custom_delivery_range?.min ?? quote.delivery_range?.min ?? 0
      ),
      delivery_range_max: Number(
        quote.custom_delivery_range?.max ?? quote.delivery_range?.max ?? 0
      ),
    });
  }
  return { options, byService };
}

// Dados do remetente vindos da própria conta do Melhor Envio (GET /me):
// nome, e-mail, telefone, documento e endereço cadastrados no painel.
// Nada disso fica fixo no código — o CPF/CNPJ do titular vem da conta.
// Cache curto em memória para não chamar /me a cada etiqueta.
let cachedMelhorEnvioSender: {
  at: number;
  from: Record<string, unknown>;
} | null = null;

async function getMelhorEnvioSender(): Promise<Record<
  string,
  unknown
> | null> {
  if (
    cachedMelhorEnvioSender &&
    Date.now() - cachedMelhorEnvioSender.at < 10 * 60 * 1000
  ) {
    return cachedMelhorEnvioSender.from;
  }
  const res = await melhorEnvioFetch('/me');
  if (!res.ok || typeof res.data !== 'object' || !res.data) return null;
  const me = res.data as Record<string, any>;
  const address = (me.address ?? {}) as Record<string, any>;
  const city = (address.city ?? {}) as Record<string, any>;
  const state = (city.state ?? {}) as Record<string, any>;
  const name = String(me.name ?? '').trim();
  const email = String(me.email ?? '').trim();
  const phone = String(
    me.phone?.phone ?? me.phone ?? ''
  ).replace(/\D/g, '');
  const document = String(me.document ?? '').replace(/\D/g, '');
  const companyDocument = String(me.company?.document ?? '').replace(
    /\D/g,
    ''
  );
  if (!name || !address.postal_code) return null;
  const from: Record<string, unknown> = {
    name,
    email,
    phone,
    address: String(address.address ?? ''),
    complement: String(address.complement ?? ''),
    number: String(address.number ?? ''),
    district: String(address.district ?? ''),
    city: String(city.city ?? ''),
    state_abbr: String(state.state_abbr ?? ''),
    postal_code: String(address.postal_code ?? '').replace(/\D/g, ''),
    // Envio não comercial (declaração de conteúdo): sem nota fiscal e
    // sem inscrição estadual. Se a loja passar a emitir NF-e por pedido,
    // enviar options.invoice.key e from.state_register com a IE.
    state_register: 'ISENTO',
  };
  if (companyDocument) from.company_document = companyDocument;
  else if (document) from.document = document;
  cachedMelhorEnvioSender = { at: Date.now(), from };
  return from;
}

function melhorEnvioErrorMessage(res: MelhorEnvioResponse): string {
  const data = res.data as Record<string, any> | null;
  const message =
    typeof data?.message === 'string'
      ? data.message
      : Array.isArray(data?.errors)
        ? data.errors.map((e: any) => String(e?.message ?? e)).join('; ')
        : '';
  return message || `Melhor Envio respondeu HTTP ${res.status || 'sem resposta'}`;
}

// Gera a etiqueta do pedido pago no Melhor Envio, retomando do último passo
// concluído quando já existe um envio parcial salvo (nunca compra duas
// vezes o mesmo frete): carrinho → compra (checkout) → gerar → imprimir.
// Retorna o estado final para gravar no pedido. Nunca lança exceção.
async function runMelhorEnvioShipment(
  order: CheckoutOrder
): Promise<CheckoutShipment> {
  const now = new Date().toISOString();
  const fail = (error: string): CheckoutShipment => ({
    status: 'error',
    service_id: order.shipping?.service_id,
    service_name: order.shipping?.service_name,
    cart_ids: order.shipment?.cart_ids,
    purchase_id: order.shipment?.purchase_id,
    me_order_ids: order.shipment?.me_order_ids,
    error,
    updatedAt: now,
  });
  if (!getMelhorEnvioToken()) {
    return fail('Token do Melhor Envio não configurado no servidor.');
  }
  if (
    !order.customer ||
    order.shipping?.mode !== 'delivery' ||
    !order.shipping.service_id
  ) {
    return {
      status: 'no-address',
      error:
        'Pedido sem endereço de entrega (retirada na loja ou compra direta). Combine a entrega com o cliente.',
      updatedAt: now,
    };
  }

  const customer = order.customer;
  const store = readStore();
  const cartItems = order.items
    .map((item) => {
      const product = store.products.find((p) => p.id === item.id);
      return product ? { product, quantity: item.quantity } : null;
    })
    .filter(
      (entry): entry is { product: StoreProduct; quantity: number } =>
        entry !== null
    );
  if (cartItems.length === 0) return fail('Produtos do pedido não encontrados.');

  const insuranceValue = order.items.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0
  ) / 100;

  let cartIds = [...(order.shipment?.cart_ids ?? [])];
  let meOrderIds = [...(order.shipment?.me_order_ids ?? [])];
  let purchaseId = order.shipment?.purchase_id;
  let trackingCode = order.shipment?.tracking_code;

  try {
    // Passo 1 — carrinho (um item por pacote da cotação; Correios aceita
    // só 1 volume por chamada). Reaproveita os ids se já existirem.
    if (cartIds.length === 0) {
      const sender = await getMelhorEnvioSender();
      if (!sender) {
        return fail(
          'Não foi possível obter os dados do remetente no Melhor Envio.'
        );
      }
      const { byService } = await calculateMelhorEnvioQuotes(
        customer.postal_code,
        cartItems
      );
      const quote = byService[order.shipping.service_id];
      const packages: Array<Record<string, any>> =
        Array.isArray(quote?.packages) && quote.packages.length > 0
          ? quote.packages
          : [
              {
                weight: cartItems.reduce(
                  (sum, item) =>
                    sum +
                    shippingPackageFor(item.product).weight * item.quantity,
                  0
                ),
                dimensions: shippingPackageFor(cartItems[0].product),
              },
            ];
      const to: Record<string, unknown> = {
        name: customer.name,
        email: customer.email,
        phone: customer.phone.replace(/\D/g, ''),
        address: customer.address,
        complement: customer.complement ?? '',
        number: customer.number,
        district: customer.district,
        city: customer.city,
        state_abbr: customer.state_abbr,
        country_id: 'BR',
        postal_code: customer.postal_code,
        state_register: 'ISENTO',
      };
      if (customer.document) to.document = customer.document;
      const products = order.items.map((item) => ({
        name: item.name,
        quantity: String(item.quantity),
        unitary_value: (item.priceCents / 100).toFixed(2),
      }));
      for (const pkg of packages) {
        const dimensions = (pkg.dimensions ?? pkg) as Record<string, any>;
        const volume = {
          height: Number(dimensions.height ?? 0),
          width: Number(dimensions.width ?? 0),
          length: Number(dimensions.length ?? 0),
          weight: Number(pkg.weight ?? 0),
        };
        const cartRes = await melhorEnvioFetch('/me/cart', {
          method: 'POST',
          body: {
            service: order.shipping.service_id,
            from: sender,
            to,
            products,
            volumes: [volume],
            options: {
              insurance_value: insuranceValue,
              receipt: false,
              own_hand: false,
              reverse: false,
              non_commercial: true,
              platform: 'AUGE Notebooks',
              tags: [{ tag: order.order_nsu, url: null }],
            },
          },
        });
        const cartId =
          cartRes.ok &&
          typeof cartRes.data === 'object' &&
          cartRes.data &&
          typeof (cartRes.data as Record<string, any>).id !== 'undefined'
            ? String((cartRes.data as Record<string, any>).id)
            : '';
        if (!cartId) {
          return fail(
            `Melhor Envio recusou o envio no carrinho: ${melhorEnvioErrorMessage(cartRes)}`
          );
        }
        cartIds.push(cartId);
      }
    }

    // Passo 2 — compra do frete (desconta do saldo da conta Melhor Envio).
    if (meOrderIds.length === 0) {
      let checkoutRes = await melhorEnvioFetch('/me/shipment/checkout', {
        method: 'POST',
        body: { orders: cartIds },
      });
      let purchase = (checkoutRes.data as Record<string, any> | null)
        ?.purchase as Record<string, any> | undefined;
      let bought: Array<Record<string, any>> = Array.isArray(
        purchase?.orders
      )
        ? purchase.orders
        : [];
      if (!checkoutRes.ok || bought.length === 0) {
        return fail(
          `Melhor Envio recusou a compra do frete (verifique o saldo da conta): ${melhorEnvioErrorMessage(checkoutRes)}`
        );
      }
      meOrderIds = bought.map((entry) => String(entry.id));
      purchaseId = purchase?.id ? String(purchase.id) : undefined;
      trackingCode =
        bought
          .map((entry) => entry.tracking)
          .find(
            (value): value is string =>
              typeof value === 'string' && value.length > 0
          ) ?? trackingCode;
    }

    // Passo 3 — gerar a etiqueta.
    const generateRes = await melhorEnvioFetch('/me/shipment/generate', {
      method: 'POST',
      body: { orders: meOrderIds },
    });
    if (!generateRes.ok) {
      return fail(
        `Melhor Envio não gerou a etiqueta: ${melhorEnvioErrorMessage(generateRes)}`
      );
    }

    // Passo 4 — imprimir (devolve a URL do PDF da etiqueta).
    let printUrl: string | undefined;
    const printRes = await melhorEnvioFetch('/me/shipment/print', {
      method: 'POST',
      body: { orders: meOrderIds, mode: 'private' },
    });
    if (
      printRes.ok &&
      typeof printRes.data === 'object' &&
      printRes.data &&
      typeof (printRes.data as Record<string, any>).url === 'string'
    ) {
      printUrl = (printRes.data as Record<string, any>).url;
    }

    // Rastreio (caso não tenha vindo no checkout).
    if (!trackingCode) {
      const trackingRes = await melhorEnvioFetch(
        `/me/shipment/tracking?order_id=${encodeURIComponent(meOrderIds[0])}`
      );
      const trackingData = trackingRes.data as Record<string, any> | null;
      const code =
        trackingData?.tracking ??
        trackingData?.code ??
        (Array.isArray(trackingData?.events) ? undefined : undefined);
      if (typeof code === 'string' && code.length > 0) trackingCode = code;
    }

    return {
      status: 'ready',
      service_id: order.shipping.service_id,
      service_name: order.shipping.service_name,
      cart_ids: cartIds,
      purchase_id: purchaseId,
      me_order_ids: meOrderIds,
      tracking_code: trackingCode,
      label_url: printUrl,
      print_url: printUrl,
      updatedAt: now,
    };
  } catch (error) {
    return fail(
      error instanceof Error ? error.message : 'Falha ao gerar a etiqueta.'
    );
  }
}

// ── E-mail de venda (Zoho SMTP) ─────────────────────────────────────────────
let saleMailer: ReturnType<typeof nodemailer.createTransport> | null = null;
let saleMailerTried = false;

function getSaleMailer(): ReturnType<
  typeof nodemailer.createTransport
> | null {
  if (saleMailerTried) return saleMailer;
  saleMailerTried = true;
  const user = process.env.ZOHO_SMTP_USER?.trim() || '';
  const pass = process.env.ZOHO_SMTP_PASS?.trim() || '';
  if (!user || !pass) return null;
  saleMailer = nodemailer.createTransport({
    host: process.env.ZOHO_SMTP_HOST?.trim() || 'smtp.zoho.com',
    port: Number(process.env.ZOHO_SMTP_PORT?.trim() || 465),
    secure: true,
    auth: { user, pass },
  });
  return saleMailer;
}

function formatCustomerAddress(customer: CheckoutCustomer): string {
  const parts = [
    `${customer.address}, ${customer.number}`,
    customer.complement ? customer.complement : '',
    `${customer.district} — ${customer.city}/${customer.state_abbr}`,
    `CEP ${customer.postal_code.replace(/(\d{5})(\d{3})/, '$1-$2')}`,
  ].filter(Boolean);
  return parts.join(' · ');
}

async function sendSaleEmail(order: CheckoutOrder): Promise<SaleEmailStatus> {
  const now = new Date().toISOString();
  const mailer = getSaleMailer();
  if (!mailer) {
    return {
      sent: false,
      error: 'SMTP do Zoho não configurado no servidor.',
      sentAt: now,
    };
  }
  const productsTotalCents = order.items.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0
  );
  const freightCents =
    order.shipping?.mode === 'delivery' ? order.shipping.price_cents ?? 0 : 0;
  const paidTotalCents = order.paid_amount_cents ?? order.amountCents;
  const lines = order.items.map(
    (item) =>
      `• ${item.name} — ${item.quantity}x ${formatBRL(item.priceCents / 100)} = ${formatBRL((item.priceCents * item.quantity) / 100)}`
  );
  if (order.shipping?.mode === 'delivery') {
    lines.push(
      `• Frete — ${order.shipping.company_name ?? ''} ${order.shipping.service_name ?? ''} — ${formatBRL(freightCents / 100)}`
    );
  } else {
    lines.push('• Entrega: retirada na loja');
  }
  const paymentLabel =
    order.capture_method === 'pix'
      ? 'Pix'
      : order.installments && order.installments > 1
        ? `Cartão em ${order.installments}x`
        : 'Cartão';
  const bodyLines = [
    `Venda online confirmada — Pedido ${order.order_nsu}`,
    '',
    `Data: ${new Date(order.paidAt ?? order.createdAt).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`,
    `Pagamento: ${paymentLabel} — ${formatBRL(paidTotalCents / 100)}`,
    '',
    'Itens:',
    ...lines,
    '',
    `Produtos: ${formatBRL(productsTotalCents / 100)}`,
    `Frete: ${formatBRL(freightCents / 100)}`,
    `Total do pedido: ${formatBRL(order.amountCents / 100)}`,
    '',
  ];
  if (order.customer) {
    bodyLines.push(
      'Cliente:',
      `• ${order.customer.name} — ${order.customer.email} — ${order.customer.phone}`,
      order.customer.document ? `• CPF: ${order.customer.document}` : '',
      order.shipping?.mode === 'delivery'
        ? `• Entrega: ${formatCustomerAddress(order.customer)}`
        : '• Entrega: retirada na loja',
      ''
    );
  }
  if (order.shipment?.tracking_code) {
    bodyLines.push(`Rastreio: ${order.shipment.tracking_code}`);
  }
  if (order.shipment?.label_url) {
    bodyLines.push(`Etiqueta: ${order.shipment.label_url}`);
  }
  if (order.shipment?.status === 'error') {
    bodyLines.push(
      `Etiqueta PENDENTE: ${order.shipment.error ?? 'falha na geração'} — gere pelo painel admin.`
    );
  }
  const text = bodyLines.filter((line) => line !== '').join('\n');
  try {
    await mailer.sendMail({
      from: process.env.ZOHO_SMTP_USER?.trim(),
      to: SALE_NOTIFICATION_EMAIL,
      subject: `Venda online ${order.order_nsu} — ${formatBRL(paidTotalCents / 100)} — AUGE Notebooks`,
      text,
    });
    return { sent: true, sentAt: now };
  } catch (error) {
    return {
      sent: false,
      error: error instanceof Error ? error.message : 'Falha ao enviar e-mail.',
      sentAt: now,
    };
  }
}

// Efeitos pós-pagamento: etiqueta Melhor Envio + e-mail de venda. Roda só
// na transição created → paid (confirmInfinitePayOrder já garante isso) e
// também pelo botão "tentar novamente" do painel admin. Nunca lança exceção
// nem quebra a confirmação do pagamento; cada falha fica registrada no
// pedido para retentativa manual. O timeout de 25 s só libera a resposta
// da confirmação — o trabalho continua em segundo plano.
async function processPaidOrderSideEffects(orderNsu: string): Promise<void> {
  try {
    await Promise.race([
      runPaidOrderSideEffects(orderNsu),
      new Promise<void>((resolve) => {
        setTimeout(resolve, 25000);
      }),
    ]);
  } catch {
    // Efeitos pós-pagamento nunca quebram a confirmação.
  }
}

async function runPaidOrderSideEffects(orderNsu: string): Promise<void> {
  const orders = readOrders();
  const order = orders.find((o) => o.order_nsu === orderNsu);
  if (!order || order.status !== 'paid') return;
  if (
    order.shipment &&
    (order.shipment.status === 'ready' ||
      order.shipment.status === 'processing')
  ) {
    return;
  }
  order.shipment = {
    status: 'processing',
    service_id: order.shipping?.service_id,
    service_name: order.shipping?.service_name,
    updatedAt: new Date().toISOString(),
  };
  writeOrders(orders);
  const shipment = await runMelhorEnvioShipment(order);
  const fresh = readOrders();
  const target = fresh.find((o) => o.order_nsu === orderNsu);
  if (target) {
    target.shipment = shipment;
    writeOrders(fresh);
  }
  const ordersAfterShipment = readOrders();
  const targetForEmail = ordersAfterShipment.find(
    (o) => o.order_nsu === orderNsu
  );
  if (!targetForEmail || targetForEmail.saleEmail?.sent) return;
  targetForEmail.saleEmail = { sent: false };
  writeOrders(ordersAfterShipment);
  const emailStatus = await sendSaleEmail(targetForEmail);
  const freshEmail = readOrders();
  const targetEmail = freshEmail.find((o) => o.order_nsu === orderNsu);
  if (targetEmail) {
    targetEmail.saleEmail = emailStatus;
    writeOrders(freshEmail);
  }
}

function normalizeEmail(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase().slice(0, 120);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createSessionToken(user: AuthUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
      exp: Date.now() + 1000 * 60 * 60 * 12,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): AuthUser | null {
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as {
      id?: string;
      role?: UserRole;
      email?: string;
      name?: string;
      exp?: number;
    };
    if (
      (parsed.role !== 'admin' && parsed.role !== 'customer') ||
      typeof parsed.email !== 'string' ||
      typeof parsed.name !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return {
      id: typeof parsed.id === 'string' ? parsed.id : 'user',
      role: parsed.role,
      email: parsed.email,
      name: parsed.name,
    };
  } catch {
    return null;
  }
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.startsWith('::ffff:') ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('fe80:') ||
    lower.endsWith('.local')
  ) {
    return true;
  }
  if (/^10\./.test(lower)) return true;
  if (/^192\.168\./.test(lower)) return true;
  if (/^169\.254\./.test(lower)) return true;
  const m172 = lower.match(/^172\.(\d+)\./);
  if (m172) {
    const oct = Number(m172[1]);
    if (oct >= 16 && oct <= 31) return true;
  }
  return false;
}

function sanitizeImageSource(rawSrc: unknown): string {
  if (typeof rawSrc !== 'string') {
    return '/src/assets/images/asus_vivobook_studio_1796412071028.jpg';
  }
  const src = rawSrc.trim();
  if (!src) {
    return '/src/assets/images/asus_vivobook_studio_1796412071028.jpg';
  }
  if (
    src.startsWith('/uploads/') ||
    src.startsWith('/src/assets/') ||
    src.startsWith('/assets/')
  ) {
    if (src.includes('..')) {
      throw new Error('Caminho de imagem inválido.');
    }
    return src;
  }
  let parsed: URL;
  try {
    parsed = new URL(src);
  } catch {
    throw new Error('URL de imagem inválida.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Apenas URLs HTTP/HTTPS são permitidas para imagens.');
  }
  if (isPrivateOrLoopbackHost(parsed.hostname)) {
    throw new Error('Host de imagem não permitido.');
  }
  return parsed.toString();
}

function saveBase64Upload(dataUrl: string): string {
  const match = dataUrl.match(
    /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/
  );
  if (!match) {
    throw new Error('Formato inválido. Envie PNG, JPG ou WebP.');
  }
  const mime = match[1];
  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
    throw new Error('A imagem deve ter no máximo 4 MB.');
  }
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const filename = `prod-${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Caminho de upload inválido.');
  }
  ensureDirs();
  fs.writeFileSync(targetPath, buffer);
  return `/uploads/${filename}`;
}

function cleanText(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function parseBRLNumber(rawPrice: unknown, fallback = 0): number {
  if (typeof rawPrice === 'number' && Number.isFinite(rawPrice) && rawPrice >= 0) {
    return Math.round(rawPrice * 100) / 100;
  }
  if (typeof rawPrice === 'string') {
    const cleaned = rawPrice
      .replace(/[^\d.,]/g, '')
      .replace(/\.(?=\d{3}(?:\D|$))/g, '')
      .replace(',', '.');
    const num = Number(cleaned);
    if (Number.isFinite(num) && num >= 0) {
      return Math.round(num * 100) / 100;
    }
  }
  return fallback;
}

function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function slugifyId(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  return `${base || 'produto'}-${crypto.randomBytes(2).toString('hex')}`;
}

function normalizeProductInput(
  body: Record<string, unknown>,
  createdVia: StoreProduct['createdVia']
): StoreProduct {
  const name = cleanText(body.name, 120);
  if (!name) {
    throw new Error('O nome do produto é obrigatório.');
  }

  const fullPrice = parseBRLNumber(body.fullPrice ?? body.price ?? body.priceLabel, 0);
  const priceLabel =
    cleanText(body.priceLabel, 80) ||
    (fullPrice > 0 ? `${formatBRL(fullPrice)} no Pix` : 'Sob consulta');

  const secondaryPriceLabel = cleanText(body.secondaryPriceLabel, 80) || undefined;

  const rawCategories = Array.isArray(body.categories)
    ? body.categories
    : typeof body.category === 'string'
      ? [body.category]
      : ['notebooks'];

  const categories = rawCategories
    .map((c) => String(c).trim().toLowerCase())
    .filter((c): c is Exclude<ProductCategory, 'all'> =>
      (VALID_CATEGORIES as string[]).includes(c)
    );

  const safeCategories: Exclude<ProductCategory, 'all'>[] =
    categories.length > 0 ? Array.from(new Set(categories)) : ['notebooks'];

  const rawArea = String(body.area ?? 'trabalho').trim().toLowerCase();
  const safeArea: Exclude<UsageArea, 'all'> =
    rawArea in VALID_AREAS ? (rawArea as Exclude<UsageArea, 'all'>) : 'trabalho';

  const stockRaw = Number(body.stockCount ?? 1);
  const stockCount =
    Number.isFinite(stockRaw) && stockRaw >= 0 ? Math.min(999, Math.floor(stockRaw)) : 1;

  const stockStatus: StoreProduct['stockStatus'] =
    body.stockStatus === 'Últimas unidades' || stockCount === 1
      ? body.stockStatus === 'Últimas unidades'
        ? 'Últimas unidades'
        : 'Pronta entrega'
      : 'Pronta entrega';

  let photoSrc: string;
  if (typeof body.photoDataUrl === 'string' && body.photoDataUrl.startsWith('data:image/')) {
    photoSrc = saveBase64Upload(body.photoDataUrl);
  } else {
    photoSrc = sanitizeImageSource(body.photoSrc ?? body.photoUrl ?? body.imageUrl);
  }

  const rawSpecs = Array.isArray(body.specs)
    ? body.specs.map((s) => cleanText(s, 140)).filter(Boolean).slice(0, 8)
    : typeof body.specsText === 'string'
      ? body.specsText
          .split('\n')
          .map((s) => cleanText(s, 140))
          .filter(Boolean)
          .slice(0, 8)
      : [];

  const description =
    cleanText(body.description, 420) ||
    `${name} disponível com curadoria técnica AUGE Notebooks em Brasília.`;

  const swatchHex = cleanText(body.swatchHex, 16) || '#0071e3';
  const safeSwatchHex = /^#[0-9a-fA-F]{6}$/.test(swatchHex) ? swatchHex : '#0071e3';
  const swatchLabel = cleanText(body.swatchLabel, 40) || 'Padrão';

  return {
    id: cleanText(body.id, 64) || slugifyId(name),
    sku:
      cleanText(body.sku, 32).toUpperCase() ||
      `AG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    categories: safeCategories,
    subfolder: cleanText(body.subfolder, 48) || 'Curadoria AUGE',
    area: safeArea,
    areaLabel: VALID_AREAS[safeArea],
    stockCount,
    stockStatus,
    conditionTag: cleanText(body.conditionTag, 64) || 'Pronta entrega · Revisado',
    name,
    priceLabel,
    secondaryPriceLabel,
    fullPrice,
    description,
    specs:
      rawSpecs.length > 0
        ? rawSpecs
        : [description, 'Garantia e conferência presencial em Brasília / DF'],
    swatches: [{ id: 'primary', label: swatchLabel, hex: safeSwatchHex }],
    photoSrc,
    configSize: body.configSize === '16' ? '16' : '14',
    configFinish:
      body.configFinish === 'titanium-silver' ? 'titanium-silver' : 'space-black',
    createdVia,
    updatedAt: new Date().toISOString(),
  };
}

function appendActivity(
  store: PersistedStore,
  entry: Omit<AdminActivityItem, 'id' | 'timestamp'>
): void {
  store.activities.unshift({
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  store.activities = store.activities.slice(0, 40);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticação administrativa necessária.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const user = verifySessionToken(token);
  if (!user) {
    res.status(401).json({ error: 'Sessão expirada ou inválida.' });
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Acesso restrito ao administrador.' });
    return;
  }
  next();
}

function requireGptActionsAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token Bearer da integração ausente.' });
    return;
  }
  const supplied = authHeader.slice(7).trim();
  const envToken = process.env.GPT_ACTIONS_TOKEN?.trim();
  if (envToken) {
    const a = Buffer.from(supplied);
    const b = Buffer.from(envToken);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      next();
      return;
    }
  }
  const store = readStore();
  if (store.gptActionsTokenHash) {
    const suppliedHash = Buffer.from(hashToken(supplied));
    const storedHash = Buffer.from(store.gptActionsTokenHash);
    if (
      suppliedHash.length === storedHash.length &&
      crypto.timingSafeEqual(suppliedHash, storedHash)
    ) {
      next();
      return;
    }
  }
  res.status(401).json({ error: 'Token Bearer inválido para integração ChatGPT.' });
}

function resolveLocalUploadToDataUrl(photoSrc: string): string | null {
  if (!photoSrc.startsWith('/uploads/')) return null;
  const filename = photoSrc.slice('/uploads/'.length);
  const fullPath = path.resolve(UPLOADS_DIR, filename);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(fullPath)) {
    return null;
  }
  const ext = path.extname(filename).toLowerCase();
  const mime =
    ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const buf = fs.readFileSync(fullPath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function getBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/+$/, '');
  }
  const hostHeader =
    (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0] ||
    req.headers.host ||
    `localhost:${PORT}`;
  const protoHeader =
    (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0] ||
    req.protocol ||
    'http';
  const proto = hostHeader.includes('.run.app') ? 'https' : protoHeader;
  return `${proto}://${hostHeader}`;
}

// ── Pré-visualização de link (Open Graph) ──────────────────────────────────
// Ao compartilhar https://augenotebooks.com.br/?produto=<id> (WhatsApp etc.),
// o robô da prévia lê só o HTML inicial (SPA não executa). Por isso o
// servidor injeta no <head> as tags do produto: foto, nome e preço no Pix.
// Sem produto válido, injeta as tags genéricas da loja.
const SITE_ORIGIN = 'https://augenotebooks.com.br';
const SITE_TITLE = 'AUGE Notebooks — Tecnologia no nível mais alto';
const SITE_DESCRIPTION =
  'Notebooks, Apple, computadores e tecnologia com qualidade, segurança, retirada em Brasília / DF e envio para todo o Brasil.';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function absoluteImageUrl(src: unknown): string | null {
  if (typeof src !== 'string') return null;
  const clean = src.trim();
  if (!clean || clean.startsWith('data:')) return null;
  if (/^https?:\/\//i.test(clean)) return clean;
  if (clean.startsWith('/') && !clean.includes('..')) {
    return `${SITE_ORIGIN}${clean}`;
  }
  return null;
}

interface OgTags {
  title: string;
  description: string;
  image: string | null;
  url: string;
  type: string;
}

function productOgTags(product: StoreProduct): OgTags {
  const raw = product as unknown as Record<string, unknown>;
  const gallery = Array.isArray(raw.galleryPhotoUrls)
    ? raw.galleryPhotoUrls
    : Array.isArray(raw.gallery)
      ? raw.gallery
      : [];
  const image =
    absoluteImageUrl(product.photoSrc) ??
    gallery.map(absoluteImageUrl).find((u): u is string => Boolean(u)) ??
    null;
  const pixPrice =
    typeof product.fullPrice === 'number' && product.fullPrice > 0
      ? product.fullPrice * 0.85
      : 0;
  const priceText = pixPrice > 0 ? `${formatBRL(pixPrice)} no Pix` : '';
  const condition =
    typeof product.conditionTag === 'string' && product.conditionTag.trim()
      ? product.conditionTag.trim()
      : '';
  const summary =
    typeof product.description === 'string' ? product.description.trim() : '';
  const description = [priceText, condition, summary]
    .filter(Boolean)
    .join(' · ')
    .slice(0, 300);
  return {
    title: `${product.name} — AUGE Notebooks`,
    description: description || SITE_DESCRIPTION,
    image,
    url: `${SITE_ORIGIN}/?produto=${encodeURIComponent(product.id)}`,
    type: 'product',
  };
}

function renderOgHead(tags: OgTags): string {
  const lines = [
    `<meta name="description" content="${escapeHtml(tags.description)}" />`,
    `<meta property="og:title" content="${escapeHtml(tags.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(tags.description)}" />`,
    `<meta property="og:type" content="${escapeHtml(tags.type)}" />`,
    `<meta property="og:url" content="${escapeHtml(tags.url)}" />`,
    `<meta property="og:site_name" content="AUGE Notebooks" />`,
    `<meta property="og:locale" content="pt_BR" />`,
  ];
  if (tags.image) {
    lines.push(
      `<meta property="og:image" content="${escapeHtml(tags.image)}" />`
    );
  }
  lines.push(
    `<meta name="twitter:card" content="${tags.image ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${escapeHtml(tags.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(tags.description)}" />`
  );
  if (tags.image) {
    lines.push(
      `<meta name="twitter:image" content="${escapeHtml(tags.image)}" />`
    );
  }
  return lines.join('\n    ');
}

function injectOgTags(indexHtml: string, tags: OgTags): string {
  let html = indexHtml;
  // Remove title/description/og/twitter existentes para não duplicar.
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  html = html.replace(
    /<meta[^>]+(?:name|property)=["'](?:description|og:[^"']+|twitter:[^"']+)["'][^>]*>\s*/gi,
    ''
  );
  const head = `<title>${escapeHtml(tags.title)}</title>\n    ${renderOgHead(tags)}`;
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `    ${head}\n  </head>`);
  }
  return `${head}\n${html}`;
}

let cachedIndexHtml: { mtimeMs: number; html: string } | null = null;

function readIndexHtml(indexPath: string): string {
  const stat = fs.statSync(indexPath);
  if (cachedIndexHtml && cachedIndexHtml.mtimeMs === stat.mtimeMs) {
    return cachedIndexHtml.html;
  }
  const html = fs.readFileSync(indexPath, 'utf8');
  cachedIndexHtml = { mtimeMs: stat.mtimeMs, html };
  return html;
}

function sendSpaIndex(req: Request, res: Response, indexPath: string): void {
  try {
    const productId =
      typeof req.query.produto === 'string' ? req.query.produto.trim() : '';
    let tags: OgTags = {
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      image: null,
      url: `${SITE_ORIGIN}/`,
      type: 'website',
    };
    if (productId) {
      const product = readStore().products.find((p) => p.id === productId);
      if (product) tags = productOgTags(product);
    }
    const html = injectOgTags(readIndexHtml(indexPath), tags);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(html);
  } catch {
    res.sendFile(indexPath);
  }
}

async function startServer(): Promise<void> {
  ensureDirs();
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  // ── Segurança: cabeçalhos e limite de requisições ────────────────────────
  app.use((_req, res, next) => {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
    next();
  });

  const rateBuckets = new Map<string, { count: number; resetAt: number }>();
  const RATE_RULES: Array<{ path: string; limit: number; windowMs: number }> = [
    { path: '/api/auth/login', limit: 10, windowMs: 15 * 60_000 },
    { path: '/api/auth/register', limit: 10, windowMs: 15 * 60_000 },
    { path: '/api/auth/admin-setup', limit: 5, windowMs: 15 * 60_000 },
    { path: '/api/checkout/create', limit: 20, windowMs: 60 * 60_000 },
    { path: '/api/checkout/shipping-quote', limit: 60, windowMs: 60 * 60_000 },
    { path: '/api/coupons/welcome/validate', limit: 30, windowMs: 60 * 60_000 },
    { path: '/api/', limit: 600, windowMs: 15 * 60_000 },
  ];
  app.use((req, res, next) => {
    const rule = RATE_RULES.find((item) => req.path.startsWith(item.path));
    if (!rule) return next();
    const ip =
      (req.headers['cf-connecting-ip'] as string | undefined) || req.ip || 'unknown';
    const now = Date.now();
    const key = `${rule.path}:${ip}`;
    let bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + rule.windowMs };
      rateBuckets.set(key, bucket);
    }
    bucket.count += 1;
    if (rateBuckets.size > 10_000) {
      for (const [bucketKey, value] of rateBuckets) {
        if (value.resetAt <= now) rateBuckets.delete(bucketKey);
      }
    }
    if (bucket.count > rule.limit) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({
        error: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
      });
    }
    return next();
  });

  // Serve uploaded product photos safely
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  // ── Public Catalog Read ──────────────────────────────────────────────────
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/products', (_req, res) => {
    const store = readStore();
    const white = store.products.find(product => product.id === 'jbl-tune-520bt-branco');
    const black = store.products.find(product => product.id === 'jbl-tune-530bt-preto');
    if (!white || !black) return res.json({ products: store.products });

    const variant = (product: StoreProduct, label: string, hex: string, specs: string[]) => ({
      id: product.id, sku: product.sku, name: product.name, label, hex,
      photoSrc: product.photoSrc, stockCount: product.stockCount,
      stockStatus: product.stockStatus, specs,
      description: product.description,
    });
    const combined: StoreProduct = {
      ...white,
      name: 'Fone JBL Tune 520BT / 530BT',
      stockCount: white.stockCount + black.stockCount,
      swatches: [],
      variants: [
        variant(white, 'Branco', '#f5f5f5', ['Bluetooth 5.3', 'Até 57 h de bateria', '157 g']),
        variant(black, 'Preto', '#111111', ['Bluetooth 6.0', 'Até 76 h de bateria', '152 g', 'Nº de série MM0354-AQ0072439']),
      ],
    };
    return res.json({ products: store.products.flatMap(product =>
      product.id === black.id ? [] : [product.id === white.id ? combined : product]
    ) });
  });


function parseCheckoutCustomer(raw: unknown): {
  customer?: CheckoutCustomer;
  error?: string;
} {
  if (typeof raw !== 'object' || !raw) {
    return { error: 'Informe os dados de entrega.' };
  }
  const record = raw as Record<string, unknown>;
  const text = (value: unknown): string =>
    typeof value === 'string' ? value.trim() : '';
  const name = text(record.name);
  const email = normalizeEmail(record.email);
  const phone = text(record.phone).replace(/\D/g, '');
  const document = text(record.document).replace(/\D/g, '');
  const postal_code = text(record.postal_code).replace(/\D/g, '');
  const address = text(record.address);
  const number = text(record.number);
  const complement = text(record.complement);
  const district = text(record.district);
  const city = text(record.city);
  const state_abbr = text(record.state_abbr).toUpperCase();
  if (name.length < 3) return { error: 'Informe seu nome completo.' };
  if (!isValidEmail(email)) return { error: 'Informe um e-mail válido.' };
  if (phone.length < 10 || phone.length > 11) {
    return { error: 'Informe um telefone com DDD.' };
  }
  if (document && document.length !== 11) {
    return { error: 'CPF inválido.' };
  }
  if (postal_code.length !== 8) {
    return { error: 'Informe um CEP válido com 8 dígitos.' };
  }
  if (address.length < 3) return { error: 'Informe a rua/avenida de entrega.' };
  if (!number) return { error: 'Informe o número do endereço.' };
  if (district.length < 2) return { error: 'Informe o bairro.' };
  if (city.length < 2) return { error: 'Informe a cidade.' };
  if (!/^[A-Z]{2}$/.test(state_abbr)) {
    return { error: 'Informe a UF com 2 letras.' };
  }
  return {
    customer: {
      name,
      email,
      phone,
      document: document || undefined,
      postal_code,
      address,
      number,
      complement: complement || undefined,
      district,
      city,
      state_abbr,
    },
  };
}

  // ── Cotação de frete (Melhor Envio) ───────────────────────────────────────
  // POST /api/checkout/shipping-quote { postal_code, items: [{id, quantity}] }
  // Sem MELHOR_ENVIO_TOKEN responde 503 com mensagem clara — a compra online
  // continua funcionando como retirada na loja.
  app.post('/api/checkout/shipping-quote', async (req, res) => {
    if (!getMelhorEnvioToken()) {
      res.status(503).json({
        error:
          'Frete indisponível no momento. Você pode concluir a compra com retirada na loja.',
      });
      return;
    }
    const postalCode = String(req.body?.postal_code ?? '').replace(/\D/g, '');
    if (postalCode.length !== 8) {
      res.status(400).json({ error: 'Informe um CEP válido com 8 dígitos.' });
      return;
    }
    const rawItems = (req.body as { items?: unknown } | undefined)?.items;
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      res.status(400).json({ error: 'Informe ao menos um item.' });
      return;
    }
    const store = readStore();
    const cartItems: Array<{ product: StoreProduct; quantity: number }> = [];
    for (const raw of rawItems) {
      const item = raw as { id?: unknown; quantity?: unknown };
      const id = typeof item.id === 'string' ? item.id.trim() : '';
      const quantity =
        typeof item.quantity === 'number' && Number.isInteger(item.quantity)
          ? item.quantity
          : 0;
      const product = store.products.find((entry) => entry.id === id);
      if (!product) {
        res.status(400).json({ error: `Produto não encontrado: ${id || '?'}.` });
        return;
      }
      if (quantity < 1 || quantity > product.stockCount) {
        res.status(400).json({
          error: `Quantidade indisponível para ${product.name} (estoque: ${product.stockCount}).`,
        });
        return;
      }
      cartItems.push({ product, quantity });
    }
    const result = await calculateMelhorEnvioQuotes(postalCode, cartItems);
    if (result.error) {
      res.status(502).json({
        error: 'Não foi possível calcular o frete agora. Tente novamente.',
      });
      return;
    }
    res.json({
      origin_postal_code: MELHOR_ENVIO_ORIGIN_CEP,
      options: result.options,
    });
  });

  // ── InfinitePay Checkout Integrado (pagamento online) ────────────────────
  app.post('/api/checkout/create', async (req, res) => {
    const config = getInfinitePayConfig();
    if (!config) {
      res.status(503).json({
        error:
          'Pagamento online ainda não configurado. Fale com a equipe AUGE pelo WhatsApp para concluir a compra.',
      });
      return;
    }

    const rawItems = (req.body as { items?: unknown } | undefined)?.items;
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      res.status(400).json({ error: 'Informe ao menos um item para pagar.' });
      return;
    }

    const store = readStore();
    const linkItems: Array<{ description: string; price: number; quantity: number }> =
      [];
    const orderItems: CheckoutOrderItem[] = [];
    for (const raw of rawItems) {
      const item = raw as { id?: unknown; quantity?: unknown };
      const id = typeof item.id === 'string' ? item.id.trim() : '';
      const quantity =
        typeof item.quantity === 'number' && Number.isInteger(item.quantity)
          ? item.quantity
          : 0;
      const product = store.products.find((p) => p.id === id);
      if (!product) {
        res
          .status(400)
          .json({ error: `Produto não encontrado: ${id || '?'}.` });
        return;
      }
      if (quantity < 1 || quantity > product.stockCount) {
        res.status(400).json({
          error: `Quantidade indisponível para ${product.name} (estoque: ${product.stockCount}).`,
        });
        return;
      }
      if (!(product.fullPrice > 0)) {
        res
          .status(400)
          .json({ error: `Preço indisponível para ${product.name}.` });
        return;
      }
      const priceCents = Math.round(product.fullPrice * 100);
      linkItems.push({ description: product.name, price: priceCents, quantity });
      orderItems.push({
        id: product.id,
        name: product.name,
        quantity,
        priceCents,
      });
    }

    // Frete (opcional): quando o cliente escolheu entrega no carrinho, o
    // frete vem como item avulso no link da InfinitePay e fica salvo no
    // pedido. O valor é validado com uma nova cotação no servidor — o
    // cliente não define o preço do frete. Sem frete, a compra é retirada
    // na loja (comportamento atual, mantido para a compra direta).
    let customer: CheckoutCustomer | undefined;
    let shipping: CheckoutShipping = { mode: 'pickup' };
    const rawShipping = (req.body as { shipping?: unknown } | undefined)
      ?.shipping;
    if (
      rawShipping &&
      typeof rawShipping === 'object' &&
      (rawShipping as Record<string, unknown>).mode === 'delivery'
    ) {
      const parsed = parseCheckoutCustomer(
        (req.body as { customer?: unknown } | undefined)?.customer
      );
      if (parsed.error || !parsed.customer) {
        res.status(400).json({ error: parsed.error });
        return;
      }
      customer = parsed.customer;
      const serviceId = Number(
        (rawShipping as Record<string, unknown>).service_id
      );
      const quotedPriceCents = Number(
        (rawShipping as Record<string, unknown>).price_cents
      );
      if (!serviceId || !(quotedPriceCents > 0)) {
        res.status(400).json({ error: 'Escolha uma opção de frete.' });
        return;
      }
      if (!getMelhorEnvioToken()) {
        res.status(503).json({
          error:
            'Frete indisponível no momento. Conclua a compra com retirada na loja.',
        });
        return;
      }
      const cartItemsForQuote = orderItems
        .map((item) => {
          const product = store.products.find((entry) => entry.id === item.id);
          return product ? { product, quantity: item.quantity } : null;
        })
        .filter(
          (entry): entry is { product: StoreProduct; quantity: number } =>
            entry !== null
        );
      const quotes = await calculateMelhorEnvioQuotes(
        customer.postal_code,
        cartItemsForQuote
      );
      if (quotes.error) {
        res.status(502).json({
          error:
            'Não foi possível validar o frete agora. Tente novamente ou escolha retirada na loja.',
        });
        return;
      }
      const chosen = quotes.options.find(
        (option) => option.service_id === serviceId
      );
      if (!chosen) {
        res.status(400).json({
          error:
            'A opção de frete escolhida não está mais disponível. Calcule o frete novamente.',
        });
        return;
      }
      if (chosen.price_cents !== quotedPriceCents) {
        res.status(400).json({
          error: 'O valor do frete mudou. Calcule o frete novamente.',
        });
        return;
      }
      shipping = {
        mode: 'delivery',
        service_id: chosen.service_id,
        service_name: chosen.service_name,
        company_name: chosen.company_name,
        price_cents: chosen.price_cents,
        delivery_days: chosen.delivery_time,
        delivery_range_min: chosen.delivery_range_min,
        delivery_range_max: chosen.delivery_range_max,
      };
      linkItems.push({
        description: `Frete — ${chosen.company_name} ${chosen.service_name}`,
        price: chosen.price_cents,
        quantity: 1,
      });
    }

    const amountCents = linkItems.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0
    );
    if (amountCents < 100) {
      res
        .status(400)
        .json({ error: 'O valor mínimo para pagamento online é R$ 1,00.' });
      return;
    }

    const orderNsu = `auge-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const validUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    let checkoutUrl = '';
    try {
      const linkRes = await fetch(INFINITEPAY_LINKS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': config.apiKey,
        },
        body: JSON.stringify({
          handle: config.handle,
          items: linkItems,
          order_nsu: orderNsu,
          redirect_url: INFINITEPAY_REDIRECT_URL,
          webhook_url: INFINITEPAY_WEBHOOK_URL,
          options: {
            discounts: { pix: INFINITEPAY_PIX_DISCOUNT },
            single_payment: true,
            require_delivery_address: false,
            valid_until: validUntil,
          },
        }),
      });
      const linkData = (await linkRes.json().catch(() => null)) as {
        url?: unknown;
      } | null;
      checkoutUrl =
        typeof linkData?.url === 'string' ? linkData.url : '';
      if (!linkRes.ok || !checkoutUrl) throw new Error('link recusado');
    } catch {
      res.status(502).json({
        error:
          'Não foi possível criar o pagamento online. Tente novamente ou compre pelo WhatsApp.',
      });
      return;
    }

    const orders = readOrders();
    orders.push({
      order_nsu: orderNsu,
      items: orderItems,
      amountCents,
      status: 'created',
      checkout_url: checkoutUrl,
      createdAt: new Date().toISOString(),
      customer,
      shipping,
    });
    writeOrders(orders);

    res.json({ checkout_url: checkoutUrl, order_nsu: orderNsu });
  });

  app.post('/api/checkout/webhook', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const orderNsu =
      typeof body.order_nsu === 'string' ? body.order_nsu : '';
    const transactionNsu =
      typeof body.transaction_nsu === 'string' ? body.transaction_nsu : '';
    const slug =
      typeof body.invoice_slug === 'string'
        ? body.invoice_slug
        : typeof body.slug === 'string'
          ? body.slug
          : '';
    if (orderNsu && transactionNsu && slug) {
      await confirmInfinitePayOrder(orderNsu, slug, transactionNsu);
    }
    res.status(200).json({ ok: true });
  });

  app.get('/api/checkout/confirm', async (req, res) => {
    const orderNsu =
      typeof req.query.order_nsu === 'string' ? req.query.order_nsu : '';
    const slug = typeof req.query.slug === 'string' ? req.query.slug : '';
    const transactionNsu =
      typeof req.query.transaction_nsu === 'string'
        ? req.query.transaction_nsu
        : '';
    if (!orderNsu || !slug || !transactionNsu) {
      res.status(400).json({ error: 'Parâmetros de confirmação incompletos.' });
      return;
    }
    if (!getInfinitePayConfig()) {
      res
        .status(503)
        .json({ error: 'Pagamento online ainda não configurado.' });
      return;
    }
    const result = await confirmInfinitePayOrder(
      orderNsu,
      slug,
      transactionNsu
    );
    if (!result.found) {
      res.status(404).json({ error: 'Pedido não encontrado.' });
      return;
    }
    res.json({
      paid: result.paid,
      order_nsu: orderNsu,
      status: result.paid ? 'paid' : 'awaiting',
    });
  });

  // ── Unified Auth (Admin & Customer Accounts) ─────────────────────────────
  app.post('/api/coupons/welcome/validate', (req, res) => {
    const authorization = req.headers.authorization;
    const user = authorization?.startsWith('Bearer ')
      ? verifySessionToken(authorization.slice(7).trim())
      : null;
    const customer = user?.role === 'customer'
      ? readStore().customers.find(entry => entry.id === user.id)
      : undefined;
    if (!customer) return res.status(401).json({ error: 'Entre ou cadastre-se para usar o cupom.' });
    if (String(req.body?.code ?? '').trim().toUpperCase() !== 'BEMVINDO5') {
      return res.status(400).json({ error: 'Cupom inválido.' });
    }
    if (customer.welcomeCouponUsedAt) {
      return res.status(409).json({ error: 'Cupom já utilizado nesta conta' });
    }
    return res.json({ eligible: true });
  });

  app.post('/api/admin/coupons/welcome/confirm', requireAdminAuth, (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const store = readStore();
    const customer = store.customers.find(entry => entry.email.toLowerCase() === email);
    if (!customer) return res.status(404).json({ error: 'Conta de cliente não encontrada.' });
    if (customer.welcomeCouponUsedAt) {
      return res.status(409).json({ error: 'Cupom já utilizado nesta conta' });
    }
    customer.welcomeCouponUsedAt = new Date().toISOString();
    writeStore(store);
    return res.json({ confirmed: true });
  });

  app.get('/api/auth/status', (req, res) => {
    const store = readStore();
    const envPass = process.env.AUGE_ADMIN_PASSCODE?.trim() || '';
    const hasAdminConfigured = Boolean(envPass || store.adminAccount);
    const authHeader = req.headers.authorization;
    const sessionUser = authHeader?.startsWith('Bearer ')
      ? verifySessionToken(authHeader.slice(7).trim())
      : null;

    res.json({
      authenticated: Boolean(sessionUser),
      user: sessionUser,
      needsAdminSetup: !hasAdminConfigured,
      usingEnvPasscode: Boolean(envPass),
    });
  });

  app.post('/api/auth/admin-setup', (req, res) => {
    const envPass = process.env.AUGE_ADMIN_PASSCODE?.trim();
    if (envPass) {
      res.status(409).json({
        error: 'O acesso administrativo já está configurado no servidor.',
      });
      return;
    }
    const store = readStore();
    if (store.adminAccount) {
      res.status(409).json({
        error: 'A conta administrativa já foi ativada.',
      });
      return;
    }

    const email = normalizeEmail(req.body?.email);
    const password =
      typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Informe um e-mail administrativo válido.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res
        .status(400)
        .json({ error: 'Defina uma senha com no mínimo 6 caracteres.' });
      return;
    }
    if (store.customers.some((c) => c.email === email)) {
      res.status(409).json({
        error: 'Este e-mail já está cadastrado como cliente. Use outro e-mail.',
      });
      return;
    }

    store.adminAccount = {
      email,
      passwordHash: hashPassword(password),
      updatedAt: new Date().toISOString(),
    };
    store.adminPasswordHash = null;
    appendActivity(store, {
      source: 'system',
      action: 'Administrador configurado',
      productName: 'Conta Admin AUGE',
      summary: `Conta administrativa registrada com segurança.`,
    });
    writeStore(store);

    const adminUser: AuthUser = {
      id: 'admin',
      role: 'admin',
      name: 'Administrador AUGE',
      email,
    };
    res.status(201).json({
      token: createSessionToken(adminUser),
      user: adminUser,
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const store = readStore();
    const name = cleanText(req.body?.name, 80);
    const email = normalizeEmail(req.body?.email);
    const password =
      typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Informe seu nome completo.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Informe um endereço de e-mail válido.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res
        .status(400)
        .json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
      return;
    }

    const envAdminEmail = normalizeEmail(
      process.env.AUGE_ADMIN_EMAIL || 'admin@augenotebooks.com.br'
    );
    const conflictsWithAdmin =
      (process.env.AUGE_ADMIN_PASSCODE?.trim() && email === envAdminEmail) ||
      store.adminAccount?.email === email;

    if (conflictsWithAdmin || store.customers.some((c) => c.email === email)) {
      res
        .status(409)
        .json({ error: 'Este e-mail já possui cadastro. Faça login.' });
      return;
    }

    const newCustomer: PersistedCustomer = {
      id: `cust-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    store.customers.push(newCustomer);
    writeStore(store);

    const user: AuthUser = {
      id: newCustomer.id,
      role: 'customer',
      name: newCustomer.name,
      email: newCustomer.email,
    };
    res.status(201).json({
      token: createSessionToken(user),
      user,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password =
      typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Informe seu e-mail e senha.' });
      return;
    }

    const store = readStore();
    const envPass = process.env.AUGE_ADMIN_PASSCODE?.trim();
    const envAdminEmail = normalizeEmail(
      process.env.AUGE_ADMIN_EMAIL || 'admin@augenotebooks.com.br'
    );

    if (envPass && email === envAdminEmail) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPass);
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        const adminUser: AuthUser = {
          id: 'admin',
          role: 'admin',
          name: 'Administrador AUGE',
          email: envAdminEmail,
        };
        res.json({
          token: createSessionToken(adminUser),
          user: adminUser,
        });
        return;
      }
      res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      return;
    }

    if (store.adminAccount && email === store.adminAccount.email) {
      if (verifyPasswordHash(password, store.adminAccount.passwordHash)) {
        const adminUser: AuthUser = {
          id: 'admin',
          role: 'admin',
          name: 'Administrador AUGE',
          email: store.adminAccount.email,
        };
        res.json({
          token: createSessionToken(adminUser),
          user: adminUser,
        });
        return;
      }
      res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      return;
    }

    const customer = store.customers.find((c) => c.email === email);
    if (customer && verifyPasswordHash(password, customer.passwordHash)) {
      const user: AuthUser = {
        id: customer.id,
        role: 'customer',
        name: customer.name,
        email: customer.email,
      };
      res.json({
        token: createSessionToken(user),
        user,
      });
      return;
    }

    res.status(401).json({ error: 'E-mail ou senha incorretos.' });
  });

  // ── Admin Credentials Update (Email & Password inside Dashboard) ─────────
  app.put('/api/admin/credentials', requireAdminAuth, (req, res) => {
    const envPass = process.env.AUGE_ADMIN_PASSCODE?.trim();
    const store = readStore();
    const currentPassword =
      typeof req.body?.currentPassword === 'string'
        ? req.body.currentPassword.trim()
        : '';
    const newEmail = normalizeEmail(req.body?.newEmail);
    const newPassword =
      typeof req.body?.newPassword === 'string'
        ? req.body.newPassword.trim()
        : '';

    if (!currentPassword) {
      res.status(400).json({ error: 'Informe sua senha atual para confirmar.' });
      return;
    }
    if (!isValidEmail(newEmail)) {
      res.status(400).json({ error: 'Informe um novo e-mail válido.' });
      return;
    }
    if (newPassword && (newPassword.length < 6 || newPassword.length > 128)) {
      res
        .status(400)
        .json({ error: 'A nova senha deve ter entre 6 e 128 caracteres.' });
      return;
    }

    // Verify current password against active admin credential
    let currentValid = false;
    if (envPass) {
      const a = Buffer.from(currentPassword);
      const b = Buffer.from(envPass);
      currentValid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (store.adminAccount) {
      currentValid = verifyPasswordHash(
        currentPassword,
        store.adminAccount.passwordHash
      );
    }

    if (!currentValid) {
      res.status(401).json({ error: 'Senha atual incorreta.' });
      return;
    }

    if (store.customers.some((c) => c.email === newEmail)) {
      res.status(409).json({
        error: 'Este e-mail já está em uso por uma conta de cliente.',
      });
      return;
    }

    if (envPass && newPassword) {
      res.status(400).json({
        error:
          'A senha fixa está controlada por variável de ambiente (AUGE_ADMIN_PASSCODE). Remova a variável ou atualize-a nos Secrets.',
      });
      return;
    }

    const updatedHash = newPassword
      ? hashPassword(newPassword)
      : store.adminAccount?.passwordHash || hashPassword(currentPassword);

    store.adminAccount = {
      email: newEmail,
      passwordHash: updatedHash,
      updatedAt: new Date().toISOString(),
    };
    appendActivity(store, {
      source: 'system',
      action: 'Credenciais admin atualizadas',
      productName: 'Segurança AUGE',
      summary: 'E-mail ou senha administrativa alterados no painel.',
    });
    writeStore(store);

    const updatedUser: AuthUser = {
      id: 'admin',
      role: 'admin',
      name: 'Administrador AUGE',
      email: newEmail,
    };
    res.json({
      token: createSessionToken(updatedUser),
      user: updatedUser,
    });
  });

  // ── Protected Admin Overview & Integrations ──────────────────────────────
  app.get('/api/admin/overview', requireAdminAuth, (req, res) => {
    const store = readStore();
    const baseUrl = getBaseUrl(req);
    const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
    const openaiConfigured = Boolean(
      process.env.OPENAI_API_KEY?.trim() &&
        process.env.OPENAI_API_KEY.trim() !== 'MY_OPENAI_API_KEY'
    );
    const gptActionsTokenConfigured = Boolean(
      process.env.GPT_ACTIONS_TOKEN?.trim() || store.gptActionsTokenHash
    );

    res.json({
      products: store.products,
      activities: store.activities,
      integration: {
        openaiConfigured,
        openaiModel: model,
        gptActionsTokenConfigured,
        openApiUrl: `${baseUrl}/api/gpt-actions/openapi.json`,
        gptActionsEndpoint: `${baseUrl}/api/gpt-actions/products`,
      },
    });
  });

  // ── Pedidos online (InfinitePay + Melhor Envio) ────────────────────────────
  // Lista os pedidos com cliente, frete, etiqueta e status do e-mail, para
  // o painel admin. Retentativas manuais de etiqueta e de e-mail.
  app.get('/api/admin/orders', requireAdminAuth, (_req, res) => {
    const orders = readOrders()
      .slice()
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    res.json({ orders });
  });

  app.post(
    '/api/admin/orders/:orderNsu/retry-shipment',
    requireAdminAuth,
    async (req, res) => {
      const orderNsu = String(req.params.orderNsu ?? '');
      const orders = readOrders();
      const order = orders.find((o) => o.order_nsu === orderNsu);
      if (!order) {
        res.status(404).json({ error: 'Pedido não encontrado.' });
        return;
      }
      if (order.status !== 'paid') {
        res.status(400).json({ error: 'Pedido ainda não pago.' });
        return;
      }
      if (order.shipment?.status === 'ready') {
        res.json({ order });
        return;
      }
      if (order.shipment?.status === 'processing') {
        res
          .status(409)
          .json({ error: 'Geração de etiqueta já em andamento.' });
        return;
      }
      order.shipment = undefined;
      if (!order.saleEmail?.sent) order.saleEmail = undefined;
      writeOrders(orders);
      await processPaidOrderSideEffects(orderNsu);
      const updated = readOrders().find((o) => o.order_nsu === orderNsu);
      res.json({ order: updated ?? order });
    }
  );

  app.post(
    '/api/admin/orders/:orderNsu/resend-email',
    requireAdminAuth,
    async (req, res) => {
      const orderNsu = String(req.params.orderNsu ?? '');
      const orders = readOrders();
      const order = orders.find((o) => o.order_nsu === orderNsu);
      if (!order) {
        res.status(404).json({ error: 'Pedido não encontrado.' });
        return;
      }
      if (order.status !== 'paid') {
        res.status(400).json({ error: 'Pedido ainda não pago.' });
        return;
      }
      if (order.saleEmail?.sent) {
        res.json({ order });
        return;
      }
      order.saleEmail = { sent: false };
      writeOrders(orders);
      const status = await sendSaleEmail(order);
      const fresh = readOrders();
      const target = fresh.find((o) => o.order_nsu === orderNsu);
      if (target) {
        target.saleEmail = status;
        writeOrders(fresh);
      }
      res.json({ order: target ?? order });
    }
  );

  app.post('/api/admin/webhook-token/rotate', requireAdminAuth, (_req, res) => {
    const store = readStore();
    const rawToken = `auge_gpt_${crypto.randomBytes(24).toString('hex')}`;
    store.gptActionsTokenHash = hashToken(rawToken);
    appendActivity(store, {
      source: 'system',
      action: 'Token ChatGPT Actions gerado',
      productName: 'Integração Custom GPT',
      summary: 'Novo Bearer Token gerado no servidor para comandos externos.',
    });
    writeStore(store);
    res.json({ token: rawToken });
  });

  // ── Protected Image Upload ───────────────────────────────────────────────
  app.post('/api/uploads/image', requireAdminAuth, (req, res) => {
    try {
      const dataUrl = req.body?.dataUrl;
      if (typeof dataUrl !== 'string') {
        res.status(400).json({ error: 'Imagem em base64 não enviada.' });
        return;
      }
      const url = saveBase64Upload(dataUrl);
      res.json({ url });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Falha no upload da imagem.',
      });
    }
  });

  // ── Protected Product CRUD ───────────────────────────────────────────────
  app.post('/api/products', requireAdminAuth, (req, res) => {
    try {
      const store = readStore();
      const source =
        req.body?.createdVia === 'chatgpt-api' ? 'chatgpt-api' : 'dashboard';
      const product = normalizeProductInput(
        (req.body ?? {}) as Record<string, unknown>,
        source
      );
      store.products.unshift(product);
      appendActivity(store, {
        source,
        action:
          source === 'chatgpt-api'
            ? 'Cadastro via Comando ChatGPT'
            : 'Produto cadastrado',
        productName: product.name,
        summary: `${product.priceLabel} · ${product.stockCount} un.`,
      });
      writeStore(store);
      res.status(201).json({ product, products: store.products });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Dados inválidos.',
      });
    }
  });

  app.put('/api/products/:id', requireAdminAuth, (req, res) => {
    try {
      const store = readStore();
      const id = cleanText(req.params.id, 64);
      const idx = store.products.findIndex((p) => p.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Produto não encontrado.' });
        return;
      }
      const existing = store.products[idx];
      const updated = normalizeProductInput(
        { ...(req.body ?? {}), id: existing.id } as Record<string, unknown>,
        existing.createdVia ?? 'dashboard'
      );
      store.products[idx] = updated;
      appendActivity(store, {
        source: 'dashboard',
        action: 'Produto atualizado',
        productName: updated.name,
        summary: `${updated.priceLabel} · ${updated.stockCount} un.`,
      });
      writeStore(store);
      res.json({ product: updated, products: store.products });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Erro ao atualizar produto.',
      });
    }
  });

  app.delete('/api/products/:id', requireAdminAuth, (req, res) => {
    const store = readStore();
    const id = cleanText(req.params.id, 64);
    const target = store.products.find((p) => p.id === id);
    if (!target) {
      res.status(404).json({ error: 'Produto não encontrado.' });
      return;
    }
    store.products = store.products.filter((p) => p.id !== id);
    appendActivity(store, {
      source: 'dashboard',
      action: 'Produto removido',
      productName: target.name,
      summary: `SKU ${target.sku} removido do catálogo.`,
    });
    writeStore(store);
    res.json({ products: store.products });
  });

  // ── Server-Side OpenAI (ChatGPT API) Natural-Language + Vision Registration ──
  app.post('/api/ai/chatgpt-product', requireAdminAuth, async (req, res) => {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_OPENAI_API_KEY') {
      res.status(503).json({
        configured: false,
        error:
          'Variável OPENAI_API_KEY não configurada no ambiente do servidor. Adicione sua chave OpenAI nas configurações de Secrets para usar comandos diretos da API do ChatGPT.',
      });
      return;
    }

    const command = cleanText(req.body?.command, 2000);
    if (!command) {
      res.status(400).json({
        error: 'Digite a ordem para o ChatGPT (nome, preço, descrição ou especificações).',
      });
      return;
    }

    const autoPublish = Boolean(req.body?.autoPublish);
    const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

    // Handle optional uploaded image or remote photo URL cleanly
    let storedPhotoUrl = '/src/assets/images/asus_vivobook_studio_1796412071028.jpg';
    let visionUrlForOpenAI: string | null = null;
    try {
      if (
        typeof req.body?.photoDataUrl === 'string' &&
        req.body.photoDataUrl.startsWith('data:image/')
      ) {
        storedPhotoUrl = saveBase64Upload(req.body.photoDataUrl);
        visionUrlForOpenAI = resolveLocalUploadToDataUrl(storedPhotoUrl);
      } else if (typeof req.body?.photoUrl === 'string' && req.body.photoUrl.trim()) {
        storedPhotoUrl = sanitizeImageSource(req.body.photoUrl);
        if (storedPhotoUrl.startsWith('/uploads/')) {
          visionUrlForOpenAI = resolveLocalUploadToDataUrl(storedPhotoUrl);
        } else if (storedPhotoUrl.startsWith('https://')) {
          visionUrlForOpenAI = storedPhotoUrl;
        }
      }
    } catch (imgErr) {
      res.status(400).json({
        error: imgErr instanceof Error ? imgErr.message : 'Imagem inválida.',
      });
      return;
    }

    const systemPrompt = `Você é o assistente de cadastro oficial da loja AUGE Notebooks (Brasília/DF).
Analise a instrução do administrador (e a imagem enviada, se houver) e retorne SOMENTE um JSON válido para cadastrar o produto no catálogo.
Regras:
- categories: array com 1 ou mais itens dentre: ["notebooks","macbook","computadores","monitores","impressoras","smart-tvs","acessorios","celulares","gamer","seminovos"]
- area: exatamente um dentre "trabalho", "edicao", "gamer", "mobilidade"
- stockCount: inteiro >= 1
- stockStatus: "Pronta entrega" ou "Últimas unidades"
- fullPrice: número decimal em BRL (ex: 3499.99)
- priceLabel: ex: "R$ 3.499,99 no Pix"
- secondaryPriceLabel: string opcional (ex: "R$ 2.999,99 no atacado") ou ""
- conditionTag: curta e objetiva (ex: "Novo · Lacrado" ou "Seminovo · Revisado")
- subfolder: ex: "Apple Silicon", "Lote Novo", "Notebooks Gamer", "Seminovos Revisados", "Desktops Gamer", "Smartphones Flagship"
- description: resumo vendedor claro em português (máximo 220 caracteres)
- specs: lista com 3 a 5 especificações objetivas
- swatchLabel: cor principal (ex: "Prata", "Midnight", "Preto Espacial")
- swatchHex: código hex (#RRGGBB)`;

    const userContent: Array<
      | { type: 'text'; text: string }
      | { type: 'image_url'; image_url: { url: string; detail: 'low' | 'auto' } }
    > = [{ type: 'text', text: `Ordem do administrador:\n${command}` }];

    if (visionUrlForOpenAI) {
      userContent.push({
        type: 'image_url',
        image_url: { url: visionUrlForOpenAI, detail: 'auto' },
      });
    }

    try {
      const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'auge_product_draft',
              strict: true,
              schema: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  name: { type: 'string' },
                  sku: { type: 'string' },
                  categories: {
                    type: 'array',
                    items: {
                      type: 'string',
                      enum: VALID_CATEGORIES,
                    },
                  },
                  subfolder: { type: 'string' },
                  area: {
                    type: 'string',
                    enum: ['trabalho', 'edicao', 'gamer', 'mobilidade'],
                  },
                  stockCount: { type: 'integer' },
                  stockStatus: {
                    type: 'string',
                    enum: ['Pronta entrega', 'Últimas unidades'],
                  },
                  conditionTag: { type: 'string' },
                  fullPrice: { type: 'number' },
                  priceLabel: { type: 'string' },
                  secondaryPriceLabel: { type: 'string' },
                  description: { type: 'string' },
                  specs: { type: 'array', items: { type: 'string' } },
                  swatchLabel: { type: 'string' },
                  swatchHex: { type: 'string' },
                },
                required: [
                  'name',
                  'sku',
                  'categories',
                  'subfolder',
                  'area',
                  'stockCount',
                  'stockStatus',
                  'conditionTag',
                  'fullPrice',
                  'priceLabel',
                  'secondaryPriceLabel',
                  'description',
                  'specs',
                  'swatchLabel',
                  'swatchHex',
                ],
              },
            },
          },
        }),
      });

      const payload = (await openaiRes.json()) as {
        error?: { message?: string };
        choices?: Array<{ message?: { content?: string } }>;
      };

      if (!openaiRes.ok) {
        res.status(openaiRes.status).json({
          configured: true,
          error:
            payload.error?.message ||
            'A API da OpenAI recusou a requisição. Verifique a chave configurada.',
        });
        return;
      }

      const rawJson = payload.choices?.[0]?.message?.content;
      if (!rawJson) {
        res.status(502).json({ error: 'Resposta vazia da API do ChatGPT.' });
        return;
      }

      const parsedDraft = JSON.parse(rawJson) as Record<string, unknown>;
      const normalized = normalizeProductInput(
        {
          ...parsedDraft,
          photoSrc: storedPhotoUrl,
          secondaryPriceLabel: parsedDraft.secondaryPriceLabel || undefined,
        },
        'chatgpt-api'
      );

      if (autoPublish) {
        const store = readStore();
        store.products.unshift(normalized);
        appendActivity(store, {
          source: 'chatgpt-api',
          action: 'Publicado direto via ChatGPT',
          productName: normalized.name,
          summary: `${normalized.priceLabel} · ${normalized.stockCount} un.`,
        });
        writeStore(store);
        res.status(201).json({
          published: true,
          product: normalized,
          products: store.products,
        });
        return;
      }

      res.json({
        published: false,
        draft: normalized,
      });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? `Erro ao comunicar com OpenAI: ${err.message}`
            : 'Falha ao processar comando no ChatGPT.',
      });
    }
  });

  // ── Direct ChatGPT Custom GPT Actions (OpenAPI 3.1 + Endpoints) ──────────
  app.get('/api/gpt-actions/openapi.json', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.json({
      openapi: '3.1.0',
      info: {
        title: 'AUGE Notebooks — Catálogo & Cadastro via ChatGPT',
        version: '1.0.0',
        description:
          'API oficial da loja AUGE Notebooks para consultar estoque e cadastrar ou atualizar produtos diretamente pelo ChatGPT com imagem, preço e descrição.',
      },
      servers: [{ url: baseUrl }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
          },
        },
        schemas: {
          ProductInput: {
            type: 'object',
            required: ['name', 'fullPrice', 'description'],
            properties: {
              name: {
                type: 'string',
                description: 'Nome completo do notebook, MacBook, PC ou celular',
              },
              fullPrice: {
                type: 'number',
                description: 'Preço numérico em reais (ex: 4499.99)',
              },
              priceLabel: {
                type: 'string',
                description: 'Texto exibido do preço (ex: R$ 4.499,99 no Pix)',
              },
              secondaryPriceLabel: {
                type: 'string',
                description: 'Preço alternativo opcional (ex: R$ 3.999,00 no atacado)',
              },
              description: {
                type: 'string',
                description: 'Descrição comercial detalhada do produto',
              },
              photoUrl: {
                type: 'string',
                description: 'URL HTTPS pública da foto do produto (ou /uploads/...)',
              },
              categories: {
                type: 'array',
                description: 'Categorias aplicáveis na loja',
                items: { type: 'string', enum: VALID_CATEGORIES },
              },
              subfolder: {
                type: 'string',
                description: 'Subpasta (ex: Apple Silicon, Lote Novo, Notebooks Gamer)',
              },
              area: {
                type: 'string',
                description: 'Área de uso recomendada',
                enum: ['trabalho', 'edicao', 'gamer', 'mobilidade'],
              },
              conditionTag: {
                type: 'string',
                description: 'Condição curta (ex: Seminovo · Revisado ou Novo · Lacrado)',
              },
              stockCount: {
                type: 'integer',
                description: 'Quantidade de unidades disponíveis em estoque',
              },
              specs: {
                type: 'array',
                description: 'Lista de especificações técnicas principais',
                items: { type: 'string' },
              },
            },
          },
          ProductUpdateInput: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Nome do produto' },
              fullPrice: { type: 'number', description: 'Preço numérico em BRL' },
              priceLabel: { type: 'string', description: 'Texto do preço exibido' },
              description: { type: 'string', description: 'Descrição do produto' },
              photoUrl: { type: 'string', description: 'URL pública da imagem' },
              stockCount: { type: 'integer', description: 'Quantidade em estoque' },
              conditionTag: { type: 'string', description: 'Condição atual' },
            },
          },
          ProductResponse: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              sku: { type: 'string' },
              name: { type: 'string' },
              priceLabel: { type: 'string' },
              fullPrice: { type: 'number' },
              description: { type: 'string' },
              photoSrc: { type: 'string' },
              stockCount: { type: 'integer' },
            },
          },
        },
      },
      security: [{ bearerAuth: [] }],
      paths: {
        '/api/gpt-actions/products': {
          get: {
            operationId: 'listProducts',
            summary: 'Listar todos os produtos atuais do catálogo AUGE',
            'x-openai-isConsequential': false,
            responses: {
              '200': {
                description: 'Lista de produtos no estoque AUGE',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        total: { type: 'integer' },
                        products: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/ProductResponse' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          post: {
            operationId: 'registerProduct',
            summary:
              'Cadastrar um novo produto na loja AUGE com nome, imagem, preço e descrição',
            'x-openai-isConsequential': false,
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ProductInput' },
                },
              },
            },
            responses: {
              '201': {
                description: 'Produto cadastrado com sucesso no catálogo AUGE',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        message: { type: 'string' },
                        product: { $ref: '#/components/schemas/ProductResponse' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        '/api/gpt-actions/products/{id}': {
          patch: {
            operationId: 'updateProduct',
            summary: 'Atualizar preço, estoque ou descrição de um produto pelo ID',
            'x-openai-isConsequential': false,
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                description: 'ID do produto cadastrado na AUGE',
                schema: { type: 'string' },
              },
            ],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ProductUpdateInput' },
                },
              },
            },
            responses: {
              '200': {
                description: 'Produto atualizado com sucesso',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        message: { type: 'string' },
                        product: { $ref: '#/components/schemas/ProductResponse' },
                      },
                    },
                  },
                },
              },
            },
          },
          delete: {
            operationId: 'deleteProduct',
            summary: 'Remover produto do catálogo pelo ID',
            'x-openai-isConsequential': true,
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                description: 'ID do produto a ser removido',
                schema: { type: 'string' },
              },
            ],
            responses: {
              '200': {
                description: 'Produto removido do catálogo',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        message: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  });

  app.get('/api/gpt-actions/products', requireGptActionsAuth, (_req, res) => {
    const store = readStore();
    res.json({ total: store.products.length, products: store.products });
  });

  app.post('/api/gpt-actions/products', requireGptActionsAuth, (req, res) => {
    try {
      const store = readStore();
      const raw = (req.body ?? {}) as Record<string, unknown>;
      const mappedBody: Record<string, unknown> = {
        ...raw,
        name: raw.name ?? raw.title,
        photoUrl: raw.photoUrl ?? raw.photoSrc ?? raw.imageUrl ?? raw.image,
      };
      const product = normalizeProductInput(mappedBody, 'gpt-actions');
      store.products.unshift(product);
      appendActivity(store, {
        source: 'gpt-actions',
        action: 'Ordem recebida do ChatGPT',
        productName: product.name,
        summary: `${product.priceLabel} · ${product.stockCount} un.`,
      });
      writeStore(store);
      res.status(201).json({
        message: `Produto "${product.name}" cadastrado com sucesso na AUGE Notebooks.`,
        product,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Dados inválidos no payload.',
      });
    }
  });

  app.patch('/api/gpt-actions/products/:id', requireGptActionsAuth, (req, res) => {
    try {
      const store = readStore();
      const id = cleanText(req.params.id, 64);
      const idx = store.products.findIndex((p) => p.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Produto não encontrado.' });
        return;
      }
      const existing = store.products[idx];
      const merged = normalizeProductInput(
        { ...existing, ...(req.body ?? {}), id: existing.id } as Record<
          string,
          unknown
        >,
        'gpt-actions'
      );
      store.products[idx] = merged;
      appendActivity(store, {
        source: 'gpt-actions',
        action: 'Atualizado via Custom GPT Actions',
        productName: merged.name,
        summary: `${merged.priceLabel} · ${merged.stockCount} un.`,
      });
      writeStore(store);
      res.json({ message: 'Produto atualizado com sucesso.', product: merged });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Erro ao atualizar.',
      });
    }
  });

  app.delete('/api/gpt-actions/products/:id', requireGptActionsAuth, (req, res) => {
    const store = readStore();
    const id = cleanText(req.params.id, 64);
    const target = store.products.find((p) => p.id === id);
    if (!target) {
      res.status(404).json({ error: 'Produto não encontrado.' });
      return;
    }
    store.products = store.products.filter((p) => p.id !== id);
    appendActivity(store, {
      source: 'gpt-actions',
      action: 'Removido via Custom GPT Actions',
      productName: target.name,
      summary: `Removido via integração externa ChatGPT.`,
    });
    writeStore(store);
    res.json({ message: `Produto "${target.name}" removido.` });
  });

  // ── Vite Middleware (Dev) or Static Dist (Prod) ──────────────────────────
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    const indexPath = path.resolve(distDir, 'index.html');
    // index:false para o GET / passar pelo sendSpaIndex (tags OG do produto);
    // os demais arquivos do dist seguem estáticos com o cache atual.
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      sendSpaIndex(req, res, indexPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AUGE Notebooks server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
