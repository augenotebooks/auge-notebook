import { FormEvent, useEffect, useState } from 'react';
import {
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  Lock,
  LogOut,
  ShoppingCart,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { buildWhatsAppLink } from '../data/storeCatalog';
import type { AuthUser } from '../types/catalog';

type AuthMode = 'login' | 'register' | 'admin-setup';

interface AuthAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  authToken: string | null;
  currentUser: AuthUser | null;
  cartCount: number;
  pendingCartNotice?: boolean;
  onAuthSuccess: (token: string, user: AuthUser) => void;
  onLogout: () => void;
  onOpenCart: () => void;
  onOpenTradeIn: () => void;
  onOpenAdminDashboard: () => void;
}

export function AuthAccountModal({
  isOpen,
  onClose,
  authToken,
  currentUser,
  cartCount,
  pendingCartNotice = false,
  onAuthSuccess,
  onLogout,
  onOpenCart,
  onOpenTradeIn,
  onOpenAdminDashboard,
}: AuthAccountModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/auth/status', {
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            needsAdminSetup?: boolean;
          };
          setNeedsAdminSetup(Boolean(data.needsAdminSetup));
        }
      } catch {
        // offline fallback
      }
    };
    void checkStatus();
  }, [isOpen, authToken]);

  if (!isOpen) return null;

  const resetFields = () => {
    setName('');
    setPassword('');
    setConfirmPassword('');
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && name.trim().length < 2) {
      setError('Informe seu nome completo.');
      return;
    }
    if (!email.trim().includes('@')) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (password.trim().length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (mode === 'admin-setup' && password !== confirmPassword) {
      setError('As senhas digitadas não conferem.');
      return;
    }

    setBusy(true);
    try {
      const endpoint =
        mode === 'register'
          ? '/api/auth/register'
          : mode === 'admin-setup'
            ? '/api/auth/admin-setup'
            : '/api/auth/login';

      const payload =
        mode === 'register'
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        setError(data.error || 'Não foi possível concluir o acesso.');
        return;
      }

      if (mode === 'admin-setup') {
        setNeedsAdminSetup(false);
      }
      resetFields();
      onAuthSuccess(data.token, data.user);
    } catch {
      setError('Erro de conexão com o servidor.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Conta e Login AUGE Notebooks"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="gpu-layer w-full max-w-md rounded-[28px] border border-[#2b323c] bg-[#0d121b] p-6 sm:p-7 text-[#f5f5f7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0071e3]/15 text-[#00a8f3]">
              {currentUser ? (
                <User className="h-5 w-5" aria-hidden="true" />
              ) : mode === 'register' ? (
                <UserPlus className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
                AUGE Notebooks · Brasília
              </p>
              <h3 className="font-display text-[20px] font-semibold text-white">
                {currentUser
                  ? 'Minha Conta'
                  : mode === 'register'
                    ? 'Criar Conta'
                    : mode === 'admin-setup'
                      ? 'Ativar Administrador'
                      : 'Entrar na Conta'}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de conta"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1b2028] text-[#cccccc] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {currentUser ? (
          <div className="mt-5 space-y-3">
            <div className="rounded-2xl border border-white/[0.08] bg-[#131924] px-4 py-3.5">
              <p className="text-[14.5px] font-semibold text-white">
                {currentUser.name}
              </p>
              <p className="text-[12.5px] text-[#94a3b8]">{currentUser.email}</p>
            </div>

            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={onOpenAdminDashboard}
                className="flex w-full items-center justify-between rounded-2xl border border-[#00a8f3]/55 bg-[#0071e3]/20 px-4 py-3.5 text-left transition-colors hover:bg-[#0071e3]/30"
              >
                <div className="flex items-center gap-3">
                  <LayoutDashboard className="h-4.5 w-4.5 text-[#38bdf8]" />
                  <div>
                    <p className="text-[14px] font-semibold text-white">
                      Acessar Painel Administrativo
                    </p>
                    <p className="text-[12px] text-[#cbd5e1]">
                      Gerenciar catálogo, ChatGPT API e credenciais
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#7dd3fc]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCart();
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-[#2b323c] bg-[#161c26] px-4 py-3.5 text-left transition-colors hover:border-[#0071e3]"
            >
              <div className="flex items-center gap-3">
                <ShoppingCart className="h-4 w-4 text-[#00a8f3]" />
                <div>
                  <p className="text-[14px] font-semibold text-white">
                    Meu Carrinho ({cartCount})
                  </p>
                  <p className="text-[12px] text-[#86868b]">
                    Revisar produtos e finalizar pelo WhatsApp
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#86868b]" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTradeIn();
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-[#2b323c] bg-[#161c26] px-4 py-3.5 text-left transition-colors hover:border-[#0071e3]"
            >
              <div>
                <p className="text-[14px] font-semibold text-white">
                  Vender ou trocar meu notebook
                </p>
                <p className="text-[12px] text-[#86868b]">
                  Avaliação gratuita com proposta rápida
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#86868b]" />
            </button>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-[#cbd5e1] hover:bg-white/[0.06] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sair
              </button>
              <a
                href={buildWhatsAppLink(
                  `Olá, equipe AUGE Notebooks! Sou ${currentUser.name} (${currentUser.email}) e gostaria de falar com um consultor.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0071e3] py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#0077ed]"
              >
                Falar no WhatsApp
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-5">
            {pendingCartNotice && (
              <p className="mb-4 rounded-xl border border-[#00a8f3]/35 bg-[#0071e3]/15 px-3.5 py-2.5 text-[12.5px] text-[#bae6fd]">
                Entre ou crie sua conta rápida para adicionar produtos ao
                carrinho e enviar sua compra pelo WhatsApp.
              </p>
            )}

            {/* Mode Switcher */}
            {mode !== 'admin-setup' && (
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#2b323c] bg-[#070b12] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`rounded-lg py-2 text-[13px] font-semibold transition-colors ${
                    mode === 'login'
                      ? 'bg-[#0071e3] text-white'
                      : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`rounded-lg py-2 text-[13px] font-semibold transition-colors ${
                    mode === 'register'
                      ? 'bg-[#0071e3] text-white'
                      : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  Cadastrar-se
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1 block text-[12px] font-medium text-[#94a3b8]"
                  >
                    Nome completo
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#060910] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#64748b] focus:border-[#00a8f3] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1 block text-[12px] font-medium text-[#94a3b8]"
                >
                  {mode === 'admin-setup' ? 'E-mail do Administrador' : 'E-mail'}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-xl border border-[#2b323c] bg-[#060910] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#64748b] focus:border-[#00a8f3] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1 block text-[12px] font-medium text-[#94a3b8]"
                >
                  Senha
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#2b323c] bg-[#060910] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#64748b] focus:border-[#00a8f3] focus:outline-none"
                />
              </div>

              {mode === 'admin-setup' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="mb-1 block text-[12px] font-medium text-[#94a3b8]"
                  >
                    Confirmar senha
                  </label>
                  <input
                    id="auth-confirm-password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#2b323c] bg-[#060910] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#64748b] focus:border-[#00a8f3] focus:outline-none"
                  />
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/35 bg-red-950/30 px-3.5 py-2 text-[12.5px] text-red-200"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-[#0071e3] py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed] disabled:opacity-50"
              >
                {busy
                  ? 'Processando...'
                  : mode === 'register'
                    ? 'Criar minha conta'
                    : mode === 'admin-setup'
                      ? 'Salvar acesso administrador'
                      : 'Entrar'}
              </button>
            </form>

            {needsAdminSetup && (
              <div className="mt-4 border-t border-white/[0.08] pt-3 text-center">
                {mode === 'admin-setup' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className="text-[12px] font-medium text-[#94a3b8] hover:text-white"
                  >
                    Voltar para login de usuário
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('admin-setup');
                      setError('');
                    }}
                    className="text-[12px] font-medium text-[#00a8f3] hover:underline"
                  >
                    Primeiro acesso do proprietário? Ativar conta admin
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
