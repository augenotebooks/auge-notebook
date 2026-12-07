import { FormEvent, useState } from 'react';
import {
  BatteryCharging,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  HardDrive,
  Laptop,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { buildWhatsAppLink } from '../data/storeCatalog';
import {
  isModifiedMouseEvent,
  ROUTE_PATHS,
} from '../utils/navigation';
import { WhatsAppIcon } from './WhatsAppIcon';

interface AssistancePageProps {
  onNavigatePath: (path: string) => void;
}

const SERVICE_HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'Limpeza Preventiva & Pasta Térmica',
    desc: 'Higienização interna completa, desobstrução de coolers e aplicação de pasta térmica de alta condutividade.',
  },
  {
    icon: HardDrive,
    title: 'Upgrade de SSD NVMe & Memória RAM',
    desc: 'Aumente a velocidade do seu notebook ou desktop com clonagem segura do sistema e arquivos.',
  },
  {
    icon: BatteryCharging,
    title: 'Troca de Bateria, Tela & Teclado',
    desc: 'Substituição de componentes com peças selecionadas, calibração de energia e teste em bancada.',
  },
  {
    icon: Cpu,
    title: 'Diagnóstico Avançado de Placa',
    desc: 'Análise técnica para notebooks, Apple MacBooks, desktops gamer e equipamentos corporativos.',
  },
];

export function AssistancePage({ onNavigatePath }: AssistancePageProps) {
  const [assistanceDevice, setAssistanceDevice] = useState('Notebook / Laptop');
  const [assistanceIssue, setAssistanceIssue] = useState('');
  const [assistanceReady, setAssistanceReady] = useState(false);

  const handleAssistanceSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAssistanceReady(true);
  };

  const assistanceWhatsAppMessage = `Olá, equipe AUGE Notebooks! Preciso de atendimento na Assistência Técnica para: *${assistanceDevice}*.${assistanceIssue.trim() ? `\nDescrição do serviço: ${assistanceIssue.trim()}` : ''}`;

  return (
    <main className="min-h-screen bg-[#04060b] text-[#f5f5f7]">
      {/* Breadcrumb Bar */}
      <div className="border-b border-white/[0.08] bg-[#080d16]/95 px-4 sm:px-6 py-3.5">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] text-[#86868b] min-w-0">
            <a
              href={ROUTE_PATHS.home}
              onClick={(e) => {
                if (isModifiedMouseEvent(e)) return;
                e.preventDefault();
                onNavigatePath(ROUTE_PATHS.home);
              }}
              className="inline-flex items-center gap-1 font-medium text-[#00a8f3] hover:underline whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Voltar ao início
            </a>
            <span aria-hidden="true">/</span>
            <span className="truncate font-medium text-white">
              Assistência Técnica
            </span>
          </div>

          <a
            href={ROUTE_PATHS.store}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.store);
            }}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#cbd5e1] hover:text-[#00a8f3] whitespace-nowrap shrink-0"
          >
            Ver loja AUGE
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Studio Section */}
      <section className="relative overflow-hidden px-4 sm:px-6 py-10 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-[360px] w-[520px] rounded-full bg-[#0071e3]/15 blur-[130px]"
        />

        <div className="relative z-10 mx-auto grid max-w-[1240px] grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left: Overview & Services */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0071e3]/40 bg-[#0071e3]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7dd3fc]">
                <Wrench className="h-3.5 w-3.5 text-[#00a8f3]" aria-hidden="true" />
                Brasília / DF · Suporte Especializado
              </div>
              <h1 className="mt-3 font-display text-[30px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
                Assistência Técnica{' '}
                <span className="text-[#00a8f3]">AUGE.</span>
              </h1>
              <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.55] text-[#94a3b8]">
                Manutenção preventiva, limpeza e troca de pasta térmica, upgrade de SSD NVMe e memória RAM, substituição de bateria, tela e diagnóstico de placa em Brasília.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SERVICE_HIGHLIGHTS.map((service) => {
                const Icon = service.icon;
                return (
                  <div
                    key={service.title}
                    className="rounded-2xl border border-[#2b323c] bg-[#0b1019] p-5"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0071e3]/15 text-[#00a8f3]">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <h2 className="mt-3 font-display text-[16px] font-semibold text-white">
                      {service.title}
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-[1.5] text-[#94a3b8]">
                      {service.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-5 border-t border-white/[0.08] pt-5 text-[13px] text-[#cbd5e1]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#00a8f3]" aria-hidden="true" />
                <span>Garantia técnica nos serviços executados</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#00a8f3]" aria-hidden="true" />
                <span>Atendimento presencial em Brasília / DF</span>
              </div>
            </div>
          </div>

          {/* Right: Interactive Service Request Form */}
          <div className="lg:col-span-6">
            <div className="rounded-[24px] border border-[#1d63b8]/60 bg-gradient-to-b from-[#071429] via-[#0b111c] to-[#080d16] p-6 sm:p-8 shadow-[0_24px_65px_-20px_rgba(0,113,227,0.5)]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0071e3]/15 text-[#00a8f3]">
                  <Wrench className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
                    Orçamento rápido via WhatsApp
                  </p>
                  <h2 className="font-display text-[22px] font-semibold text-white">
                    Solicitar atendimento técnico
                  </h2>
                </div>
              </div>

              {assistanceReady ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-6 space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5"
                >
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <p className="text-[14px] font-semibold">
                      Atendimento preparado para o WhatsApp
                    </p>
                  </div>
                  <p className="whitespace-pre-wrap text-[13.5px] leading-[1.55] text-[#d1d5db]">
                    {assistanceWhatsAppMessage}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={buildWhatsAppLink(assistanceWhatsAppMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0071e3] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#0077ed]"
                    >
                      <WhatsAppIcon className="h-4.5 w-4.5" />
                      Enviar solicitação no WhatsApp
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setAssistanceReady(false)}
                      className="rounded-full border border-white/15 px-4 py-3 text-[13px] font-medium text-[#cbd5e1] hover:bg-white/[0.06] hover:text-white"
                    >
                      Editar
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleAssistanceSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="assist-device"
                      className="mb-1.5 block text-[12.5px] font-medium text-[#a1a7b3]"
                    >
                      Tipo de equipamento
                    </label>
                    <select
                      id="assist-device"
                      value={assistanceDevice}
                      onChange={(e) => setAssistanceDevice(e.target.value)}
                      className="w-full rounded-xl border border-[#2b323c] bg-[#060910] px-3.5 py-3 text-[14px] text-white focus:border-[#00a8f3] focus:outline-none"
                    >
                      <option value="Notebook / Laptop">Notebook / Laptop</option>
                      <option value="Apple MacBook">Apple MacBook</option>
                      <option value="Computador Desktop / Gamer">
                        Computador Desktop / Gamer
                      </option>
                      <option value="Monitor / Impressora">
                        Monitor / Impressora
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="assist-issue"
                      className="mb-1.5 block text-[12.5px] font-medium text-[#a1a7b3]"
                    >
                      O que você precisa?
                    </label>
                    <textarea
                      id="assist-issue"
                      rows={4}
                      value={assistanceIssue}
                      onChange={(e) => setAssistanceIssue(e.target.value)}
                      placeholder="Ex.: Upgrade para SSD 1 TB, limpeza interna, troca de bateria ou orçamento de tela..."
                      className="w-full rounded-xl border border-[#2b323c] bg-[#060910] px-3.5 py-3 text-[14px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#0071e3] py-3 text-[14px] font-semibold text-white shadow-[0_10px_28px_-6px_rgba(0,113,227,0.75)] transition-colors hover:bg-[#0077ed]"
                  >
                    Preparar atendimento técnico
                  </button>
                </form>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5 text-[13px]">
                <span className="text-[#86868b]">
                  Quer avaliar seu notebook usado para troca?
                </span>
                <a
                  href={ROUTE_PATHS.tradeIn}
                  onClick={(e) => {
                    if (isModifiedMouseEvent(e)) return;
                    e.preventDefault();
                    onNavigatePath(ROUTE_PATHS.tradeIn);
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-[#00a8f3] hover:underline"
                >
                  <Laptop className="h-4 w-4" aria-hidden="true" />
                  Compramos seu notebook
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
