import type { ProductCategory, InvoiceStatus } from "@/types";

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Milad Dairy";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const CURRENCY_SYMBOL = "₨";

export const PRODUCT_CATEGORIES: Array<{ label: string; value: ProductCategory }> = [
  { label: "Milk", value: "milk" },
  { label: "Yoghurt", value: "yoghurt" },
  { label: "Ghee", value: "ghee" },
  { label: "Butter", value: "butter" },
  { label: "Other", value: "other" },
];

export const INVOICE_STATUSES: Array<{ label: string; value: InvoiceStatus }> = [
  { label: "Unpaid", value: "unpaid" },
  { label: "Partial", value: "partial" },
  { label: "Paid", value: "paid" },
];

export const DATE_DISPLAY_FORMAT = "dd/MM/yyyy";

export const DEFAULT_BUSINESS = {
  name: "Milad Dairy",
  owner: "Farhaad Khan",
  address: "Shop #5, Dairy Colony, Karachi",
  phone: "+92-300-1234567",
  email: "admin@miladbdairy.com",
  tagline: "Fresh dairy delivered with care.",
};
