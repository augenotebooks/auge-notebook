import { useState, type FormEvent } from 'react';

export function WelcomeCouponAdmin({ token }: { token: string }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage('');
    try {
      const response = await fetch('/api/admin/coupons/welcome/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok || !result.confirmed) throw new Error(result.error || 'Falha ao confirmar.');
      setEmail('');
      setMessage('Uso do BEMVINDO5 confirmado.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Falha ao confirmar.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={confirm} className="my-4 space-y-2 rounded-xl border border-[#64748b] p-4">
      <label htmlFor="welcome-buyer" className="block font-semibold">BEMVINDO5 após confirmar a primeira compra pelo WhatsApp</label>
      <input id="welcome-buyer" type="email" required value={email} placeholder="E-mail do cliente"
        onChange={(event) => setEmail(event.target.value)} className="rounded border border-[#64748b] px-2 py-1" />
      <button type="submit" disabled={pending} className="ml-2 rounded bg-[#0066cc] px-3 py-1 text-white">Registrar uso</button>
      <p role="status">{message}</p>
    </form>
  );
}
