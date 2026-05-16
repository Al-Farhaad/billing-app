"use client";

import { create } from "zustand";
import type { InvoiceDTO, ProductDTO, ShopkeeperDTO } from "@/types";

interface AppStore {
  sidebarOpen: boolean;
  shopkeepers: ShopkeeperDTO[];
  products: ProductDTO[];
  invoices: InvoiceDTO[];
  setSidebarOpen: (open: boolean) => void;
  setShopkeepers: (shopkeepers: ShopkeeperDTO[]) => void;
  setProducts: (products: ProductDTO[]) => void;
  setInvoices: (invoices: InvoiceDTO[]) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  sidebarOpen: false,
  shopkeepers: [],
  products: [],
  invoices: [],
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setShopkeepers: (shopkeepers) => set({ shopkeepers }),
  setProducts: (products) => set({ products }),
  setInvoices: (invoices) => set({ invoices }),
}));
