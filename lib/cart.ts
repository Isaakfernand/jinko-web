/* =============================================================
   JINKO · Cart store (port of cart.js)
   - Zustand store backed by localStorage
   - Preserves the original API: add / update / remove / clear /
     subtotal / depositTotal / onChange
   - Designed for future anonymous→user merge on sign-in: the
     items array can be replayed against the server cart by
     posting it on sign-in and clearing local state on confirm.

   NOTE: depositTotal() exists for UI display only. The payment
   capture itself (Stripe manual-capture, deposit + balance) is
   deliberately out of scope for this build pass. See README.md.
   ============================================================= */
'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  computePrice,
  type Currency,
} from './catalog';

export interface CartItem {
  id: string;
  silhouette: string;
  fabric: string;
  size: number;
  collar?: string | null;
  lining?: string | null;
  notes?: string | null;
  /** Per-jacket garment-measurement adjustments (cm), from the size step. */
  measurements?: Record<string, number> | null;
  currency: Currency;
  price: number;
  deposit: number;
  addedAt: number;
}

export interface NewCartItem {
  silhouette: string;
  fabric: string;
  size?: number;
  collar?: string | null;
  lining?: string | null;
  notes?: string | null;
  measurements?: Record<string, number> | null;
  currency?: Currency;
  price?: number;
  deposit?: number;
}

interface CartState {
  items: CartItem[];
  add: (item: NewCartItem) => CartItem;
  update: (id: string, patch: Partial<CartItem>) => void;
  remove: (id: string) => void;
  clear: () => void;
  count: () => number;
  subtotal: (currency?: Currency) => number;
  depositTotal: (currency?: Currency) => number;
}

const genId = () =>
  'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

const STORAGE_KEY = 'jinko-bag-v2';

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (item) => {
        const currency = item.currency || 'HKD';
        let price = item.price;
        let deposit = item.deposit;
        if (price == null && item.silhouette && item.fabric) {
          const p = computePrice({
            silhouette: item.silhouette,
            fabric: item.fabric,
            currency,
          });
          price = p.total;
          deposit = p.deposit;
        }
        const full: CartItem = {
          id: genId(),
          addedAt: Date.now(),
          currency,
          price: price || 0,
          deposit: deposit || 0,
          size: item.size ?? 50,
          collar: item.collar ?? null,
          lining: item.lining ?? null,
          notes: item.notes ?? null,
          measurements: item.measurements ?? null,
          silhouette: item.silhouette,
          fabric: item.fabric,
        };
        set({ items: [...get().items, full] });
        return full;
      },

      update: (id, patch) =>
        set({
          items: get().items.map((i) =>
            i.id === id ? { ...i, ...patch } : i
          ),
        }),

      remove: (id) =>
        set({ items: get().items.filter((i) => i.id !== id) }),

      clear: () => set({ items: [] }),

      count: () => get().items.length,

      subtotal: (currency) => {
        const items = get().items;
        if (!items.length) return 0;
        const c = currency || items[0].currency || 'HKD';
        return items
          .filter((i) => (i.currency || 'HKD') === c)
          .reduce((s, i) => s + (i.price || 0), 0);
      },

      depositTotal: (currency) => {
        const items = get().items;
        if (!items.length) return 0;
        const c = currency || items[0].currency || 'HKD';
        return items
          .filter((i) => (i.currency || 'HKD') === c)
          .reduce(
            (s, i) =>
              s + (i.deposit || Math.round((i.price || 0) * 0.3)),
            0
          );
      },

    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      // Only persist items; methods are re-bound on rehydrate.
      partialize: (state) => ({ items: state.items }),
    }
  )
);

/** Bag count. 0 until mounted, so server and client markup agree. */
export function useCartCount(): number {
  const n = useCart((s) => s.items.length);
  return useMounted() ? n : 0;
}

export function useMounted(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(true), []);
  return on;
}
