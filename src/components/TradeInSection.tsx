import { ChangeEvent, FormEvent, useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  Copy,
  ExternalLink,
  ImagePlus,
  MapPin,
  Trash2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { buildWhatsAppLink } from '../data/storeCatalog';

interface UploadedPhoto {
  id: string;
  name: string;
  sizeLabel: string;
}

export function TradeInSection() {
  const [brandModel, setBrandModel] = useState('');
  const [specs, setSpecs] = useState('');
  const [defects, setDefects] = useState('');
  const [chassisDetails, setChassisDetails] = useState('');
  const [wearMarks, setWearMarks] = useState('');
  const [hasInvoice, setHasInvoice] = useState('');
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [preparedSummary, setPreparedSummary] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [visitName, setVisitName] = useState('');
  const [visitInterest, setVisitInterest] = useState('ASUS Vivobook 15');
  const [visitPeriod, setVisitPeriod] = useState('Tarde (14h às 18h)');
  const [visitConfirmed, setVisitConfirmed] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const next: UploadedPhoto[] = Array.from(fileList)
      .slice(0, 6)
      .map((file, idx) => ({
        id: `${file.name}-${file.size}-${idx}`,
        name: file.name,
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      }));

    setPhotos((prev) => [...prev, ...next].slice(0, 6));
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePrepareTradeIn = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setCopiedSummary(false);

    if (brandModel.trim().length < 2) {
      setFormError('Informe a marca e o modelo do notebook.');
      return;
    }
    if (specs.trim().length < 2) {
      setFormError(
        'Informe a configuração básica ou escreva "Não sei informar".'
      );
      return;
    }
    if (!hasInvoice) {
      setFormError('Selecione uma opção sobre a nota fiscal.');
      return;
    }

    const photoNames =
      photos.length > 0
        ? `\nFotos separadas (${photos.length}): ${photos
            .map((p) => p.name)
            .join(', ')}`
        : '';

    const message = [
      'Olá, equipe AUGE Notebooks! Gostaria de uma avaliação gratuita para vender meu notebook:',
      `• Marca e modelo: ${brandModel.trim()}`,
      `• Configuração: ${specs.trim()}`,
      `• Defeitos ou problemas: ${defects.trim() || 'Nenhum'}`,
      `• Detalhes na carcaça: ${chassisDetails.trim() || 'Nenhum'}`,
      `• Marcas de uso: ${wearMarks.trim() || 'Nenhuma'}`,
      `• Nota fiscal: ${hasInvoice}${photoNames}`,
    ].join('\n');

    setPreparedSummary(message);
  };

  const handleCopySummary = async () => {
    if (!preparedSummary) return;
    try {
      await navigator.clipboard.writeText(preparedSummary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleVisitSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (visitName.trim().length < 2) return;
    setVisitConfirmed(true);
  };

  const visitWhatsAppText = `Olá, equipe AUGE Notebooks! Me chamo ${visitName.trim() || 'Cliente'} e gostaria de combinar uma visita presencial em Brasília para conferir: ${visitInterest} (período preferido: ${visitPeriod}).`;

  return (
    <section
      id="compramos-seu-notebook"
      className="contain-section bg-white dark:bg-black py-20 md:py-28 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-[1160px] space-y-6">
        {/* Trade-In Card following existing White & Cinema Apple Surface Design */}
        <div className="rounded-[var(--radius-card)] border border-black/[0.06] bg-[var(--color-silk)] dark:border-white/[0.1] dark:bg-[#111113] p-6 sm:p-10 md:p-12">
          <div className="max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--color-apple-blue)] dark:text-[var(--color-link-blue)]">
              Avaliação grátis
            </p>
            <h2 className="mt-2 font-display text-[32px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1d1d1f] dark:text-white">
              Compramos seu notebook
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.5] text-[#424245] dark:text-[#a1a1a6]">
              Conte como está o equipamento. O WhatsApp abre com os dados prontos para você enviar à Auge. Se quiser enviar fotos, selecione os arquivos abaixo.
            </p>
          </div>

          <form onSubmit={handlePrepareTradeIn} className="mt-8 space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="tradein-brand"
                  className="mb-2 block text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Marca e modelo
                </label>
                <input
                  id="tradein-brand"
                  type="text"
                  value={brandModel}
                  onChange={(e) => setBrandModel(e.target.value)}
                  placeholder="Ex.: Dell Inspiron 3530"
                  className="w-full rounded-2xl border border-black/[0.1] bg-white px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[var(--color-apple-blue)] focus:outline-none dark:border-white/[0.12] dark:bg-[#0a0a0c] dark:text-white dark:placeholder:text-[#6e6e73]"
                />
              </div>

              <div>
                <label
                  htmlFor="tradein-specs"
                  className="mb-2 block text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Configuração
                </label>
                <textarea
                  id="tradein-specs"
                  rows={2}
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  placeholder="Processador, memória e armazenamento. Se não souber, informe isso."
                  className="w-full rounded-2xl border border-black/[0.1] bg-white px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[var(--color-apple-blue)] focus:outline-none dark:border-white/[0.12] dark:bg-[#0a0a0c] dark:text-white dark:placeholder:text-[#6e6e73]"
                />
              </div>

              <div>
                <label
                  htmlFor="tradein-defects"
                  className="mb-2 block text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Defeitos ou problemas de funcionamento
                </label>
                <textarea
                  id="tradein-defects"
                  rows={2}
                  value={defects}
                  onChange={(e) => setDefects(e.target.value)}
                  placeholder='Descreva o problema ou escreva "Nenhum".'
                  className="w-full rounded-2xl border border-black/[0.1] bg-white px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[var(--color-apple-blue)] focus:outline-none dark:border-white/[0.12] dark:bg-[#0a0a0c] dark:text-white dark:placeholder:text-[#6e6e73]"
                />
              </div>

              <div>
                <label
                  htmlFor="tradein-chassis"
                  className="mb-2 block text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Detalhes na carcaça
                </label>
                <textarea
                  id="tradein-chassis"
                  rows={2}
                  value={chassisDetails}
                  onChange={(e) => setChassisDetails(e.target.value)}
                  placeholder='Trincas, amassados, peças soltas ou "Nenhum".'
                  className="w-full rounded-2xl border border-black/[0.1] bg-white px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[var(--color-apple-blue)] focus:outline-none dark:border-white/[0.12] dark:bg-[#0a0a0c] dark:text-white dark:placeholder:text-[#6e6e73]"
                />
              </div>

              <div>
                <label
                  htmlFor="tradein-wear"
                  className="mb-2 block text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Marcas de uso
                </label>
                <textarea
                  id="tradein-wear"
                  rows={2}
                  value={wearMarks}
                  onChange={(e) => setWearMarks(e.target.value)}
                  placeholder='Riscos, desgaste nas teclas ou "Nenhuma".'
                  className="w-full rounded-2xl border border-black/[0.1] bg-white px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[var(--color-apple-blue)] focus:outline-none dark:border-white/[0.12] dark:bg-[#0a0a0c] dark:text-white dark:placeholder:text-[#6e6e73]"
                />
              </div>

              <div>
                <label
                  htmlFor="tradein-invoice"
                  className="mb-2 block text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  Possui nota fiscal?
                </label>
                <select
                  id="tradein-invoice"
                  value={hasInvoice}
                  onChange={(e) => setHasInvoice(e.target.value)}
                  className="w-full rounded-2xl border border-black/[0.1] bg-white px-4 py-3.5 text-[14px] text-[#1d1d1f] focus:border-[var(--color-apple-blue)] focus:outline-none dark:border-white/[0.12] dark:bg-[#0a0a0c] dark:text-white"
                >
                  <option value="">Selecione</option>
                  <option value="Sim, possuo nota fiscal">
                    Sim, possuo nota fiscal
                  </option>
                  <option value="Possuo comprovante de compra">
                    Possuo comprovante de compra
                  </option>
                  <option value="Não possuo nota fiscal">
                    Não possuo nota fiscal
                  </option>
                </select>
              </div>
            </div>

            {/* Optional Photos Picker */}
            <div>
              <label
                htmlFor="tradein-photos"
                className="mb-2 block text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
              >
                Fotos do notebook (opcional)
              </label>
              <label
                htmlFor="tradein-photos"
                className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-black/[0.18] bg-white px-4 py-3.5 text-[14px] text-[#424245] transition-colors hover:border-[var(--color-apple-blue)] dark:border-white/[0.2] dark:bg-[#0a0a0c] dark:text-[#cccccc]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <ImagePlus className="h-4 w-4 text-[var(--color-apple-blue)]" />
                  <span>
                    {photos.length === 0
                      ? 'Escolher arquivos (tampa, tela, teclado ou detalhes da carcaça)'
                      : `${photos.length} arquivo(s) selecionado(s)`}
                  </span>
                </span>
                <span className="rounded-full bg-[var(--color-silk)] dark:bg-[#1d1d1f] px-3 py-1 text-[12px] font-medium text-[#1d1d1f] dark:text-white">
                  Selecionar fotos
                </span>
                <input
                  id="tradein-photos"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {photos.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {photos.map((photo) => (
                    <li
                      key={photo.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-black/[0.08] bg-white px-3 py-1.5 text-[12px] text-[#1d1d1f] dark:border-white/[0.12] dark:bg-[#161618] dark:text-[#f5f5f7]"
                    >
                      <span className="max-w-[180px] truncate">{photo.name}</span>
                      <span className="text-[#6e6e73] tabular-nums">
                        {photo.sizeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        aria-label={`Remover ${photo.name}`}
                        className="text-[#6e6e73] hover:text-[#1d1d1f] dark:hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-2 text-[12px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                Selecione fotos da tampa, tela, teclado ou dos detalhes da carcaça para agilizar a proposta.
              </p>
            </div>

            {formError && (
              <p
                role="alert"
                className="text-[13px] font-medium text-amber-600 dark:text-amber-400"
              >
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                className="rounded-full bg-[var(--color-apple-blue)] px-6 py-3 text-[14px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0077ed]"
              >
                Abrir WhatsApp da Auge
              </button>
            </div>
          </form>

          {preparedSummary && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 rounded-2xl border border-emerald-500/30 bg-white dark:bg-[#0a0a0c] p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <p className="text-[14px] font-semibold">
                    Avaliação pronta para envio
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreparedSummary(null)}
                  aria-label="Fechar resumo"
                  className="text-[#6e6e73] hover:text-[#1d1d1f] dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <pre className="mt-3 whitespace-pre-wrap font-sans text-[13px] leading-[1.5] text-[#424245] dark:text-[#cccccc]">
                {preparedSummary}
              </pre>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={buildWhatsAppLink(preparedSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-apple-blue)] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                >
                  Enviar no WhatsApp agora
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-[var(--color-silk)] px-4 py-2.5 text-[13px] font-medium text-[#1d1d1f] hover:bg-[#e5e5ea] dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:text-white"
                >
                  <Copy className="h-4 w-4" />
                  {copiedSummary ? 'Resumo copiado' : 'Copiar resumo'}
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Brasília Visit Card */}
        <div className="flex flex-col items-start justify-between gap-5 rounded-[var(--radius-card)] border border-black/[0.06] bg-gradient-to-r from-[var(--color-silk)] via-[var(--color-silk)] to-[#e6f2fe] dark:border-white/[0.1] dark:from-[#111113] dark:via-[#111113] dark:to-[#0d1c2e] p-6 sm:flex-row sm:items-center sm:px-10 sm:py-8">
          <div>
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--color-apple-blue)] dark:text-[var(--color-link-blue)]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Brasília · DF
            </div>
            <h3 className="mt-1 font-display text-[24px] sm:text-[32px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#1d1d1f] dark:text-white">
              Prefere ver de perto? A Auge está em Brasília.
            </h3>
            <p className="mt-1.5 text-[14px] text-[#424245] dark:text-[#a1a1a6]">
              Fale com a equipe, confirme a disponibilidade e combine sua visita.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setVisitConfirmed(false);
              setVisitModalOpen(true);
            }}
            className="rounded-full bg-[var(--color-apple-blue)] px-6 py-3 text-[14px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0077ed]"
          >
            Combinar uma visita
          </button>
        </div>
      </div>

      {/* Brasília Visit Scheduling Modal */}
      {visitModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setVisitModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Combinar visita em Brasília"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="gpu-layer w-full max-w-md rounded-[var(--radius-card)] border border-black/[0.08] bg-white p-7 text-[#1d1d1f] shadow-2xl dark:border-white/[0.12] dark:bg-[#161618] dark:text-[#f5f5f7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[12px] font-medium text-[var(--color-apple-blue)] dark:text-[var(--color-link-blue)]">
                  Atendimento presencial · Brasília
                </p>
                <h3 className="mt-1 font-display text-[22px] font-semibold">
                  Combinar uma visita
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVisitModalOpen(false)}
                aria-label="Fechar agendamento"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-silk)] text-[#424245] hover:bg-[#e5e5ea] dark:bg-[#2c2c2e] dark:text-[#cccccc]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {visitConfirmed ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20 p-4">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <CalendarCheck2 className="h-5 w-5" />
                    <p className="text-[14px] font-semibold">
                      Pré-reserva pronta
                    </p>
                  </div>
                  <p className="mt-2 text-[13px] leading-[1.5] text-[#424245] dark:text-[#cccccc]">
                    Olá, <strong>{visitName}</strong>! Confirme o horário pelo WhatsApp para reservarmos o{' '}
                    <strong>{visitInterest}</strong> no período da{' '}
                    <strong>{visitPeriod}</strong>.
                  </p>
                </div>

                <a
                  href={buildWhatsAppLink(visitWhatsAppText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-apple-blue)] px-5 py-3 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                >
                  Confirmar horário no WhatsApp
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <form onSubmit={handleVisitSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="visit-name"
                    className="mb-1.5 block text-[12px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]"
                  >
                    Seu nome
                  </label>
                  <input
                    id="visit-name"
                    type="text"
                    required
                    value={visitName}
                    onChange={(e) => setVisitName(e.target.value)}
                    placeholder="Ex.: Lucas Ferreira"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] dark:border-white/[0.14] dark:bg-[#0a0a0c] dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="visit-interest"
                    className="mb-1.5 block text-[12px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]"
                  >
                    Equipamento ou assunto
                  </label>
                  <select
                    id="visit-interest"
                    value={visitInterest}
                    onChange={(e) => setVisitInterest(e.target.value)}
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-[14px] text-[#1d1d1f] dark:border-white/[0.14] dark:bg-[#0a0a0c] dark:text-white"
                  >
                    <option value="ASUS Vivobook 15">ASUS Vivobook 15</option>
                    <option value="MacBook Air M5">MacBook Air M5</option>
                    <option value="MacBook Air M3">MacBook Air M3</option>
                    <option value="Dell Inspiron 3530">Dell Inspiron 3530</option>
                    <option value="Dell G15 5515">Dell G15 5515</option>
                    <option value="PC Xeon com RX 5500 XT">
                      PC Xeon com RX 5500 XT
                    </option>
                    <option value="Samsung Galaxy S26 Ultra">
                      Samsung Galaxy S26 Ultra
                    </option>
                    <option value="iPhone 15 Pro Max">iPhone 15 Pro Max</option>
                    <option value="Avaliação presencial do meu notebook">
                      Avaliação presencial do meu notebook
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="visit-period"
                    className="mb-1.5 block text-[12px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]"
                  >
                    Melhor período
                  </label>
                  <select
                    id="visit-period"
                    value={visitPeriod}
                    onChange={(e) => setVisitPeriod(e.target.value)}
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-[14px] text-[#1d1d1f] dark:border-white/[0.14] dark:bg-[#0a0a0c] dark:text-white"
                  >
                    <option value="Manhã (9h às 12h)">Manhã (9h às 12h)</option>
                    <option value="Tarde (14h às 18h)">Tarde (14h às 18h)</option>
                    <option value="Sábado (9h às 13h)">Sábado (9h às 13h)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[var(--color-apple-blue)] py-3 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                >
                  Preparar agendamento
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </section>
  );
}
