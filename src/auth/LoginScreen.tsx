import React, { useState } from 'react';
import { BrandBIcon } from '../components/BrandB';
import { Button, Input } from '../components/ui';
import { enterDemo, login } from './session';

const MESSAGES = {
  invalid: 'Senha incorreta.',
  throttled: 'Muitas tentativas. Espere 5 minutos e tente de novo.',
  offline: 'Sem conexão com o servidor. Verifique a internet.',
};

/** Capa em rosa choque: o ano gigante, o login colado por cima como bilhete. */
export const LoginScreen: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setBusy(true);
    setError('');
    const result = await login(password);
    setBusy(false);
    if (result === 'ok') onSuccess();
    else setError(MESSAGES[result]);
  };

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-[#ff2e88] text-[#2a1215] flex flex-col">
      <div aria-hidden="true" className="checker h-6 border-b-2 border-[#2a1215] shrink-0" />

      {/* o ano gigante sangrando pela borda */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-6 sm:right-4 bottom-[-0.12em] font-extrabold leading-[0.8] tracking-[-0.06em] text-[38vw] sm:text-[24rem] text-[#2a1215]"
      >
        26
      </div>
      <span
        aria-hidden="true"
        className="twinkle absolute top-16 right-10 sm:right-24 text-5xl text-[#d9f45a] [text-shadow:2px_2px_0_#2a1215]"
      >
        ✦
      </span>
      <span aria-hidden="true" className="twinkle absolute top-40 left-8 text-3xl text-[#fff8f0] [animation-delay:0.8s]">
        ✦
      </span>

      <div className="relative flex-1 flex flex-col justify-center px-6 sm:px-12 py-10 max-w-6xl w-full mx-auto">
        <div className="mb-8">
          <span className="sticker sticker--paper -rotate-3">✦ edição 2026</span>
          <h1 className="mt-5 font-extrabold tracking-[-0.05em] leading-[0.85] text-[64px] sm:text-[112px]">bruna os</h1>
          <p className="font-display text-[28px] sm:text-[40px] leading-tight mt-2">o ano inteiro, num lugar só.</p>
        </div>

        <form
          onSubmit={submit}
          className="relative w-full max-w-sm bg-[#fff8f0] border-2 border-[#2a1215] shadow-[8px_8px_0_0_#2a1215] p-6 pt-7 space-y-5 rotate-1"
        >
          <span aria-hidden="true" className="tape -top-3 left-1/2 -ml-[42px] -rotate-3" />
          <div className="flex items-center gap-3">
            <BrandBIcon size="md" />
            <div className="leading-tight">
              <div className="font-hand text-[24px] -rotate-1">entra aí, bru</div>
              <div className="zine-label text-[#6b3a44]">área restrita</div>
            </div>
          </div>
          <div>
            <label htmlFor="login-password" className="block zine-label text-[#6b3a44] mb-1.5">
              senha
            </label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            {error && (
              <p className="mt-2 text-[13px] font-semibold text-[#c8102e]" role="alert">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" variant="primary" className="w-full" disabled={busy || !password.trim()}>
            {busy ? 'entrando…' : 'entrar'}
          </Button>
          <div className="pt-4 border-t-2 border-dashed border-[#e8a6be] text-center">
            <button
              type="button"
              onClick={() => {
                enterDemo();
                onSuccess();
              }}
              className="sticker -rotate-2 hover:rotate-0 transition-transform !text-[12px] !py-1.5"
            >
              ver demonstração ✦
            </button>
            <p className="mt-3 text-xs text-[#6b3a44]">Explore o app com dados de exemplo, sem senha.</p>
          </div>
        </form>
      </div>
    </div>
  );
};
