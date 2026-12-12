import { WelcomeCouponAdmin } from './WelcomeCouponAdmin';
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Copy,
  Database,
  ExternalLink,
  ImagePlus,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Truck,
  Webhook,
  X,
} from 'lucide-react';
import {
  CATEGORY_TABS,
  formatBRLDecimal,
  USAGE_AREAS,
} from '../data/storeCatalog';
import type {
  AdminActivityItem,
  AuthUser,
  IntegrationStatus,
  OnlineOrder,
  ProductCategory,
  StoreProduct,
  UsageArea,
} from '../types/catalog';
import { ResilientImage } from './ResilientImage';

type DashboardTab =
  | 'overview'
  | 'orders'
  | 'chatgpt'
  | 'catalog'
  | 'gpt-actions'
  | 'credentials';

interface AdminDashboardViewProps {
  products: StoreProduct[];
  initialAuthToken?: string | null;
  initialAuthUser?: AuthUser | null;
  onAuthUpdated?: (token: string | null, user: AuthUser | null) => void;
  onProductsChanged: (products: StoreProduct[]) => void;
  onExitDashboard: () => void;
  onPreviewProductInStore: (productId: string) => void;
}

interface AuthStatusResponse {
  authenticated: boolean;
  user?: AuthUser | null;
  needsAdminSetup: boolean;
  usingEnvPasscode: boolean;
}

interface ProductFormState {
  id?: string;
  name: string;
  sku: string;
  fullPrice: string;
  priceLabel: string;
  secondaryPriceLabel: string;
  category: Exclude<ProductCategory, 'all'>;
  subfolder: string;
  area: Exclude<UsageArea, 'all'>;
  stockCount: string;
  stockStatus: 'Pronta entrega' | 'Últimas unidades';
  conditionTag: string;
  description: string;
  specsText: string;
  photoSrc: string;
  photoDataUrl: string;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  sku: '',
  fullPrice: '',
  priceLabel: '',
  secondaryPriceLabel: '',
  category: 'notebooks',
  subfolder: 'Curadoria AUGE',
  area: 'trabalho',
  stockCount: '1',
  stockStatus: 'Pronta entrega',
  conditionTag: 'Seminovo · Revisado',
  description: '',
  specsText: '',
  photoSrc: '/src/assets/images/asus_vivobook_studio_1796412071028.jpg',
  photoDataUrl: '',
};

const SOURCE_LABELS: Record<string, string> = {
  seed: 'Catálogo Base',
  dashboard: 'Painel Admin',
  'chatgpt-api': 'API ChatGPT',
  'gpt-actions': 'Custom GPT',
  system: 'Sistema',
};

const TAB_TITLES: Record<DashboardTab, string> = {
  overview: 'Visão Geral',
  orders: 'Pedidos Online',
  'gpt-actions': 'Receber do ChatGPT (Actions)',
  catalog: 'Catálogo & Estoque',
  chatgpt: 'Assistente API (OpenAI)',
  credentials: 'E-mail e Senha Admin',
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      reject(new Error('Envie uma imagem PNG, JPG ou WebP.'));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      reject(new Error('A imagem deve ter no máximo 4 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Não foi possível ler o arquivo.'));
      }
    };
    reader.onerror = () => reject(new Error('Erro ao ler a imagem.'));
    reader.readAsDataURL(file);
  });
}

export function AdminDashboardView({
  products,
  initialAuthToken = null,
  initialAuthUser = null,
  onAuthUpdated,
  onProductsChanged,
  onExitDashboard,
  onPreviewProductInStore,
}: AdminDashboardViewProps) {
  // Keep admin session token strictly in React JS memory (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(initialAuthToken);
  const [adminUser, setAdminUser] = useState<AuthUser | null>(initialAuthUser);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [emailInput, setEmailInput] = useState(initialAuthUser?.email ?? '');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Admin credential update form inside Dashboard
  const [credNewEmail, setCredNewEmail] = useState(initialAuthUser?.email ?? '');
  const [credCurrentPassword, setCredCurrentPassword] = useState('');
  const [credNewPassword, setCredNewPassword] = useState('');
  const [credConfirmPassword, setCredConfirmPassword] = useState('');
  const [credBusy, setCredBusy] = useState(false);
  const [credError, setCredError] = useState('');
  const [credSuccess, setCredSuccess] = useState('');

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [activities, setActivities] = useState<AdminActivityItem[]>([]);
  const [integration, setIntegration] = useState<IntegrationStatus | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  // Pedidos online (InfinitePay + Melhor Envio)
  const [orders, setOrders] = useState<OnlineOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [ordersBusy, setOrdersBusy] = useState<string | null>(null);

  const loadOrders = async (token: string) => {
    setLoadingOrders(true);
    setOrdersError('');
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 403) {
        setAdminToken(null);
        setAdminUser(null);
        onAuthUpdated?.(null, null);
        return;
      }
      if (!res.ok) throw new Error('Não foi possível carregar os pedidos.');
      const data = (await res.json()) as { orders?: OnlineOrder[] };
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (error) {
      setOrdersError(
        error instanceof Error ? error.message : 'Não foi possível carregar os pedidos.'
      );
    } finally {
      setLoadingOrders(false);
    }
  };

  const retryOrderShipment = async (orderNsu: string) => {
    if (!adminToken || ordersBusy) return;
    setOrdersBusy(`${orderNsu}:shipment`);
    setOrdersError('');
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderNsu)}/retry-shipment`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      const data = (await res.json().catch(() => null)) as {
        order?: OnlineOrder;
        error?: string;
      } | null;
      if (!res.ok) throw new Error(data?.error || 'Não foi possível gerar a etiqueta.');
      if (data?.order) {
        setOrders((prev) =>
          prev.map((order) =>
            order.order_nsu === orderNsu ? data.order as OnlineOrder : order
          )
        );
      }
    } catch (error) {
      setOrdersError(
        error instanceof Error ? error.message : 'Não foi possível gerar a etiqueta.'
      );
    } finally {
      setOrdersBusy(null);
    }
  };

  const resendOrderEmail = async (orderNsu: string) => {
    if (!adminToken || ordersBusy) return;
    setOrdersBusy(`${orderNsu}:email`);
    setOrdersError('');
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderNsu)}/resend-email`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      const data = (await res.json().catch(() => null)) as {
        order?: OnlineOrder;
        error?: string;
      } | null;
      if (!res.ok) throw new Error(data?.error || 'Não foi possível reenviar o e-mail.');
      if (data?.order) {
        setOrders((prev) =>
          prev.map((order) =>
            order.order_nsu === orderNsu ? data.order as OnlineOrder : order
          )
        );
      }
    } catch (error) {
      setOrdersError(
        error instanceof Error ? error.message : 'Não foi possível reenviar o e-mail.'
      );
    } finally {
      setOrdersBusy(null);
    }
  };

  useEffect(() => {
    if (activeTab === 'orders' && adminToken) void loadOrders(adminToken);
  }, [activeTab, adminToken]);

  // Catalog filters & modal state
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<ProductCategory>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [editorError, setEditorError] = useState('');

  // ChatGPT API Command Console state
  const [aiCommand, setAiCommand] = useState('');
  const [aiPhotoUrl, setAiPhotoUrl] = useState('');
  const [aiPhotoDataUrl, setAiPhotoDataUrl] = useState('');
  const [aiAutoPublish, setAiAutoPublish] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSuccess, setAiSuccess] = useState('');
  const [aiDraft, setAiDraft] = useState<StoreProduct | null>(null);

  // Custom GPT Actions Token, Quick Image Link & Copy state
  const [generatedGptToken, setGeneratedGptToken] = useState<string | null>(null);
  const [rotatingToken, setRotatingToken] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [hostedPhotoUrl, setHostedPhotoUrl] = useState<string | null>(null);
  const [uploadingHostedPhoto, setUploadingHostedPhoto] = useState(false);
  const [schemaBusy, setSchemaBusy] = useState(false);

  const checkAuthStatus = async () => {
    try {
      const res = await fetch('/api/auth/status', {
        headers: adminToken
          ? { Authorization: `Bearer ${adminToken}` }
          : undefined,
      });
      if (res.ok) {
        const data = (await res.json()) as AuthStatusResponse;
        setAuthStatus(data);
        if (data.authenticated && data.user?.role === 'admin') {
          setAdminUser(data.user);
          setCredNewEmail((prev) => prev || data.user!.email);
        } else if (adminToken) {
          setAdminToken(null);
          setAdminUser(null);
        }
      }
    } catch {
      setAuthError('Não foi possível conectar ao servidor AUGE.');
    }
  };

  useEffect(() => {
    void checkAuthStatus();
  }, []);

  const loadOverview = async (token: string) => {
    setLoadingOverview(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 403) {
        setAdminToken(null);
        setAdminUser(null);
        onAuthUpdated?.(null, null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as {
          products: StoreProduct[];
          activities: AdminActivityItem[];
          integration: IntegrationStatus;
        };
        onProductsChanged(data.products);
        setActivities(data.activities);
        setIntegration(data.integration);
      }
    } finally {
      setLoadingOverview(false);
    }
  };

  useEffect(() => {
    if (!adminToken) return;
    void loadOverview(adminToken);
    const intervalId = window.setInterval(() => {
      void loadOverview(adminToken);
    }, 4500);
    return () => window.clearInterval(intervalId);
  }, [adminToken]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authStatus) return;

    if (!emailInput.trim().includes('@')) {
      setAuthError('Informe um e-mail administrativo válido.');
      return;
    }

    if (authStatus.needsAdminSetup) {
      if (passwordInput.trim().length < 6) {
        setAuthError('Crie uma senha com pelo menos 6 caracteres.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('As senhas digitadas não conferem.');
        return;
      }
    }

    setAuthBusy(true);
    try {
      const endpoint = authStatus.needsAdminSetup
        ? '/api/auth/admin-setup'
        : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        setAuthError(data.error || 'Falha na autenticação.');
        return;
      }
      if (data.user.role !== 'admin') {
        setAuthError('Esta conta não possui permissão administrativa.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAdminToken(data.token);
      setAdminUser(data.user);
      setCredNewEmail(data.user.email);
      onAuthUpdated?.(data.token, data.user);
      setAuthStatus((prev) =>
        prev ? { ...prev, authenticated: true, needsAdminSetup: false } : prev
      );
    } catch {
      setAuthError('Erro de conexão com o servidor.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUpdateCredentials = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setCredError('');
    setCredSuccess('');

    if (!credNewEmail.trim().includes('@')) {
      setCredError('Informe um novo e-mail válido.');
      return;
    }
    if (!credCurrentPassword.trim()) {
      setCredError('Informe sua senha atual para confirmar a alteração.');
      return;
    }
    if (credNewPassword && credNewPassword.trim().length < 6) {
      setCredError('A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (credNewPassword && credNewPassword !== credConfirmPassword) {
      setCredError('A confirmação da nova senha não confere.');
      return;
    }

    setCredBusy(true);
    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          currentPassword: credCurrentPassword,
          newEmail: credNewEmail.trim(),
          newPassword: credNewPassword.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        setCredError(data.error || 'Não foi possível atualizar as credenciais.');
        return;
      }

      setAdminToken(data.token);
      setAdminUser(data.user);
      setCredNewEmail(data.user.email);
      setCredCurrentPassword('');
      setCredNewPassword('');
      setCredConfirmPassword('');
      onAuthUpdated?.(data.token, data.user);
      setCredSuccess(
        `Credenciais atualizadas! Novo acesso administrador: ${data.user.email}.`
      );
    } catch {
      setCredError('Erro ao salvar novas credenciais no servidor.');
    } finally {
      setCredBusy(false);
    }
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const openNewProductModal = () => {
    setFormState(EMPTY_FORM);
    setEditorError('');
    setEditorOpen(true);
  };

  const openEditProductModal = (product: StoreProduct) => {
    setFormState({
      id: product.id,
      name: product.name,
      sku: product.sku,
      fullPrice: String(product.fullPrice || ''),
      priceLabel: product.priceLabel,
      secondaryPriceLabel: product.secondaryPriceLabel || '',
      category: product.categories[0] ?? 'notebooks',
      subfolder: product.subfolder,
      area: product.area,
      stockCount: String(product.stockCount),
      stockStatus: product.stockStatus,
      conditionTag: product.conditionTag,
      description: product.description,
      specsText: product.specs.join('\n'),
      photoSrc: product.photoSrc,
      photoDataUrl: '',
    });
    setEditorError('');
    setEditorOpen(true);
  };

  const handleModalImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditorError('');
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setFormState((prev) => ({ ...prev, photoDataUrl: dataUrl }));
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'Erro ao processar imagem.'
      );
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSavingProduct(true);
    setEditorError('');

    try {
      const isEditing = Boolean(formState.id);
      const endpoint = isEditing
        ? `/api/products/${encodeURIComponent(formState.id!)}`
        : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: formState.name,
          sku: formState.sku,
          fullPrice: Number(formState.fullPrice) || 0,
          priceLabel: formState.priceLabel,
          secondaryPriceLabel: formState.secondaryPriceLabel,
          categories: [formState.category],
          subfolder: formState.subfolder,
          area: formState.area,
          stockCount: Number(formState.stockCount) || 1,
          stockStatus: formState.stockStatus,
          conditionTag: formState.conditionTag,
          description: formState.description,
          specsText: formState.specsText,
          photoSrc: formState.photoSrc,
          photoDataUrl: formState.photoDataUrl || undefined,
        }),
      });

      const data = (await res.json()) as {
        products?: StoreProduct[];
        error?: string;
      };
      if (!res.ok || !data.products) {
        setEditorError(data.error || 'Erro ao salvar produto.');
        return;
      }

      onProductsChanged(data.products);
      setEditorOpen(false);
      await loadOverview(adminToken);
    } catch {
      setEditorError('Falha ao conectar com o servidor.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: StoreProduct) => {
    if (!adminToken) return;
    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(product.id)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      if (res.ok) {
        const data = (await res.json()) as { products: StoreProduct[] };
        onProductsChanged(data.products);
        await loadOverview(adminToken);
      }
    } catch {
      // ignore transient error
    }
  };

  const handleAiImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiError('');
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setAiPhotoDataUrl(dataUrl);
      setAiPhotoUrl('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Erro ao ler imagem.');
    }
  };

  const handleRunChatGptCommand = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setAiBusy(true);
    setAiError('');
    setAiSuccess('');
    setAiDraft(null);

    try {
      const res = await fetch('/api/ai/chatgpt-product', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          command: aiCommand,
          photoUrl: aiPhotoUrl || undefined,
          photoDataUrl: aiPhotoDataUrl || undefined,
          autoPublish: aiAutoPublish,
        }),
      });

      const data = (await res.json()) as {
        published?: boolean;
        product?: StoreProduct;
        products?: StoreProduct[];
        draft?: StoreProduct;
        error?: string;
      };

      if (!res.ok) {
        setAiError(data.error || 'Erro ao processar comando no ChatGPT.');
        return;
      }

      if (data.published && data.products && data.product) {
        onProductsChanged(data.products);
        setAiSuccess(
          `Produto "${data.product.name}" cadastrado diretamente no catálogo!`
        );
        setAiCommand('');
        setAiPhotoDataUrl('');
        setAiPhotoUrl('');
        await loadOverview(adminToken);
      } else if (data.draft) {
        setAiDraft(data.draft);
        setAiSuccess('Rascunho estruturado pelo ChatGPT. Revise e publique na loja.');
      }
    } catch {
      setAiError('Erro de rede ao consultar a API do ChatGPT.');
    } finally {
      setAiBusy(false);
    }
  };

  const handlePublishAiDraft = async () => {
    if (!adminToken || !aiDraft) return;
    setAiBusy(true);
    setAiError('');
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          ...aiDraft,
          createdVia: 'chatgpt-api',
        }),
      });
      const data = (await res.json()) as {
        products?: StoreProduct[];
        error?: string;
      };
      if (!res.ok || !data.products) {
        setAiError(data.error || 'Não foi possível publicar o rascunho.');
        return;
      }
      onProductsChanged(data.products);
      setAiSuccess(`"${aiDraft.name}" publicado na vitrine AUGE!`);
      setAiDraft(null);
      setAiCommand('');
      setAiPhotoDataUrl('');
      setAiPhotoUrl('');
      await loadOverview(adminToken);
    } catch {
      setAiError('Erro de conexão ao salvar produto.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleRotateGptToken = async () => {
    if (!adminToken) return;
    setRotatingToken(true);
    try {
      const res = await fetch('/api/admin/webhook-token/rotate', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { token: string };
        setGeneratedGptToken(data.token);
        await loadOverview(adminToken);
      }
    } finally {
      setRotatingToken(false);
    }
  };

  const handleCopyFullOpenApiSchema = async () => {
    setSchemaBusy(true);
    try {
      const res = await fetch('/api/gpt-actions/openapi.json');
      if (!res.ok) return;
      const schemaJson = await res.json();
      await navigator.clipboard.writeText(JSON.stringify(schemaJson, null, 2));
      setCopiedKey('openapi-json');
      window.setTimeout(() => setCopiedKey(null), 2000);
    } finally {
      setSchemaBusy(false);
    }
  };

  const handleQuickHostPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    setUploadingHostedPhoto(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/api/uploads/image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      if (res.ok) {
        const data = (await res.json()) as { url: string };
        const origin =
          integration?.openApiUrl.replace('/api/gpt-actions/openapi.json', '') ||
          window.location.origin;
        setHostedPhotoUrl(`${origin}${data.url}`);
      }
    } finally {
      setUploadingHostedPhoto(false);
    }
  };

  const stats = useMemo(() => {
    const totalUnits = products.reduce((sum, p) => sum + p.stockCount, 0);
    const inventoryValue = products.reduce(
      (sum, p) => sum + (p.fullPrice || 0) * (p.stockCount || 1),
      0
    );
    const aiRegisteredCount = products.filter(
      (p) => p.createdVia === 'chatgpt-api' || p.createdVia === 'gpt-actions'
    ).length;

    return {
      totalProducts: products.length,
      totalUnits,
      inventoryValue,
      aiRegisteredCount,
    };
  }, [products]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (
        catalogCategory !== 'all' &&
        !p.categories.includes(catalogCategory)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.subfolder.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, catalogSearch, catalogCategory]);

  // ── Locked Auth Gate (Env Passcode or First-Run Setup) ───────────────────
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-[#05070b] text-[#f5f5f7] px-4 py-12 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[#2b323c] bg-[#0a0f18] p-7">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
            <img
              src="/assets/aistudio/image_1c16017f.png"
              alt="AUGE Notebooks"
              className="h-9 w-auto object-contain"
            />
            <button
              type="button"
              onClick={onExitDashboard}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#9ca3af] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar à loja
            </button>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b323c] bg-[#11151b] text-[#00a8f3]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-[20px] font-semibold text-white">
                {authStatus?.needsAdminSetup
                  ? 'Ativar Painel Administrativo'
                  : 'Painel de Controle AUGE'}
              </h1>
              <p className="text-[13px] text-[#86868b]">
                {authStatus?.needsAdminSetup
                  ? 'Defina o e-mail e a senha inicial do administrador.'
                  : 'Entre com sua conta administrativa para gerenciar a loja.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
              >
                E-mail administrador
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoFocus
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin@augenotebooks.com.br"
                className="w-full rounded-xl border border-[#2b323c] bg-[#11151b] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#6e7681]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
              >
                {authStatus?.needsAdminSetup
                  ? 'Nova senha de acesso (mín. 6 caracteres)'
                  : 'Senha administrativa'}
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#2b323c] bg-[#11151b] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#6e7681]"
              />
            </div>

            {authStatus?.needsAdminSetup && (
              <div>
                <label
                  htmlFor="admin-pass-confirm"
                  className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
                >
                  Confirmar senha
                </label>
                <input
                  id="admin-pass-confirm"
                  type="password"
                  required
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#2b323c] bg-[#11151b] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#6e7681]"
                />
              </div>
            )}

            {authError && (
              <p className="rounded-xl border border-red-500/30 bg-red-950/30 px-3.5 py-2.5 text-[13px] text-red-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy || !authStatus}
              className="w-full rounded-xl bg-[#0071e3] py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed] disabled:opacity-50"
            >
              {authBusy
                ? 'Verificando...'
                : authStatus?.needsAdminSetup
                  ? 'Criar acesso e entrar no Painel'
                  : 'Entrar no Painel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05070b] text-[#f5f5f7] flex flex-col lg:flex-row">
      {/* Left Sidebar (260px on Desktop) */}
      <aside className="w-full lg:w-[260px] shrink-0 border-b lg:border-b-0 lg:border-r border-[#2b323c] bg-[#0a0f18] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-3 border-b border-[#2b323c] px-5 py-4">
            <img
              src="/assets/aistudio/image_1c16017f.png"
              alt="AUGE Notebooks"
              className="h-9 w-auto object-contain"
            />
            <span className="text-[12px] font-medium text-[#86868b]">
              Painel Admin
            </span>
          </div>

          <nav
            aria-label="Navegação do painel"
            className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {[
              {
                id: 'overview' as DashboardTab,
                label: 'Visão Geral',
                icon: LayoutDashboard,
              },
              {
                id: 'orders' as DashboardTab,
                label: 'Pedidos Online',
                icon: Truck,
              },
              {
                id: 'gpt-actions' as DashboardTab,
                label: 'Receber do ChatGPT',
                icon: Webhook,
              },
              {
                id: 'catalog' as DashboardTab,
                label: 'Catálogo & Estoque',
                icon: Package,
              },
              {
                id: 'chatgpt' as DashboardTab,
                label: 'Assistente API (OpenAI)',
                icon: Bot,
              },
              {
                id: 'credentials' as DashboardTab,
                label: 'E-mail e Senha Admin',
                icon: KeyRound,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#0071e3] text-white'
                      : 'text-[#a1a7b3] hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 border-t border-[#2b323c] p-4">
          {adminUser && (
            <p className="truncate px-1 text-[11.5px] text-[#86868b]">
              {adminUser.email}
            </p>
          )}
          <button
            type="button"
            onClick={onExitDashboard}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#2b323c] bg-[#11151b] px-4 py-2 text-[13px] font-medium text-[#f5f5f7] hover:border-white/30"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar para a Loja
          </button>
          <button
            type="button"
            onClick={() => {
              setAdminToken(null);
              setAdminUser(null);
              onAuthUpdated?.(null, null);
            }}
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-[12.5px] font-medium text-[#86868b] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Encerrar sessão
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Contract */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2b323c] bg-[#0a0f18] px-5 sm:px-8 py-4">
          <div>
            <p className="text-[12px] text-[#86868b]">
              AUGE Notebooks / {TAB_TITLES[activeTab]}
            </p>
            <h1 className="mt-0.5 font-display text-[20px] sm:text-[22px] font-semibold text-white">
              {TAB_TITLES[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onExitDashboard}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-[#2b323c] bg-[#11151b] px-3 py-2 text-[12.5px] font-medium text-[#f5f5f7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Loja
            </button>
            <button
              type="button"
              onClick={() => adminToken && loadOverview(adminToken)}
              aria-label="Atualizar dados do servidor"
              className="inline-flex items-center justify-center h-9 w-9 rounded-xl border border-[#2b323c] bg-[#11151b] text-[#cccccc] hover:text-white"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingOverview ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0071e3] px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#0077ed]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Novo Produto
            </button>
          </div>
        </header>

        {/* Tab Viewports */}
        <div className="flex-1 p-5 sm:p-8 space-y-8 max-w-[1280px] w-full">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && adminToken && <WelcomeCouponAdmin token={adminToken} />}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#2b323c] bg-[#11151b] p-5">
                  <p className="text-[12.5px] text-[#86868b]">
                    Produtos no Catálogo
                  </p>
                  <p className="mt-2 font-mono text-[28px] font-semibold text-white tabular-nums">
                    {stats.totalProducts}
                  </p>
                  <p className="mt-1 text-[12px] text-[#86868b]">
                    Ativos na vitrine pública
                  </p>
                </div>

                <div className="rounded-xl border border-[#2b323c] bg-[#11151b] p-5">
                  <p className="text-[12.5px] text-[#86868b]">
                    Unidades em Estoque
                  </p>
                  <p className="mt-2 font-mono text-[28px] font-semibold text-white tabular-nums">
                    {stats.totalUnits}
                  </p>
                  <p className="mt-1 text-[12px] text-[#86868b]">
                    Pronta entrega · Brasília / DF
                  </p>
                </div>

                <div className="rounded-xl border border-[#2b323c] bg-[#11151b] p-5">
                  <p className="text-[12.5px] text-[#86868b]">
                    Valor Estimado em Estoque
                  </p>
                  <p className="mt-2 font-mono text-[24px] font-semibold text-white tabular-nums">
                    {formatBRLDecimal(stats.inventoryValue)}
                  </p>
                  <p className="mt-1 text-[12px] text-[#86868b]">
                    Baseado nos preços anunciados
                  </p>
                </div>

                <div className="rounded-xl border border-[#2b323c] bg-[#11151b] p-5">
                  <p className="text-[12.5px] text-[#86868b]">
                    Cadastros via ChatGPT
                  </p>
                  <p className="mt-2 font-mono text-[28px] font-semibold text-[#00a8f3] tabular-nums">
                    {stats.aiRegisteredCount}
                  </p>
                  <p className="mt-1 text-[12px] text-[#86868b]">
                    {integration?.openaiConfigured
                      ? `OpenAI ${integration.openaiModel} pronta`
                      : 'Aguardando OPENAI_API_KEY ou Custom GPT'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Activity Log */}
                <div className="lg:col-span-2 rounded-xl border border-[#2b323c] bg-[#11151b] overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#2b323c] px-5 py-4">
                    <h2 className="font-display text-[16px] font-semibold text-white">
                      Registro de Operações
                    </h2>
                    <span className="text-[12px] text-[#86868b] tabular-nums">
                      {activities.length} eventos
                    </span>
                  </div>
                  <div className="divide-y divide-[#2b323c]">
                    {activities.length === 0 ? (
                      <p className="p-6 text-[13.5px] text-[#86868b]">
                        Nenhuma operação registrada ainda.
                      </p>
                    ) : (
                      activities.slice(0, 8).map((act) => (
                        <div
                          key={act.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-medium text-white truncate">
                              {act.productName}
                            </p>
                            <p className="text-[12px] text-[#86868b]">
                              {act.action} · {SOURCE_LABELS[act.source] ?? act.source} · {act.summary}
                            </p>
                          </div>
                          <span className="font-mono text-[11.5px] text-[#86868b] shrink-0 tabular-nums">
                            {new Date(act.timestamp).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Quick Integration Shortcuts */}
                <div className="rounded-xl border border-[#2b323c] bg-[#11151b] p-5 flex flex-col justify-between gap-5">
                  <div>
                    <h2 className="font-display text-[16px] font-semibold text-white">
                      Canais de Cadastro ChatGPT
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-[1.5] text-[#86868b]">
                      Use sua API da OpenAI no servidor para interpretar ordens com foto, preço e descrição, ou conecte seu Custom GPT direto no ChatGPT.
                    </p>

                    <div className="mt-5 space-y-3 border-t border-[#2b323c] pt-4 text-[13px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a7b3]">OpenAI API (Servidor)</span>
                        <span
                          className={
                            integration?.openaiConfigured
                              ? 'text-emerald-400 font-medium'
                              : 'text-amber-400 font-medium'
                          }
                        >
                          {integration?.openaiConfigured ? 'Configurada' : 'Pendente'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a7b3]">Custom GPT Actions</span>
                        <span
                          className={
                            integration?.gptActionsTokenConfigured
                              ? 'text-emerald-400 font-medium'
                              : 'text-[#86868b]'
                          }
                        >
                          {integration?.gptActionsTokenConfigured
                            ? 'Token ativo'
                            : 'Gerar token'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('chatgpt')}
                      className="w-full rounded-xl bg-[#0071e3] py-2.5 text-[13px] font-semibold text-white hover:bg-[#0077ed]"
                    >
                      Enviar ordem ao ChatGPT
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('gpt-actions')}
                      className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] py-2.5 text-[13px] font-medium text-[#f5f5f7] hover:border-white/30"
                    >
                      Conectar Custom GPT (OpenAPI)
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. CHATGPT COMMAND STUDIO (OPENAI API) */}
          {activeTab === 'orders' && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-[20px] font-semibold text-white">
                    Pedidos Online
                  </h2>
                  <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#94a3b8]">
                    Vendas pelo pagamento online (InfinitePay), com frete e
                    etiqueta do Melhor Envio e e-mail de venda para o suporte.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => adminToken && void loadOrders(adminToken)}
                  disabled={loadingOrders}
                  className="inline-flex items-center gap-2 rounded-full border border-[#2b323c] bg-[#11151b] px-4 py-2 text-[13px] font-medium text-[#f5f5f7] transition-colors hover:border-white/30 disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {loadingOrders ? 'Atualizando...' : 'Atualizar'}
                </button>
              </div>

              {ordersError && (
                <p className="rounded-xl border border-red-500/30 bg-red-950/30 px-3.5 py-2.5 text-[13px] text-red-300">
                  {ordersError}
                </p>
              )}

              {orders.length === 0 && !loadingOrders ? (
                <div className="rounded-2xl border border-[#2b323c] bg-[#0a0f18] p-8 text-center">
                  <Truck className="mx-auto h-8 w-8 text-[#6e7681]" aria-hidden="true" />
                  <p className="mt-3 font-display text-[16px] font-semibold text-white">
                    Nenhum pedido online ainda.
                  </p>
                  <p className="mt-1 text-[13px] text-[#86868b]">
                    Os pedidos pagos pelo site aparecem aqui, com cliente,
                    frete, etiqueta e rastreio.
                  </p>
                </div>
              ) : (
                orders.map((order) => {
                  const productsTotalCents = order.items.reduce(
                    (sum, item) => sum + item.priceCents * item.quantity,
                    0
                  );
                  const freightCents =
                    order.shipping?.mode === 'delivery'
                      ? (order.shipping.price_cents ?? 0)
                      : 0;
                  const shipment = order.shipment;
                  const canRetryShipment =
                    order.status === 'paid' &&
                    order.shipping?.mode === 'delivery' &&
                    shipment?.status !== 'ready' &&
                    shipment?.status !== 'processing';
                  return (
                    <article
                      key={order.order_nsu}
                      className="rounded-2xl border border-[#2b323c] bg-[#0a0f18] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                        <div>
                          <p className="font-display text-[15.5px] font-semibold text-white">
                            Pedido {order.order_nsu}
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-[#86868b]">
                            {new Date(order.createdAt).toLocaleString('pt-BR', {
                              timeZone: 'America/Sao_Paulo',
                            })}
                            {order.paidAt
                              ? ` · pago em ${new Date(order.paidAt).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`
                              : ''}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                            order.status === 'paid'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {order.status === 'paid' ? 'Pago' : 'Aguardando pagamento'}
                        </span>
                      </div>

                      <div className="mt-4 grid gap-4 lg:grid-cols-2">
                        <div>
                          <p className="text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">
                            Itens
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {order.items.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-baseline justify-between gap-3 text-[13.5px]"
                              >
                                <span className="text-[#f5f5f7]">
                                  {item.quantity}x {item.name}
                                </span>
                                <span className="shrink-0 font-medium text-white tabular-nums">
                                  {formatBRLDecimal(
                                    (item.priceCents * item.quantity) / 100
                                  )}
                                </span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 space-y-1 border-t border-white/[0.08] pt-3 text-[13.5px]">
                            <p className="flex justify-between gap-3">
                              <span className="text-[#94a3b8]">Produtos</span>
                              <span className="font-medium text-white tabular-nums">
                                {formatBRLDecimal(productsTotalCents / 100)}
                              </span>
                            </p>
                            <p className="flex justify-between gap-3">
                              <span className="text-[#94a3b8]">
                                Frete
                                {order.shipping?.mode === 'delivery'
                                  ? ` — ${order.shipping.company_name ?? ''} ${order.shipping.service_name ?? ''}`
                                  : ' — retirada na loja'}
                              </span>
                              <span className="font-medium text-white tabular-nums">
                                {formatBRLDecimal(freightCents / 100)}
                              </span>
                            </p>
                            <p className="flex justify-between gap-3 font-semibold">
                              <span className="text-white">Total</span>
                              <span className="text-white tabular-nums">
                                {formatBRLDecimal(order.amountCents / 100)}
                              </span>
                            </p>
                            <p className="text-[12.5px] text-[#94a3b8]">
                              Pagamento:{' '}
                              {order.capture_method === 'pix'
                                ? 'Pix'
                                : order.installments && order.installments > 1
                                  ? `Cartão em ${order.installments}x`
                                  : 'Cartão'}
                              {order.paid_amount_cents
                                ? ` — ${formatBRLDecimal(order.paid_amount_cents / 100)}`
                                : ''}
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">
                            Cliente e entrega
                          </p>
                          {order.customer ? (
                            <div className="mt-2 space-y-1 text-[13.5px] leading-relaxed">
                              <p className="font-medium text-white">
                                {order.customer.name}
                              </p>
                              <p className="text-[#cbd5e1]">
                                {order.customer.email} · {order.customer.phone}
                              </p>
                              {order.customer.document && (
                                <p className="text-[#cbd5e1]">
                                  CPF: {order.customer.document}
                                </p>
                              )}
                              <p className="text-[#cbd5e1]">
                                {order.customer.address}, {order.customer.number}
                                {order.customer.complement
                                  ? ` — ${order.customer.complement}`
                                  : ''}
                                <br />
                                {order.customer.district} — {order.customer.city}/
                                {order.customer.state_abbr} · CEP{' '}
                                {order.customer.postal_code.replace(
                                  /(\d{5})(\d{3})/,
                                  '$1-$2'
                                )}
                              </p>
                            </div>
                          ) : (
                            <p className="mt-2 text-[13.5px] text-[#94a3b8]">
                              Sem dados de entrega (retirada na loja ou compra
                              direta).
                            </p>
                          )}

                          <div className="mt-4 rounded-xl border border-[#2b323c] bg-[#11151b] p-3.5">
                            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">
                              Etiqueta — Melhor Envio
                            </p>
                            {!shipment || shipment.status === 'processing' ? (
                              <p className="mt-1.5 text-[13px] text-[#94a3b8]">
                                {shipment?.status === 'processing'
                                  ? 'Gerando etiqueta...'
                                  : 'Etiqueta ainda não gerada.'}
                              </p>
                            ) : shipment.status === 'ready' ? (
                              <div className="mt-1.5 space-y-1.5 text-[13.5px]">
                                {shipment.tracking_code && (
                                  <p className="text-[#f5f5f7]">
                                    Rastreio:{' '}
                                    <span className="font-semibold">
                                      {shipment.tracking_code}
                                    </span>
                                  </p>
                                )}
                                {(shipment.print_url || shipment.label_url) && (
                                  <a
                                    href={
                                      shipment.print_url ?? shipment.label_url
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 font-semibold text-[#00a8f3] hover:underline"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                    Imprimir etiqueta
                                  </a>
                                )}
                              </div>
                            ) : shipment.status === 'no-address' ? (
                              <p className="mt-1.5 text-[13px] leading-relaxed text-[#94a3b8]">
                                Sem endereço de entrega — combine a entrega com
                                o cliente.
                              </p>
                            ) : (
                              <div className="mt-1.5 space-y-2">
                                <p className="text-[13px] leading-relaxed text-red-300">
                                  Falha na etiqueta: {shipment.error ?? 'erro desconhecido'}
                                </p>
                                {canRetryShipment && (
                                  <button
                                    type="button"
                                    onClick={() => void retryOrderShipment(order.order_nsu)}
                                    disabled={ordersBusy === `${order.order_nsu}:shipment`}
                                    className="inline-flex items-center gap-2 rounded-full border border-[#00a8f3]/60 bg-[#0071e3]/15 px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0071e3]/30 disabled:opacity-60"
                                  >
                                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                                    Tentar gerar etiqueta novamente
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px]">
                            <span
                              className={
                                order.saleEmail?.sent
                                  ? 'text-emerald-300'
                                  : 'text-[#94a3b8]'
                              }
                            >
                              E-mail de venda:{' '}
                              {order.saleEmail?.sent
                                ? 'enviado'
                                : 'não enviado'}
                              {!order.saleEmail?.sent && order.saleEmail?.error
                                ? ` (${order.saleEmail.error})`
                                : ''}
                            </span>
                            {order.status === 'paid' && !order.saleEmail?.sent && (
                              <button
                                type="button"
                                onClick={() => void resendOrderEmail(order.order_nsu)}
                                disabled={ordersBusy === `${order.order_nsu}:email`}
                                className="font-semibold text-[#00a8f3] hover:underline disabled:opacity-60"
                              >
                                Reenviar e-mail
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          )}

          {activeTab === 'chatgpt' && (
            <div className="space-y-6">
              {!integration?.openaiConfigured && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 px-5 py-4 text-[13.5px] leading-[1.55] text-amber-200">
                  <p className="font-semibold text-amber-100">
                    Variável de ambiente OPENAI_API_KEY necessária para este módulo
                  </p>
                  <p className="mt-1 text-amber-200/90">
                    Por segurança, chaves secretas da OpenAI nunca são digitadas no navegador. Adicione <code className="font-mono text-white">OPENAI_API_KEY</code> nas variáveis de ambiente / Secrets do projeto (ou use a aba <strong className="text-white">Custom GPT Actions</strong> para enviar ordens direto de dentro do seu ChatGPT).
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Command Composer */}
                <form
                  onSubmit={handleRunChatGptCommand}
                  className="lg:col-span-7 rounded-xl border border-[#2b323c] bg-[#11151b] p-6 space-y-5"
                >
                  <div>
                    <h2 className="font-display text-[17px] font-semibold text-white">
                      Ordem Direta para Cadastro (Texto + Imagem)
                    </h2>
                    <p className="mt-1 text-[13px] text-[#86868b]">
                      Descreva produto, preço, condição e envie a foto. A API do ChatGPT extrai os dados estruturados e cadastra na loja.
                    </p>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label
                        htmlFor="gpt-command"
                        className="text-[12.5px] font-medium text-[#cccccc]"
                      >
                        Comando em linguagem natural
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setAiCommand(
                            'Cadastrar MacBook Pro 14 M3 Pro, 18GB RAM, 512GB SSD, Preto Espacial, seminovo com apenas 12 ciclos, valor R$ 11.490,00 no Pix, descrição: MacBook Pro M3 Pro revisado com caixa original em Brasília.'
                          )
                        }
                        className="text-[12px] text-[#00a8f3] hover:underline"
                      >
                        Preencher exemplo
                      </button>
                    </div>
                    <textarea
                      id="gpt-command"
                      rows={5}
                      value={aiCommand}
                      onChange={(e) => setAiCommand(e.target.value)}
                      placeholder="Ex.: Cadastrar Lenovo ThinkPad T14 G3, Intel i7 12ª, 16GB RAM, SSD 512GB, R$ 3.890,00 no Pix, seminovo revisado com garantia, categoria notebooks."
                      className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-4 py-3 text-[14px] text-white placeholder:text-[#6e7681]"
                    />
                  </div>

                  {/* Image Attachment (Upload or URL) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-[12.5px] font-medium text-[#cccccc]">
                        Foto do produto (Upload para Vision)
                      </label>
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#2b323c] bg-[#0a0f18] px-4 py-3 text-[13px] text-[#cccccc] hover:border-[#0071e3] hover:text-white">
                        <ImagePlus className="h-4 w-4 text-[#00a8f3]" aria-hidden="true" />
                        <span>
                          {aiPhotoDataUrl ? 'Imagem carregada' : 'Selecionar foto (PNG/JPG)'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleAiImageUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <div>
                      <label
                        htmlFor="ai-photo-url"
                        className="mb-1.5 block text-[12.5px] font-medium text-[#cccccc]"
                      >
                        Ou URL pública da imagem (HTTPS)
                      </label>
                      <input
                        id="ai-photo-url"
                        type="url"
                        value={aiPhotoUrl}
                        onChange={(e) => {
                          setAiPhotoUrl(e.target.value);
                          setAiPhotoDataUrl('');
                        }}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681]"
                      />
                    </div>
                  </div>

                  {(aiPhotoDataUrl || aiPhotoUrl) && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2b323c] bg-[#0a0f18] p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={aiPhotoDataUrl || aiPhotoUrl}
                          alt="Prévia enviada ao ChatGPT"
                          className="h-12 w-16 rounded-lg object-cover bg-[#11151b]"
                        />
                        <p className="truncate text-[12.5px] text-[#a1a7b3]">
                          Imagem pronta para análise Vision e publicação no catálogo
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAiPhotoDataUrl('');
                          setAiPhotoUrl('');
                        }}
                        className="text-[12px] text-[#86868b] hover:text-white"
                      >
                        Remover
                      </button>
                    </div>
                  )}

                  <label className="flex items-center gap-2.5 text-[13px] text-[#d1d5db] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={aiAutoPublish}
                      onChange={(e) => setAiAutoPublish(e.target.checked)}
                      className="h-4 w-4 rounded border-[#2b323c] bg-[#0a0f18] accent-[#0071e3]"
                    />
                    Publicar automaticamente na loja após o ChatGPT interpretar os dados
                  </label>

                  {aiError && (
                    <p className="rounded-xl border border-red-500/35 bg-red-950/25 px-4 py-3 text-[13px] text-red-200">
                      {aiError}
                    </p>
                  )}
                  {aiSuccess && (
                    <p className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-4 py-3 text-[13px] text-emerald-200">
                      {aiSuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={aiBusy || !aiCommand.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0071e3] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {aiBusy
                      ? 'Processando na API ChatGPT...'
                      : aiAutoPublish
                        ? 'Executar e Publicar na Loja'
                        : 'Interpretar com ChatGPT'}
                  </button>
                </form>

                {/* Structured Draft Preview */}
                <div className="lg:col-span-5 rounded-xl border border-[#2b323c] bg-[#11151b] p-6">
                  <h2 className="font-display text-[17px] font-semibold text-white">
                    Prévia Estruturada do Produto
                  </h2>
                  {!aiDraft ? (
                    <div className="mt-4 rounded-xl border border-dashed border-[#2b323c] bg-[#0a0f18] p-6 text-center">
                      <p className="text-[13.5px] text-[#86868b]">
                        Envie um comando ao lado para visualizar aqui o produto extraído com título, preço, especificações, categoria e foto antes de salvar.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-4">
                      <ResilientImage
                        src={aiDraft.photoSrc}
                        alt={aiDraft.name}
                        fallbackTitle={aiDraft.name}
                        darkSurface
                        className="aspect-[4/3] w-full rounded-xl object-cover"
                      />

                      <div className="space-y-2 text-[13px]">
                        <p className="text-[12px] text-[#86868b]">
                          {aiDraft.sku} · {aiDraft.categories.join(', ')} · {aiDraft.subfolder}
                        </p>
                        <input
                          type="text"
                          value={aiDraft.name}
                          onChange={(e) =>
                            setAiDraft({ ...aiDraft, name: e.target.value })
                          }
                          aria-label="Nome do produto"
                          className="w-full rounded-lg border border-[#2b323c] bg-[#0a0f18] px-3 py-2 text-[15px] font-semibold text-white"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={aiDraft.priceLabel}
                            onChange={(e) =>
                              setAiDraft({ ...aiDraft, priceLabel: e.target.value })
                            }
                            aria-label="Etiqueta de preço"
                            className="rounded-lg border border-[#2b323c] bg-[#0a0f18] px-3 py-2 text-[13.5px] text-white"
                          />
                          <input
                            type="number"
                            min={1}
                            value={aiDraft.stockCount}
                            onChange={(e) =>
                              setAiDraft({
                                ...aiDraft,
                                stockCount: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                            aria-label="Quantidade em estoque"
                            className="rounded-lg border border-[#2b323c] bg-[#0a0f18] px-3 py-2 font-mono text-[13.5px] text-white tabular-nums"
                          />
                        </div>
                        <textarea
                          rows={3}
                          value={aiDraft.description}
                          onChange={(e) =>
                            setAiDraft({ ...aiDraft, description: e.target.value })
                          }
                          aria-label="Descrição do produto"
                          className="w-full rounded-lg border border-[#2b323c] bg-[#0a0f18] px-3 py-2 text-[13px] text-[#d1d5db]"
                        />
                        <ul className="space-y-1 text-[12px] text-[#a1a7b3] pt-1">
                          {aiDraft.specs.map((spec) => (
                            <li key={spec}>• {spec}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={handlePublishAiDraft}
                          disabled={aiBusy}
                          className="flex-1 rounded-xl bg-[#0071e3] py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-50"
                        >
                          Salvar na Loja
                        </button>
                        <button
                          type="button"
                          onClick={() => setAiDraft(null)}
                          className="rounded-xl border border-[#2b323c] bg-[#0a0f18] px-4 py-2.5 text-[13px] text-[#cccccc] hover:text-white"
                        >
                          Descartar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. CATALOG & INVENTORY CRUD TABLE */}
          {activeTab === 'catalog' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868b]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Filtrar por nome, SKU ou subpasta..."
                    className="w-full rounded-xl border border-[#2b323c] bg-[#11151b] pl-10 pr-4 py-2 text-[13.5px] text-white placeholder:text-[#6e7681]"
                  />
                </div>

                <select
                  value={catalogCategory}
                  onChange={(e) =>
                    setCatalogCategory(e.target.value as ProductCategory)
                  }
                  aria-label="Filtrar por categoria"
                  className="rounded-xl border border-[#2b323c] bg-[#11151b] px-3.5 py-2 text-[13px] text-white"
                >
                  {CATEGORY_TABS.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#2b323c] bg-[#11151b]">
                <table className="w-full min-w-[780px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#2b323c] text-[12px] font-medium text-[#86868b]">
                      <th className="px-4 py-3">Produto</th>
                      <th className="px-4 py-3">Categoria / Subpasta</th>
                      <th className="px-4 py-3 text-right">Preço</th>
                      <th className="px-4 py-3 text-right">Estoque</th>
                      <th className="px-4 py-3">Origem</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2b323c] text-[13px]">
                    {filteredCatalog.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-[#86868b]">
                          Nenhum produto encontrado para o filtro atual.
                        </td>
                      </tr>
                    ) : (
                      filteredCatalog.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <ResilientImage
                                src={item.photoSrc}
                                alt={item.name}
                                fallbackTitle={item.name}
                                darkSurface
                                className="h-10 w-14 shrink-0 rounded-lg object-cover"
                              />
                              <div className="min-w-0">
                                <p className="font-medium text-white truncate max-w-[230px]">
                                  {item.name}
                                </p>
                                <p className="font-mono text-[11.5px] text-[#86868b] tabular-nums">
                                  {item.sku} · {item.conditionTag}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[#cccccc]">
                            <span>{item.categories.join(', ')}</span>
                            <span className="block text-[11.5px] text-[#86868b]">
                              {item.subfolder}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-white tabular-nums">
                            {item.priceLabel}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-white tabular-nums">
                            {item.stockCount} un.
                          </td>
                          <td className="px-4 py-3 text-[12px] text-[#a1a7b3]">
                            {SOURCE_LABELS[item.createdVia ?? 'seed'] ?? 'Loja'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => onPreviewProductInStore(item.id)}
                                title="Ver na loja"
                                aria-label={`Ver ${item.name} na loja`}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2b323c] bg-[#0a0f18] text-[#cccccc] hover:text-white"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditProductModal(item)}
                                title="Editar produto"
                                aria-label={`Editar ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2b323c] bg-[#0a0f18] text-[#cccccc] hover:text-white"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(item)}
                                title="Remover produto"
                                aria-label={`Remover ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2b323c] bg-[#0a0f18] text-red-400 hover:bg-red-950/30"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. CUSTOM GPT ACTIONS BRIDGE (CHATGPT SENDS ORDERS TO PLATFORM) */}
          {activeTab === 'gpt-actions' && (() => {
            const openApiUrl =
              integration?.openApiUrl ||
              `${window.location.origin}/api/gpt-actions/openapi.json`;
            const gptInstructions = `Você é o agente oficial de cadastro da loja AUGE Notebooks (Brasília/DF).
Quando o usuário enviar um produto para cadastrar com imagem, preço e descrição:
1. Extraia: name (nome do aparelho), fullPrice (preço numérico em BRL), priceLabel (ex: "R$ 4.499,00 no Pix"), secondaryPriceLabel (opcional), description (resumo comercial), photoUrl (URL da imagem enviada), categories (entre: notebooks, macbook, computadores, monitores, impressoras, smart-tvs, acessorios, celulares, gamer, seminovos), subfolder, area (trabalho, edicao, gamer ou mobilidade), conditionTag, stockCount e specs (lista de especificações).
2. Chame imediatamente a action registerProduct enviando esses campos.
3. Confirme ao usuário o nome, SKU e preço cadastrado na vitrine AUGE.`;
            const gptOrders = activities.filter(
              (a) => a.source === 'gpt-actions'
            );

            return (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: Connection Credentials & Schema */}
                  <div className="rounded-xl border border-[#2b323c] bg-[#11151b] p-6 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b323c] bg-[#0a0f18] text-[#00a8f3]">
                        <Database className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-display text-[17px] font-semibold text-white">
                          Conectar ChatGPT à Plataforma AUGE
                        </h2>
                        <p className="text-[12.5px] text-[#86868b]">
                          O ChatGPT envia a ordem (imagem, preço e descrição) e o produto entra automaticamente na loja.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]">
                        1. URL do Schema OpenAPI 3.1 (ChatGPT → Configurar → Actions)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={openApiUrl}
                          className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 font-mono text-[12.5px] text-[#f5f5f7]"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopy('openapi', openApiUrl)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 text-[12.5px] font-medium text-white shrink-0 hover:border-white/30"
                        >
                          {copiedKey === 'openapi' ? (
                            <>
                              <Check className="h-4 w-4 text-emerald-400" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              Copiar URL
                            </>
                          )}
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-[11.5px] text-[#86868b]">
                          Prefere colar o código direto no campo Schema do ChatGPT?
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyFullOpenApiSchema}
                          disabled={schemaBusy}
                          className="text-[12px] font-medium text-[#00a8f3] hover:underline shrink-0"
                        >
                          {copiedKey === 'openapi-json'
                            ? 'JSON do Schema copiado'
                            : 'Copiar JSON completo'}
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-[#2b323c] pt-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[13.5px] font-medium text-white">
                            2. Token Bearer do ChatGPT
                          </p>
                          <p className="text-[12px] text-[#86868b]">
                            Authentication → API Key → Auth Type: Bearer
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRotateGptToken}
                          disabled={rotatingToken}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0071e3] px-3.5 py-2 text-[12.5px] font-semibold text-white shrink-0 hover:bg-[#0077ed] disabled:opacity-50"
                        >
                          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                          {rotatingToken ? 'Gerando...' : 'Gerar Token'}
                        </button>
                      </div>

                      {generatedGptToken && (
                        <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3.5 space-y-2">
                          <p className="text-[12px] font-medium text-emerald-200">
                            Token gerado (copie e cole nas Actions do ChatGPT):
                          </p>
                          <div className="flex items-center gap-2">
                            <code className="flex-1 truncate font-mono text-[12px] text-white">
                              {generatedGptToken}
                            </code>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy('gpt-token', generatedGptToken)
                              }
                              className="rounded-lg border border-emerald-500/40 px-2.5 py-1 text-[11.5px] font-medium text-emerald-100 hover:bg-emerald-900/40"
                            >
                              {copiedKey === 'gpt-token' ? 'Copiado' : 'Copiar'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Quick Local Image Uploader to get an instant URL for ChatGPT */}
                    <div className="border-t border-[#2b323c] pt-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[13px] font-medium text-white">
                            Gerar link rápido de foto para mandar ao ChatGPT
                          </p>
                          <p className="text-[12px] text-[#86868b]">
                            Suba a foto do aparelho e copie o link pronto para usar no prompt do ChatGPT.
                          </p>
                        </div>
                        <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3 py-2 text-[12px] font-medium text-[#cccccc] hover:border-[#0071e3] hover:text-white shrink-0">
                          <ImagePlus className="h-4 w-4 text-[#00a8f3]" aria-hidden="true" />
                          <span>{uploadingHostedPhoto ? 'Enviando...' : 'Subir Foto'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleQuickHostPhoto}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      {hostedPhotoUrl && (
                        <div className="flex items-center gap-2 rounded-xl border border-[#2b323c] bg-[#0a0f18] p-2.5">
                          <img
                            src={hostedPhotoUrl}
                            alt="Foto hospedada para ChatGPT"
                            className="h-10 w-12 rounded-lg object-cover shrink-0"
                          />
                          <input
                            type="text"
                            readOnly
                            value={hostedPhotoUrl}
                            className="flex-1 min-w-0 bg-transparent font-mono text-[11.5px] text-[#f5f5f7] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleCopy('hosted-photo', hostedPhotoUrl)}
                            className="rounded-lg border border-[#2b323c] px-2.5 py-1 text-[11.5px] text-white shrink-0 hover:border-white/30"
                          >
                            {copiedKey === 'hosted-photo' ? 'Copiado' : 'Copiar link'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Copyable GPT Instructions + Guide */}
                  <div className="rounded-xl border border-[#2b323c] bg-[#11151b] p-6 space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="h-5 w-5 text-[#00a8f3]" aria-hidden="true" />
                        <h2 className="font-display text-[17px] font-semibold text-white">
                          3. Instruções prontas para o seu GPT
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('gpt-prompt', gptInstructions)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3 py-1.5 text-[12px] font-medium text-white hover:border-white/30"
                      >
                        {copiedKey === 'gpt-prompt' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copiar instruções
                          </>
                        )}
                      </button>
                    </div>

                    <pre className="whitespace-pre-wrap rounded-xl border border-[#2b323c] bg-[#0a0f18] p-4 font-sans text-[12.5px] leading-[1.55] text-[#d1d5db]">
                      {gptInstructions}
                    </pre>

                    <ol className="space-y-2 text-[13px] leading-[1.5] text-[#a1a7b3] list-decimal pl-5">
                      <li>
                        Compartilhe/publique o app para gerar a URL pública acessível ao ChatGPT.
                      </li>
                      <li>
                        No ChatGPT (<strong className="text-white">Explorar GPTs → Criar</strong>), cole as instruções acima e importe o Schema + Bearer Token na aba <strong className="text-white">Actions</strong>.
                      </li>
                      <li>
                        Quando você mandar no ChatGPT: <span className="italic text-white">&ldquo;Cadastre esse notebook com essa foto, preço R$ 4.200 no Pix e descrição...&rdquo;</span>, este painel recebe e exibe na loja automaticamente.
                      </li>
                    </ol>
                  </div>
                </div>

                {/* Live Inbound ChatGPT Orders Feed */}
                <div className="rounded-xl border border-[#2b323c] bg-[#11151b] overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#2b323c] px-5 py-4">
                    <div>
                      <h2 className="font-display text-[16px] font-semibold text-white">
                        Ordens Recebidas do ChatGPT (Tempo Real)
                      </h2>
                      <p className="text-[12px] text-[#86868b]">
                        Sincronização automática ativa · novos cadastros enviados pelo ChatGPT aparecem aqui
                      </p>
                    </div>
                    <span className="font-mono text-[12px] text-[#00a8f3] tabular-nums">
                      {gptOrders.length} ordens
                    </span>
                  </div>
                  <div className="divide-y divide-[#2b323c]">
                    {gptOrders.length === 0 ? (
                      <p className="p-6 text-[13.5px] text-[#86868b]">
                        Nenhuma ordem recebida do ChatGPT ainda. Assim que você enviar o primeiro comando no seu GPT configurado, o produto aparecerá aqui e na vitrine.
                      </p>
                    ) : (
                      gptOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5"
                        >
                          <div>
                            <p className="text-[13.5px] font-medium text-white">
                              {ord.productName}
                            </p>
                            <p className="text-[12px] text-[#86868b]">
                              {ord.action} · {ord.summary}
                            </p>
                          </div>
                          <span className="font-mono text-[11.5px] text-[#86868b] tabular-nums">
                            {new Date(ord.timestamp).toLocaleString('pt-BR')}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 5. ADMIN CREDENTIALS SETTINGS */}
          {activeTab === 'credentials' && (
            <div className="max-w-xl rounded-xl border border-[#2b323c] bg-[#11151b] p-6 space-y-5">
              <div>
                <h2 className="font-display text-[18px] font-semibold text-white">
                  Alterar E-mail e Senha do Administrador
                </h2>
                <p className="mt-1 text-[13px] text-[#86868b]">
                  Atualize o e-mail de login administrativo e defina uma nova senha de acesso ao painel. Somente esta conta visualiza o painel na loja.
                </p>
              </div>

              {authStatus?.usingEnvPasscode && (
                <p className="rounded-xl border border-amber-500/35 bg-amber-950/25 px-4 py-3 text-[12.5px] text-amber-200">
                  A variável <code className="font-mono text-white">AUGE_ADMIN_PASSCODE</code> está ativa no servidor. Para alterar a senha pelo painel, remova a variável nas configurações do ambiente.
                </p>
              )}

              <form onSubmit={handleUpdateCredentials} className="space-y-4">
                <div>
                  <label
                    htmlFor="cred-email"
                    className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Novo e-mail administrador
                  </label>
                  <input
                    id="cred-email"
                    type="email"
                    required
                    value={credNewEmail}
                    onChange={(e) => setCredNewEmail(e.target.value)}
                    placeholder="admin@augenotebooks.com.br"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2.5 text-[14px] text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="cred-new-pass"
                      className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
                    >
                      Nova senha (opcional)
                    </label>
                    <input
                      id="cred-new-pass"
                      type="password"
                      value={credNewPassword}
                      onChange={(e) => setCredNewPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#6e7681]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cred-confirm-pass"
                      className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
                    >
                      Confirmar nova senha
                    </label>
                    <input
                      id="cred-confirm-pass"
                      type="password"
                      value={credConfirmPassword}
                      onChange={(e) => setCredConfirmPassword(e.target.value)}
                      placeholder="Repita a nova senha"
                      className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#6e7681]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cred-current-pass"
                    className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Senha atual (para confirmar alteração)
                  </label>
                  <input
                    id="cred-current-pass"
                    type="password"
                    required
                    value={credCurrentPassword}
                    onChange={(e) => setCredCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#6e7681]"
                  />
                </div>

                {credError && (
                  <p className="rounded-xl border border-red-500/35 bg-red-950/30 px-4 py-2.5 text-[13px] text-red-200">
                    {credError}
                  </p>
                )}
                {credSuccess && (
                  <p className="rounded-xl border border-emerald-500/35 bg-emerald-950/30 px-4 py-2.5 text-[13px] text-emerald-200">
                    {credSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={credBusy}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0071e3] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-50"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  {credBusy ? 'Salvando...' : 'Atualizar E-mail e Senha'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Product Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto"
          onClick={() => setEditorOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? 'Editar produto' : 'Novo produto'}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-[#2b323c] bg-[#11151b] p-6 text-[#f5f5f7] shadow-2xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#2b323c] pb-4">
              <h2 className="font-display text-[18px] font-semibold text-white">
                {formState.id ? 'Editar Produto' : 'Cadastrar Novo Produto'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Fechar modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2b323c] bg-[#0a0f18] text-[#cccccc] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-name"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Nome do produto
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) =>
                      setFormState({ ...formState, name: e.target.value })
                    }
                    placeholder="Ex.: MacBook Pro 14 M3"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 text-[14px] text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-sku"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    SKU
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    value={formState.sku}
                    onChange={(e) =>
                      setFormState({ ...formState, sku: e.target.value })
                    }
                    placeholder="AG-MBP-M3"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 font-mono text-[13.5px] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="prod-price-num"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Preço numérico (R$)
                  </label>
                  <input
                    id="prod-price-num"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formState.fullPrice}
                    onChange={(e) =>
                      setFormState({ ...formState, fullPrice: e.target.value })
                    }
                    placeholder="4999.00"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 font-mono text-[14px] text-white tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-price-label"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Preço exibido (Pix/Varejo)
                  </label>
                  <input
                    id="prod-price-label"
                    type="text"
                    value={formState.priceLabel}
                    onChange={(e) =>
                      setFormState({ ...formState, priceLabel: e.target.value })
                    }
                    placeholder="R$ 4.999,00 no Pix"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 text-[14px] text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-stock"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Estoque (un.)
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    value={formState.stockCount}
                    onChange={(e) =>
                      setFormState({ ...formState, stockCount: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 font-mono text-[14px] text-white tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="prod-cat"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Categoria
                  </label>
                  <select
                    id="prod-cat"
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        category: e.target.value as Exclude<
                          ProductCategory,
                          'all'
                        >,
                      })
                    }
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3 py-2 text-[13.5px] text-white"
                  >
                    {CATEGORY_TABS.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="prod-area"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Área de uso
                  </label>
                  <select
                    id="prod-area"
                    value={formState.area}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        area: e.target.value as Exclude<UsageArea, 'all'>,
                      })
                    }
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3 py-2 text-[13.5px] text-white"
                  >
                    {USAGE_AREAS.filter((a) => a.id !== 'all').map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="prod-cond"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    Condição
                  </label>
                  <input
                    id="prod-cond"
                    type="text"
                    value={formState.conditionTag}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        conditionTag: e.target.value,
                      })
                    }
                    placeholder="Seminovo · Revisado"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 text-[13.5px] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prod-photo-url"
                    className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                  >
                    URL da imagem
                  </label>
                  <input
                    id="prod-photo-url"
                    type="text"
                    value={formState.photoSrc}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        photoSrc: e.target.value,
                        photoDataUrl: '',
                      })
                    }
                    className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 text-[13px] text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#a1a7b3]">
                    Ou enviar arquivo de imagem
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 text-[13px] text-[#cccccc] hover:border-[#0071e3]">
                    <ImagePlus className="h-4 w-4 text-[#00a8f3]" aria-hidden="true" />
                    <span>
                      {formState.photoDataUrl ? 'Arquivo pronto' : 'Escolher foto'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleModalImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label
                  htmlFor="prod-desc"
                  className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                >
                  Descrição
                </label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  required
                  value={formState.description}
                  onChange={(e) =>
                    setFormState({ ...formState, description: e.target.value })
                  }
                  placeholder="Resumo claro das especificações e garantia."
                  className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 text-[13.5px] text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-specs"
                  className="mb-1 block text-[12px] font-medium text-[#a1a7b3]"
                >
                  Especificações (1 por linha)
                </label>
                <textarea
                  id="prod-specs"
                  rows={3}
                  value={formState.specsText}
                  onChange={(e) =>
                    setFormState({ ...formState, specsText: e.target.value })
                  }
                  placeholder={'Processador ...\nMemória RAM ...\nArmazenamento SSD ...'}
                  className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2 text-[13px] text-white"
                />
              </div>

              {editorError && (
                <p className="rounded-xl border border-red-500/35 bg-red-950/25 px-3.5 py-2.5 text-[13px] text-red-200">
                  {editorError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-[#2b323c] pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-xl border border-[#2b323c] bg-[#0a0f18] px-4 py-2 text-[13px] font-medium text-[#cccccc] hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-xl bg-[#0071e3] px-5 py-2 text-[13.5px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-50"
                >
                  {savingProduct ? 'Salvando...' : 'Salvar Produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
