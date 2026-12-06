import React from 'react';
import { WishlistSection } from './WishlistSection';

/** Aba própria da wishlist (antes ficava dentro de Finanças). */
export const WishlistView: React.FC = () => (
  <div>
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <p className="font-display text-[26px] leading-tight">o que eu quero, quanto custa e quando cabe.</p>
      <span className="sticker sticker--pink rotate-2">✦ wishlist 2027</span>
    </div>
    <WishlistSection />
  </div>
);
