/* =============================================================
   JINKO · Measurements store
   Per-person body / jacket measurements, kept on the device
   (localStorage) and read at checkout so the atelier receives them.
   ============================================================= */
'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type MeasureMethod = 'body' | 'jacket';

interface MeasureState {
  method: MeasureMethod;
  body: Record<string, string>;
  jacket: Record<string, string>;
  setMethod: (m: MeasureMethod) => void;
  setBody: (key: string, value: string) => void;
  setJacket: (key: string, value: string) => void;
  reset: () => void;
}

const STORAGE_KEY = 'jinko-measure-v1';

export const useMeasure = create<MeasureState>()(
  persist(
    (set) => ({
      method: 'body',
      body: {},
      jacket: {},
      setMethod: (method) => set({ method }),
      setBody: (key, value) =>
        set((s) => ({ body: { ...s.body, [key]: value } })),
      setJacket: (key, value) =>
        set((s) => ({ jacket: { ...s.jacket, [key]: value } })),
      reset: () => set({ body: {}, jacket: {} }),
    }),
    { name: STORAGE_KEY, storage: createJSONStorage(() => localStorage) }
  )
);

/** Count non-empty values in a measurement record. */
export function filledCount(rec: Record<string, string>): number {
  return Object.values(rec).filter((v) => v != null && String(v).trim() !== '').length;
}
