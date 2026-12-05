import React from 'react';
import { isDemo, leaveDemo } from '../auth/session';

/** Faixa lima no topo enquanto o app roda em modo demonstração, como fita adesiva. */
export const DemoBanner: React.FC = () => {
  if (!isDemo()) return null;
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 bg-[#d9f45a] text-[#2a1215] border-b-2 border-[#2a1215] text-[13px] text-center"
    >
      <span className="zine-label !text-[11px]">✦ modo demonstração</span>
      <span>dados de exemplo, salvos só neste navegador.</span>
      <button onClick={leaveDemo} className="font-bold underline decoration-wavy underline-offset-4 hover:text-[#c8102e]">
        sair
      </button>
    </div>
  );
};
