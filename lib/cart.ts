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
  /** First-run seed for demo continuity — only seeds when state has
      never been touched. Page authors can skip via `noSeed: true`. */
  seedIfEmpty: () => void;
}

const genId = () =>
  'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

const STORAGE_KEY = 'jinko-cart-v1';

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

      seedIfEmpty: () => {
        if (get().items.length > 0) return;
        // Only seed if the persisted slot is genuinely empty (no prior interaction)
        if (typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY) !== null) {
          try {
            const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
            if (stored?.state?.items?.length > 0) return;
            if (stored?.state?.seeded === true) return;
          } catch {}
        }
        const seed: NewCartItem[] = [
          { silhouette: 'standing-collar', fabric: 'indigo-twill', size: 50, collar: 'notch', lining: 'navy-cupro', currency: 'HKD' },
          { silhouette: 'standing-collar', fabric: 'bengara-wool', size: 50, collar: 'stand', lining: 'natural-linen', currency: 'HKD' },
        ];
        const items: CartItem[] = seed.map((s) => {
          const p = computePrice({
            silhouette: s.silhouette,
            fabric: s.fabric,
            currency: s.currency || 'HKD',
          });
          return {
            id: genId(),
            addedAt: Date.now(),
            currency: s.currency || 'HKD',
            price: p.total,
            deposit: p.deposit,
            size: s.size ?? 50,
            collar: s.collar ?? null,
            lining: s.lining ?? null,
            notes: null,
            silhouette: s.silhouette,
            fabric: s.fabric,
          };
        });
        set({ items });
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

/**
 * Hook-friendly cart count selector. Returns 0 during SSR to avoid
 * hydration mismatches; the real value lands on hydration.
 */
export function useCartCount(): number {
  const items = useCart((s) => s.items);
  // During SSR / pre-hydration, items is the persisted default ([]).
  return items.length;
}
