import React from 'react';
import { isDemo, leaveDemo } from '../auth/session';

/** Strip shown at the top while the app runs in demo mode. */
export const DemoBanner: React.FC = () => {
  if (!isDemo()) return null;
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 bg-[#1c1a1e] text-white text-[13px] text-center"
    >
      <span>Modo demonstração: dados de exemplo, salvos só neste navegador.</span>
      <button onClick={leaveDemo} className="underline underline-offset-2 text-stone-300 hover:text-white">
        Sair
      </button>
    </div>
  );
};
