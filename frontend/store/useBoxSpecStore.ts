import { create } from "zustand";
import type { ContactInput } from "@/shared/validation/contact";

/**
 * Carries the specification from the Lab to the quote form on /contact.
 * Held in memory only: it survives in-app navigation and is gone on reload.
 */
export interface BoxSpec {
  ply: NonNullable<ContactInput["ply"]>;
  message: string;
}

export const useBoxSpecStore = create<{
  spec: BoxSpec | null;
  setSpec: (spec: BoxSpec | null) => void;
}>((set) => ({
  spec: null,
  setSpec: (spec) => set({ spec }),
}));
